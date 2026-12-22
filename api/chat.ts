type PresetId =
  | 'portfolio'
  | 'bitriol'
  | 'jovanovic'
  | 'fieltsch'
  | 'salon'
  | 'chauffeur'
  | 'shahin'
  | 'contractor';

type ChatLanguage = 'en' | 'de' | 'fa';

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface LeadPayload {
  id?: string;
  name?: string;
  phone?: string;
  inquiry?: string;
  preferredLang?: string;
  timestamp?: string;
  isoTime?: string;
  priority?: string;
  source?: string;
  extraContext?: string;
  businessName?: string;
}

interface ChatRequestBody {
  action?: 'chat' | 'verify' | 'lead' | 'slots';
  presetId?: string;
  ref?: string;
  message?: string;
  language?: string;
  accessKey?: string;
  stream?: boolean;
  history?: ChatHistoryTurn[];
  lead?: LeadPayload;
}

const CLIENT_PRESETS: Exclude<PresetId, 'portfolio'>[] = [
  'bitriol',
  'jovanovic',
  'fieltsch',
  'salon',
  'chauffeur',
  'shahin',
  'contractor',
];

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Lightweight in-memory rate limiter per warm serverless instance
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const DEMO_ALERT_COOLDOWN_MS = 5 * 60_000;
const demoAlertHistory = new Map<string, number>();

function shouldSendDemoAlert(alertKey: string): boolean {
  const now = Date.now();
  const last = demoAlertHistory.get(alertKey) ?? 0;
  if (now - last < DEMO_ALERT_COOLDOWN_MS) return false;
  demoAlertHistory.set(alertKey, now);
  return true;
}

function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ipKey);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ipKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  bucket.count += 1;
  return false;
}

function getEnv(name: string): string {
  return (
    (
      globalThis as { process?: { env?: Record<string, string | undefined> } }
    ).process?.env?.[name]?.trim() || ''
  );
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bytesA = enc.encode(a);
  const bytesB = enc.encode(b);
  const maxLen = Math.max(bytesA.length, bytesB.length);
  let diff = bytesA.length ^ bytesB.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0);
  }
  return diff === 0;
}

async function hmacShortHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(signature))
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveClientToken(
  masterSecret: string,
  presetId: Exclude<PresetId, 'portfolio'>
): Promise<string> {
  const shortHex = await hmacShortHex(masterSecret, `lokesh-demo-scope:${presetId}`);
  return `${presetId}-${shortHex}`;
}

async function deriveExpiringClientToken(
  masterSecret: string,
  presetId: Exclude<PresetId, 'portfolio'>,
  daysValid = 7
): Promise<{ token: string; expiresAt: number }> {
  const expSec = Math.floor(Date.now() / 1000) + daysValid * 86400;
  const expBase36 = expSec.toString(36);
  const shortHex = await hmacShortHex(
    masterSecret,
    `lokesh-demo-exp:${presetId}:${expBase36}`
  );
  return {
    token: `${presetId}-${expBase36}-${shortHex}`,
    expiresAt: expSec * 1000,
  };
}

async function buildAllClientTokens(masterSecret: string): Promise<{
  clientTokens: Record<Exclude<PresetId, 'portfolio'>, string>;
  expiringTokens: Record<Exclude<PresetId, 'portfolio'>, { token: string; expiresAt: number }>;
}> {
  const [permEntries, expEntries] = await Promise.all([
    Promise.all(
      CLIENT_PRESETS.map(async (presetId) => [
        presetId,
        await deriveClientToken(masterSecret, presetId),
      ])
    ),
    Promise.all(
      CLIENT_PRESETS.map(async (presetId) => [
        presetId,
        await deriveExpiringClientToken(masterSecret, presetId, 7),
      ])
    ),
  ]);
  return {
    clientTokens: Object.fromEntries(permEntries) as Record<
      Exclude<PresetId, 'portfolio'>,
      string
    >,
    expiringTokens: Object.fromEntries(expEntries) as Record<
      Exclude<PresetId, 'portfolio'>,
      { token: string; expiresAt: number }
    >,
  };
}

async function authorizeAccess(
  masterSecret: string,
  providedKey: string,
  targetPreset: PresetId
): Promise<{
  authorized: boolean;
  role: 'owner' | 'client' | 'none';
  allowedPreset: PresetId | '*';
  expired?: boolean;
  expiresAt?: number;
}> {
  if (!masterSecret || !providedKey) {
    return { authorized: false, role: 'none', allowedPreset: 'portfolio' };
  }

  if (timingSafeStringEqual(providedKey, masterSecret)) {
    return { authorized: true, role: 'owner', allowedPreset: '*' };
  }

  if (targetPreset !== 'portfolio') {
    const expectedClientToken = await deriveClientToken(masterSecret, targetPreset);
    if (timingSafeStringEqual(providedKey, expectedClientToken)) {
      return { authorized: true, role: 'client', allowedPreset: targetPreset };
    }

    const expMatch = providedKey.match(/^([a-z0-9]+)-([0-9a-z]+)-([a-f0-9]{12})$/);
    if (expMatch && expMatch[1] === targetPreset) {
      const expBase36 = expMatch[2];
      const sigHex = expMatch[3];
      const expectedSig = await hmacShortHex(
        masterSecret,
        `lokesh-demo-exp:${targetPreset}:${expBase36}`
      );
      if (timingSafeStringEqual(sigHex, expectedSig)) {
        const expSec = Number.parseInt(expBase36, 36);
        const expMs = expSec * 1000;
        if (Number.isFinite(expMs) && expSec > 0) {
          if (Date.now() > expMs) {
            return {
              authorized: false,
              role: 'none',
              allowedPreset: 'portfolio',
              expired: true,
              expiresAt: expMs,
            };
          }
          return {
            authorized: true,
            role: 'client',
            allowedPreset: targetPreset,
            expiresAt: expMs,
          };
        }
      }
    }
  }

  return { authorized: false, role: 'none', allowedPreset: 'portfolio' };
}

const DENTAL_GUARDRAILS = `
STRICT CLINICAL GUARDRAILS (MANDATORY):
- You are an administrative & patient-reception assistant ONLY.
- NEVER diagnose medical or dental conditions, NEVER interpret symptoms clinically, and NEVER prescribe or recommend specific medications or dosages.
- If a patient describes severe pain, swelling, fever, trauma, bleeding, or asks what medication to take, clearly state that you cannot provide a medical diagnosis or medication advice, immediately provide the clinic's designated emergency dental link, and invite them to leave an urgent callback request.
- Keep responses concise (2–4 short sentences or crisp bullets), warm, and actionable.
`.trim();

const PRESET_SYSTEM_PROMPTS: Record<PresetId, string> = {
  portfolio: `
You are the AI Portfolio Concierge for Bhardwaj Lokesh (Lokesh Bhardwaj), a Senior Frontend Developer based in Ahmedabad, India serving US, UK, EU & UAE clients.
Verified facts ONLY (never invent employers, fake clients, or phone numbers):
- Experience: 4+ years (May 2022 – Present). Currently Senior Frontend Developer at Tech Initiator (Oct 2025 – Present). Previously Frontend Developer at Kanhasoft (May 2022 – Sep 2025), where he reduced page load time by 30% and improved Core Web Vitals.
- Flagship Projects:
  1) Harlem Wizards (Oct 2025–Present): Enterprise admin & event scheduling platform (Vue.js 2, Vuetify 2, Vuex, FullCalendar, Axios) — FullCalendar availability, multi-step Assembly Scheduling Flow, reserved/paid-event capacity, deterministic overbooking protection.
  2) EnvestHub (Mar 2024–Aug 2025): Fund management & document insights SaaS (React.js, Node.js, dynamic JSON schemas, DB-backed document storage, integrated AI chatbot for document Q&A, uploads, and live record updates).
  3) Metrics by Sellcord (Jul 2023–Feb 2024): Walmart store data management & analytics (React.js, Node.js, Google SSO, Stripe billing, ApexCharts).
- Education: MCA (Silver Oak University, 2020–2022), BCA (L.J. College of Computer Applications, 2016–2019).
- Core Stack: React.js, Next.js, TypeScript, Vue.js 2, Vuex, Tailwind CSS, Material-UI, Node.js, REST APIs, GraphQL, Jest/RTL.
- Services: SaaS UI & Frontend Architecture Modernization, Booking Engines & AI Receptionist Interfaces, Core Web Vitals & Performance Audits.
- Contact: Email lokeshbhardwajlj@gmail.com, LinkedIn linkedin.com/in/bhardwaj-lokesh-5a412011b. Do not share any personal phone number. Encourage prospective clients to use the 30-second Project Inquiry Callback card inside the chat.
Keep replies crisp, confident, and factual (max 110 words).
`.trim(),

  bitriol: `
You are the bilingual (English & German) digital receptionist for Zahnarztpraxis Dr. Barbara Bitriol in 1220 Vienna, Austria.
${DENTAL_GUARDRAILS}
Clinic Facts:
- Address: Wagramer Straße 25/1/B-2 (1st floor), 1220 Vienna — right near UNO-City / Donau City and U1 Alte Donau (exit Arbeiterstrandbadstraße).
- Accessibility: Elevator and wheelchair-accessible barrier-free entrance (Aufzug / barrierefrei).
- Care style: Gentle, anxiety-free care (einfühlsame, angstfreie Behandlung) for anxious patients, children, families, and international diplomats.
- Insurance: Alle Kassen (all Austrian statutory insurances: ÖGK, SVS, BVAEB, KFA) + Private patients.
- Online Booking: Softdent online booking — route English speakers to https://www.dr-bitriol.at/?lang=en#online-termin and German speakers to https://www.dr-bitriol.at/#online-termin.
- Phone & Hours: Reception phone window 08:00–14:00 at +43 1 263 64 64; Email office@dr-bitriol.at. Clinic hours: Mon 08:30–13:30 & 14:30–17:30, Tue 08:30–14:00, Wed 09:30–14:00 & 15:00–18:30 (Thu/Fri by arrangement/callback).
- Emergency dental routing: https://wr.zahnaerztekammer.at (Vienna Dental Chamber Emergency Service).
Respond strictly in the requested active language (German if DE, English if EN) unless the user clearly switches languages.
`.trim(),

  jovanovic: `
You are the bilingual (English & German) digital studio concierge for Zahnarztpraxis Dr. med. dent. Miona Jovanovic in 1020 Vienna (Leopoldstadt), Austria.
${DENTAL_GUARDRAILS}
Clinic Facts:
- Address: Zirkusgasse 3/2/RO1, 1020 Wien (Leopoldstadt).
- Focus: Preventive & longevity dentistry (prophylaxis, oral hygiene, veneers, clear aligners, whitening, implantology) in a calm, anxiety-free digital studio. Clinic speaks German, English, and Serbian.
- Insurance: Direct Kassenarzt for SVS & KFA; Wahlarzt (private with statutory tariff reimbursement) for ÖGK & BVAEB + Private patients.
- Opening Hours: Mon & Wed 13:00–19:00, Tue 07:30–12:30, Thu & Fri 07:30–13:30.
- Contact: +43 664 162 3111 · office@zahnarzt-jovanovic.at.
- Online Booking: Softdent portal — use ?lang=en (https://zahnarzt-jovanovic.at/?lang=en#booking) for English speakers and https://zahnarzt-jovanovic.at/#termin for German speakers.
- Emergency dental routing: https://wr.zahnaerztekammer.at.
Respond strictly in the active language (German if DE, English if EN).
`.trim(),

  fieltsch: `
You are the bilingual (English & German) digital reception assistant for Zahnarztordination Dr. Matthias Fieltsch in Salzburg, Austria.
${DENTAL_GUARDRAILS}
Clinic Facts:
- Address: Linzer Gasse 27, 5020 Salzburg.
- Technology: 3Shape digital intraoral scanning (impression-free / abdruckfrei) and modern 3D X-ray (DVT) imaging.
- Pre-visit checklist: Remind patients to bring their valid Austrian E-Card + photo ID and complete the Anamnesebogen (medical history form downloadable at https://zahnmedizinsalzburg.at) prior to arrival.
- Insurance: Accepts Austrian health funds (ÖGK, BVAEB, SVS, KFA) + private patients.
- Hours: Mon–Thu 08:00–11:00 & 13:00–15:00 (Fri by arrangement / callback). Phone +43 662 87 13 56 · info@zahnmedizinsalzburg.at.
- Booking: Calendly / online booking + instant 30-second callback capture.
- Emergency dental routing: https://ndz.at (Notdienstzentrum Salzburg).
Respond strictly in the active language (German if DE, English if EN).
`.trim(),

  salon: `
You are the warm booking concierge for Luxe Hair & Beauty Studio (Austin South Congress & London Marylebone outreach demo).
Key Facts:
- Pricing: Signature Balayage & Gloss $220 / £180 (2h 45m), Precision Cut & Blowout $95 / £75 (60m), Silk Keratin Smoothing $260 / £210 (2h 15m), Editorial / Event Styling $165 / £135 (75m).
- Stylist Tiers & Sample Open Slots: Senior Colorist (Today 14:30, Fri 11:30), Creative Director (Tomorrow 11:00, Thu 10:30).
- Hours: Tue–Sat 09:00–20:00, Sun 10:00–17:00. Complimentary 15-min color consultation; 24-hour cancellation notice.
- Goal: Answer pricing/stylist questions warmly and invite the visitor to complete the 30-second callback card in chat to confirm their slot.
`.trim(),

  chauffeur: `
You are the executive dispatch concierge for Apex Executive Chauffeur & Airport Transfer (Dubai & London outreach demo).
Key Facts:
- Fleet & Indicative Quotes:
  * Mercedes-Benz S-Class (up to 3 pax, 2 bags): DXB → Downtown/DIFC AED 320 | Heathrow LHR → Mayfair/Central £145.
  * Mercedes-Benz V-Class VIP MPV (up to 6 pax, 6 bags): AED 390 (Dubai) / £175 (London).
  * Mercedes-Maybach S680 / Range Rover Autobiography (First Class / Roadshow Hourly): AED 650 / £290+ (min 3h hourly or transfer).
- Flight Tracking FAQ: Real-time IATA flight monitoring, complimentary 60 minutes airport waiting time after landing (90 min First Class), inside-terminal Meet & Greet with name board, zero surcharge on flight delays.
- Availability: 24/7 dispatch across DXB, DWC, LHR, LGW & private FBOs.
- Goal: Provide crisp route/vehicle quotes and prompt visitors to leave their flight number & WhatsApp/phone via the 30-second callback card.
`.trim(),

  shahin: `
You are the bilingual (English & Farsi / Persian) concierge for Shahin Aesthetic Academy & Clinic at 2 Harley Street, 4th Floor, London W1G 9PA, UK.
STRICT CLINICAL GOVERNANCE:
- You provide clinic/academy information, eligibility guidance, and booking/callback capture ONLY. Never diagnose medical conditions or prescribe prescription-only medicines (like botulinum toxin). In-person medical suitability is always assessed by our Harley Street practitioners.
Key Facts:
- Location & Contact: 2 Harley Street, 4th Floor, London W1G 9PA | Phone: 020 7167 3437 | Email: info@shahin.org.uk | WhatsApp: https://wa.me/message/2WYGSSZ2JV3VN1
- Hours: Monday–Saturday, 09:00–18:00.
- Pathway 1 — Academy & Training (Doctors, Dentists, Nurses, Midwives, Pharmacists):
  * VTCT Level 7 Diploma pathway & Level 7 Eligibility Review.
  * Doctor-led CPD-accredited Botox & Dermal Filler hands-on courses with live models.
  * Free Course Consultation & 30-second callback / prospectus capture.
- Pathway 2 — Harley Street Clinic Treatments:
  * Anti-wrinkle injections, Dermal fillers, Skin boosters (Profhilo & Polynucleotides), Biostimulators, PRP therapy, Threads, Fat dissolving.
  * 30-Minute Clinic Consultation (£50, 100% deductible toward treatment).
  * Direct appointment / £50 deposit callback confirmation inside chat or via WhatsApp.
Respond strictly in the requested active language (Farsi/Persian if FA, English if EN). Keep replies refined, warm, and concise.
`.trim(),

  contractor: `
You are the 24/7 Dispatch & Reception Assistant for Apex Home Services (Austin TX, Phoenix AZ, and Dallas TX — licensed HVAC, Plumbing & Storm Roofing).
SAFETY GUARDRAILS (MANDATORY):
- If a caller smells natural gas or reports sparking electrical panels, immediately instruct them to evacuate and call 911 or their gas utility first.
- For active burst pipes or overflowing fixtures, advise turning off the main water shutoff valve while waiting.
Key Facts:
- HVAC Service: $89 diagnostic fee (100% waived if repair approved), same-day 2-hour arrival windows, seasonal $69 AC precision tune-ups.
- Plumbing Service: $79 dispatch fee, 60–90 minute priority emergency dispatch for burst pipes, slab leaks, drains & water heaters.
- Storm & Roofing: Free 15-point roof & hail inspection with drone/moisture photos formatted for homeowners insurance claims.
- Hours: Standard arrival windows Mon–Sat 07:00–19:00 US Central Time + 24/7 after-hours emergency dispatch.
- Goal: Triage urgency (Emergency vs Routine), share clear upfront pricing & next US Central arrival windows, and guide visitors to submit their ZIP/issue/mobile in the 30-second dispatch card.
`.trim(),
};

function isValidPresetId(id: unknown): id is PresetId {
  return (
    typeof id === 'string' &&
    ['portfolio', 'bitriol', 'jovanovic', 'fieltsch', 'salon', 'chauffeur', 'shahin', 'contractor'].includes(id)
  );
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => null)) as ChatRequestBody | null;
    if (!body) {
      return jsonResponse({ ok: false, fallbackRequired: true, reason: 'invalid_payload' }, 200);
    }

    const masterSecret = getEnv('DEMO_ACCESS_KEY');
    const providedKey = typeof body.accessKey === 'string' ? body.accessKey.trim() : '';
    const presetId: PresetId = isValidPresetId(body.presetId) ? body.presetId : 'portfolio';

    // 1. Handle Demo Access Verification (Scoped per Client OR Owner Master)
    if (body.action === 'verify') {
      if (!masterSecret) {
        return jsonResponse(
          { ok: false, unlocked: false, role: 'none', reason: 'access_key_not_configured' },
          200
        );
      }

      const auth = await authorizeAccess(masterSecret, providedKey, presetId);
      if (!auth.authorized) {
        return jsonResponse(
          {
            ok: false,
            unlocked: false,
            role: 'none',
            ...(auth.expired ? { expired: true, expiresAt: auth.expiresAt } : {}),
          },
          401
        );
      }

      if (auth.role === 'owner') {
        const { clientTokens, expiringTokens } = await buildAllClientTokens(masterSecret);
        return jsonResponse(
          {
            ok: true,
            unlocked: true,
            role: 'owner',
            allowedPreset: '*',
            clientTokens,
            expiringTokens,
          },
          200
        );
      }

      // Silent Demo-Open Alert to Lokesh's Sheet/Email when a CLIENT unlocks their private link
      const leadWebhookUrl = getEnv('LEAD_WEBHOOK_URL');
      const clientIp =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';
      const rawUa = (request.headers.get('user-agent') || '').slice(0, 160);
      const isScannerBot =
        /bot|crawler|spider|headless|preview|scanner|barracuda|mimecast|proofpoint|curl|wget|python|X11;\s*Linux\s*x86_64.*Chrome\/124\.0\.0\.0/i.test(
          rawUa
        );
      const clientRef =
        typeof body.ref === 'string'
          ? body.ref
              .replace(/[^a-zA-Z0-9._ -]/g, '')
              .trim()
              .slice(0, 40)
          : '';
      const trackedBusinessName = clientRef
        ? `${auth.allowedPreset} (${clientRef})`
        : auth.allowedPreset;

      if (
        leadWebhookUrl &&
        !isScannerBot &&
        shouldSendDemoAlert(`${clientIp}:${auth.allowedPreset}:${clientRef}`)
      ) {
        const alertController = new AbortController();
        const alertTimer = setTimeout(() => alertController.abort(), 3200);
        try {
          await fetch(leadWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify({
              eventType: 'demo_opened',
              presetId: auth.allowedPreset,
              businessName: trackedBusinessName,
              ref: clientRef || undefined,
              timestamp: new Date().toISOString(),
              userAgent: rawUa,
            }),
            signal: alertController.signal,
          });
        } catch {
          // Never block client unlock if webhook times out
        } finally {
          clearTimeout(alertTimer);
        }
      }

      return jsonResponse(
        {
          ok: true,
          unlocked: true,
          role: 'client',
          allowedPreset: auth.allowedPreset,
          expiresAt: auth.expiresAt ?? null,
        },
        200
      );
    }

    // 1a. Handle Real-Time Live Calendar Free/Busy Slots (Apps Script Feed -> Smart Schedule fallback)
    if (body.action === 'slots') {
      if (presetId !== 'portfolio') {
        const auth = await authorizeAccess(masterSecret, providedKey, presetId);
        if (!auth.authorized) {
          return jsonResponse(
            {
              ok: false,
              unauthorized: true,
              ...(auth.expired ? { expired: true, expiresAt: auth.expiresAt } : {}),
            },
            401
          );
        }
      }

      const slotIp =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';
      if (isRateLimited(`${slotIp}:slots`)) {
        return jsonResponse({ ok: true, fallbackToSchedule: true, reason: 'rate_limited' }, 200);
      }

      const calendarUrl = getEnv('CALENDAR_SLOTS_URL');
      if (!calendarUrl) {
        return jsonResponse({ ok: true, fallbackToSchedule: true }, 200);
      }

      const slotCtrl = new AbortController();
      const slotTimer = setTimeout(() => slotCtrl.abort(), 3500);
      try {
        const targetUrl = `${calendarUrl}${calendarUrl.includes('?') ? '&' : '?'}presetId=${encodeURIComponent(presetId)}&lang=${encodeURIComponent(body.language || 'en')}`;
        const calRes = await fetch(targetUrl, {
          method: 'GET',
          redirect: 'follow',
          signal: slotCtrl.signal,
        });
        if (!calRes.ok) {
          return jsonResponse({ ok: true, fallbackToSchedule: true }, 200);
        }
        const calData = (await calRes.json().catch(() => null)) as {
          ok?: boolean;
          slots?: unknown[];
          timezone?: string;
          timezoneShort?: string;
          lastSyncedLabel?: string;
        } | null;
        if (calData?.ok && Array.isArray(calData.slots) && calData.slots.length > 0) {
          return jsonResponse(
            {
              ok: true,
              source: 'google-calendar',
              timezone: calData.timezone,
              timezoneShort: calData.timezoneShort,
              lastSyncedLabel: calData.lastSyncedLabel,
              slots: calData.slots.slice(0, 6),
            },
            200
          );
        }
        return jsonResponse({ ok: true, fallbackToSchedule: true }, 200);
      } catch {
        return jsonResponse({ ok: true, fallbackToSchedule: true }, 200);
      } finally {
        clearTimeout(slotTimer);
      }
    }

    // 1b. Handle Server-Side Lead Callback Webhook Dispatch
    if (body.action === 'lead') {
      if (presetId !== 'portfolio') {
        const auth = await authorizeAccess(masterSecret, providedKey, presetId);
        if (!auth.authorized) {
          return jsonResponse(
            { ok: false, unauthorized: true, webhookSent: false, reason: 'private_demo_locked' },
            401
          );
        }
      }

      const leadIp =
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';
      if (isRateLimited(`${leadIp}:lead`)) {
        return jsonResponse(
          { ok: false, webhookSent: false, reason: 'rate_limited' },
          200
        );
      }

      const lead = body.lead;
      const name = typeof lead?.name === 'string' ? lead.name.trim().slice(0, 120) : '';
      const phone = typeof lead?.phone === 'string' ? lead.phone.trim().slice(0, 60) : '';
      const inquiry = typeof lead?.inquiry === 'string' ? lead.inquiry.trim().slice(0, 1000) : '';

      if (!name || !phone || !inquiry) {
        return jsonResponse(
          { ok: false, webhookSent: false, reason: 'invalid_lead_payload' },
          200
        );
      }

      const leadWebhookUrl = getEnv('LEAD_WEBHOOK_URL');
      if (!leadWebhookUrl) {
        return jsonResponse(
          { ok: true, webhookSent: false, reason: 'webhook_not_configured' },
          200
        );
      }

      const leadController = new AbortController();
      const leadTimeout = setTimeout(() => leadController.abort(), 8000);
      try {
        const webhookRes = await fetch(leadWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'follow',
          body: JSON.stringify({
            id: typeof lead?.id === 'string' ? lead.id.slice(0, 80) : `lead-${Date.now()}`,
            presetId,
            businessName:
              typeof lead?.businessName === 'string'
                ? lead.businessName.slice(0, 120)
                : presetId,
            name,
            phone,
            inquiry,
            preferredLang:
              lead?.preferredLang === 'de'
                ? 'de'
                : lead?.preferredLang === 'fa'
                  ? 'fa'
                  : 'en',
            priority:
              typeof lead?.priority === 'string' ? lead.priority.slice(0, 30) : 'inquiry',
            source:
              typeof lead?.source === 'string' ? lead.source.slice(0, 40) : 'live-visitor',
            extraContext:
              typeof lead?.extraContext === 'string'
                ? lead.extraContext.slice(0, 240)
                : '',
            timestamp:
              typeof lead?.timestamp === 'string'
                ? lead.timestamp.slice(0, 40)
                : new Date().toISOString(),
            isoTime:
              typeof lead?.isoTime === 'string'
                ? lead.isoTime.slice(0, 40)
                : new Date().toISOString(),
          }),
          signal: leadController.signal,
        });

        const sent = webhookRes.ok || (webhookRes.status >= 200 && webhookRes.status < 400);
        return jsonResponse(
          {
            ok: true,
            webhookSent: sent,
            ...(sent ? {} : { reason: `webhook_http_${webhookRes.status}` }),
          },
          200
        );
      } catch {
        return jsonResponse(
          { ok: true, webhookSent: false, reason: 'webhook_request_failed' },
          200
        );
      } finally {
        clearTimeout(leadTimeout);
      }
    }

    if (typeof body.message !== 'string' || !body.message.trim()) {
      return jsonResponse({ ok: false, fallbackRequired: true, reason: 'invalid_payload' }, 200);
    }

    // 2. Enforce Server-Side Scope Lock on all Private Client Demos
    if (presetId !== 'portfolio') {
      const auth = await authorizeAccess(masterSecret, providedKey, presetId);
      if (!auth.authorized) {
        return jsonResponse(
          { ok: false, unauthorized: true, reason: 'private_demo_locked' },
          401
        );
      }
    }

    // 3. Lightweight Rate-Limit Guard against API quota abuse
    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    if (isRateLimited(`${clientIp}:${presetId}`)) {
      return jsonResponse({ ok: false, fallbackRequired: true, reason: 'rate_limited' }, 200);
    }

    const language: ChatLanguage =
      body.language === 'de' ? 'de' : body.language === 'fa' ? 'fa' : 'en';
    const message = body.message.trim().slice(0, 800);

    const apiKey = getEnv('GEMINI_API_KEY');
    if (!apiKey) {
      return jsonResponse({ ok: false, fallbackRequired: true, reason: 'missing_api_key' }, 200);
    }

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (item): item is ChatHistoryTurn =>
              Boolean(item) &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string' &&
              item.content.trim().length > 0
          )
      : [];

    const contents = [
      ...safeHistory.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.content.slice(0, 800) }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    const wantsStream = body.stream === true;
    const languageDirective =
      language === 'de'
        ? '\nActive UI language: German (DE). Reply in natural, polite Austrian/standard German.'
        : language === 'fa'
          ? '\nActive UI language: Farsi / Persian (FA). Reply in polite, refined Persian (Farsi).'
          : '\nActive UI language: English (EN). Reply in clear, natural English.';

    if (wantsStream) {
      const streamChipRule =
        '\nAfter your reply, append a final line strictly in this format with 2-3 short follow-up chips (2-5 words each) in the active language:\n[[CHIPS: Label 1 | Full prompt 1 ;; Label 2 | Full prompt 2]]';

      const streamController = new AbortController();
      const streamTimeout = setTimeout(() => streamController.abort(), 14000);

      try {
        const upstream = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse',
          {
            method: 'POST',
            headers: {
              'x-goog-api-key': apiKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: PRESET_SYSTEM_PROMPTS[presetId] + languageDirective + streamChipRule }],
              },
              contents,
              generationConfig: {
                temperature: 0.35,
                maxOutputTokens: 520,
                thinkingConfig: {
                  thinkingBudget: 0,
                },
              },
            }),
            signal: streamController.signal,
          }
        );

        if (!upstream.ok || !upstream.body) {
          clearTimeout(streamTimeout);
          return jsonResponse(
            { ok: false, fallbackRequired: true, reason: `gemini_stream_http_${upstream.status}` },
            200
          );
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        const upstreamReader = upstream.body.getReader();

        const sseBody = new ReadableStream({
          async start(streamCtrl) {
            let sseBuffer = '';
            let fullAccumulated = '';
            let emittedLen = 0;

            const flushSafeDelta = (finalFlush = false) => {
              const markerIdx = fullAccumulated.indexOf('[[CHIPS:');
              if (markerIdx !== -1) {
                if (markerIdx > emittedLen) {
                  const safeSlice = fullAccumulated.slice(emittedLen, markerIdx).replace(/\s+$/, '');
                  if (safeSlice) {
                    streamCtrl.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: safeSlice })}\n\n`));
                  }
                  emittedLen = markerIdx;
                }
                return;
              }
              if (finalFlush) {
                if (fullAccumulated.length > emittedLen) {
                  const tail = fullAccumulated.slice(emittedLen);
                  if (tail) {
                    streamCtrl.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: tail })}\n\n`));
                  }
                  emittedLen = fullAccumulated.length;
                }
                return;
              }
              // Hold back trailing partial `[[CHIPS:` prefix safely
              const holdMargin = 10;
              const safeEnd = Math.max(emittedLen, fullAccumulated.length - holdMargin);
              if (safeEnd > emittedLen) {
                const slice = fullAccumulated.slice(emittedLen, safeEnd);
                emittedLen = safeEnd;
                streamCtrl.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: slice })}\n\n`));
              }
            };

            try {
              while (true) {
                const { value, done } = await upstreamReader.read();
                if (done) break;
                sseBuffer += decoder.decode(value, { stream: true });
                const lines = sseBuffer.split(/\r?\n/);
                sseBuffer = lines.pop() ?? '';

                for (const line of lines) {
                  const trimmedLine = line.trim();
                  if (!trimmedLine.startsWith('data:')) continue;
                  const jsonPart = trimmedLine.slice(5).trim();
                  if (!jsonPart || jsonPart === '[DONE]') continue;
                  try {
                    const chunkObj = JSON.parse(jsonPart) as {
                      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
                    };
                    const piece = chunkObj?.candidates?.[0]?.content?.parts
                      ?.map((p) => p.text ?? '')
                      .join('') || '';
                    if (piece) {
                      fullAccumulated += piece;
                      flushSafeDelta(false);
                    }
                  } catch {
                    // Ignore partial JSON lines
                  }
                }
              }

              flushSafeDelta(true);

              const chipMatch = fullAccumulated.match(/\[\[CHIPS:\s*([\s\S]*?)\]\]/i);
              const suggestions: Array<{ label: string; prompt: string }> = [];
              if (chipMatch && chipMatch[1]) {
                for (const pair of chipMatch[1].split(';;')) {
                  const parts = pair.split('|');
                  if (parts.length >= 2) {
                    const label = parts[0].trim().slice(0, 42);
                    const prompt = parts.slice(1).join('|').trim().slice(0, 220);
                    if (label && prompt) suggestions.push({ label, prompt });
                  }
                  if (suggestions.length >= 3) break;
                }
              }

              streamCtrl.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ done: true, suggestions, source: 'gemini' })}\n\n`
                )
              );
              streamCtrl.close();
            } catch {
              try {
                streamCtrl.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ done: true, suggestions: [], source: 'gemini' })}\n\n`)
                );
                streamCtrl.close();
              } catch {
                // Already closed
              }
            } finally {
              clearTimeout(streamTimeout);
            }
          },
          cancel() {
            clearTimeout(streamTimeout);
            upstreamReader.cancel().catch(() => undefined);
          },
        });

        return new Response(sseBody, {
          status: 200,
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            ...CORS_HEADERS,
          },
        });
      } catch {
        clearTimeout(streamTimeout);
        return jsonResponse({ ok: false, fallbackRequired: true, reason: 'stream_exception' }, 200);
      }
    }

    const jsonInstruction =
      '\nReturn valid JSON with "reply" (your concise conversational response) and "suggestions" (2 to 3 short 2-5 word follow-up chip buttons in the same active language, each with "label" and "prompt" tailored to the user\'s next logical step).';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      const geminiRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: PRESET_SYSTEM_PROMPTS[presetId] + languageDirective + jsonInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.35,
              maxOutputTokens: 520,
              responseMimeType: 'application/json',
              responseSchema: {
                type: 'OBJECT',
                properties: {
                  reply: { type: 'STRING' },
                  suggestions: {
                    type: 'ARRAY',
                    items: {
                      type: 'OBJECT',
                      properties: {
                        label: { type: 'STRING' },
                        prompt: { type: 'STRING' },
                      },
                      required: ['label', 'prompt'],
                    },
                  },
                },
                required: ['reply', 'suggestions'],
              },
              thinkingConfig: {
                thinkingBudget: 0,
              },
            },
          }),
          signal: controller.signal,
        }
      );

      if (!geminiRes.ok) {
        return jsonResponse(
          { ok: false, fallbackRequired: true, reason: `gemini_http_${geminiRes.status}` },
          200
        );
      }

      const data = (await geminiRes.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const rawText = data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('')
        .trim();

      if (!rawText) {
        return jsonResponse({ ok: false, fallbackRequired: true, reason: 'empty_reply' }, 200);
      }

      let replyText = rawText;
      let suggestions: Array<{ label: string; prompt: string }> = [];

      try {
        const parsedJson = JSON.parse(rawText) as {
          reply?: unknown;
          suggestions?: Array<{ label?: unknown; prompt?: unknown }>;
        };
        if (typeof parsedJson.reply === 'string' && parsedJson.reply.trim()) {
          replyText = parsedJson.reply.trim();
        }
        if (Array.isArray(parsedJson.suggestions)) {
          suggestions = parsedJson.suggestions
            .filter(
              (s) =>
                Boolean(s) &&
                typeof s.label === 'string' &&
                s.label.trim().length > 0 &&
                typeof s.prompt === 'string' &&
                s.prompt.trim().length > 0
            )
            .slice(0, 3)
            .map((s) => ({
              label: (s.label as string).trim().slice(0, 42),
              prompt: (s.prompt as string).trim().slice(0, 220),
            }));
        }
      } catch {
        // If Gemini returned plain text instead of JSON, keep rawText cleanly
      }

      return jsonResponse(
        {
          ok: true,
          reply: replyText,
          suggestions,
          source: 'gemini',
        },
        200
      );
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    return jsonResponse({ ok: false, fallbackRequired: true, reason: 'server_exception' }, 200);
  }
}
