import {
  CHATBOT_PRESETS,
  ChatLanguage,
  LeadRecord,
  pickText,
  PresetId,
} from '../data/chatbotPresets';
import {
  AssistantLink,
  ChatAssistantReply,
  detectQualifierIntent,
  detectSlotIntent,
  getFallbackReply,
} from './chatbotFallback';
import {
  generateSmartOpenSlots,
  LiveSlotsResult,
  OpenSlotItem,
} from './liveSlots';

export interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface SendChatPayload {
  presetId: PresetId;
  message: string;
  language: ChatLanguage;
  history: HistoryTurn[];
  accessKey?: string;
}

export interface SubmitLeadPayload {
  presetId: PresetId;
  name: string;
  phone: string;
  inquiry: string;
  preferredLang: ChatLanguage;
  priority?: LeadRecord['priority'];
  segment?: LeadRecord['segment'];
  extraContext?: string;
}

export interface DemoSessionAuth {
  key: string;
  role: 'owner' | 'client';
  allowedPreset: PresetId | '*';
  expiresAt?: number | null;
  clientTokens?: Partial<Record<PresetId, string>>;
  expiringTokens?: Partial<Record<PresetId, { token: string; expiresAt: number }>>;
}

export interface DemoVerifyResult {
  auth: DemoSessionAuth | null;
  expired?: boolean;
  expiresAt?: number;
}

const LEADS_STORAGE_KEY = 'lokesh_ai_leads_v1';
const LEAD_STATUS_STORAGE_KEY = 'lokesh_ai_lead_status_v1';
const DEMO_AUTH_SESSION_STORAGE = 'lokesh_demo_auth_v2';
export const LEADS_UPDATED_EVENT = 'lokesh-ai-leads-updated';

let staticHostDetected = false;

export function getStoredDemoAuth(): DemoSessionAuth | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_AUTH_SESSION_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSessionAuth | null;
    if (!parsed || !parsed.key || (parsed.role !== 'owner' && parsed.role !== 'client')) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthorizedSessionForPreset(
  presetId: PresetId
): DemoSessionAuth | null {
  const auth = getStoredDemoAuth();
  if (!auth) return null;
  if (auth.expiresAt && Date.now() > auth.expiresAt) {
    clearStoredDemoAccessKey();
    return null;
  }
  if (auth.role === 'owner' && auth.allowedPreset === '*') {
    return auth;
  }
  if (auth.role === 'client' && auth.allowedPreset === presetId) {
    return auth;
  }
  return null;
}

export function getStoredDemoAccessKey(): string {
  return getStoredDemoAuth()?.key || '';
}

export function setStoredDemoAuth(auth: DemoSessionAuth): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DEMO_AUTH_SESSION_STORAGE, JSON.stringify(auth));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredDemoAccessKey(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(DEMO_AUTH_SESSION_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

export async function verifyDemoAccessResult(
  accessKey: string,
  presetId: PresetId
): Promise<DemoVerifyResult> {
  const trimmed = accessKey.trim();
  if (!trimmed || isStaticGitHubPagesHost()) {
    return { auth: null };
  }

  const clientRef =
    typeof window !== 'undefined'
      ? (new URLSearchParams(window.location.search).get('ref') || '')
          .replace(/[^a-zA-Z0-9._ -]/g, '')
          .trim()
          .slice(0, 40)
      : '';

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'verify',
        presetId,
        accessKey: trimmed,
        ...(clientRef ? { ref: clientRef } : {}),
      }),
    });

    if (res.status === 404 || res.status === 405) {
      staticHostDetected = true;
      return { auth: null };
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return { auth: null };

    const data = (await res.json()) as {
      unlocked?: boolean;
      role?: 'owner' | 'client' | 'none';
      allowedPreset?: PresetId | '*';
      expiresAt?: number | null;
      expired?: boolean;
      clientTokens?: Partial<Record<PresetId, string>>;
      expiringTokens?: Partial<Record<PresetId, { token: string; expiresAt: number }>>;
    };

    if (data.expired) {
      return {
        auth: null,
        expired: true,
        expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : undefined,
      };
    }

    if (
      res.ok &&
      data.unlocked &&
      (data.role === 'owner' || data.role === 'client') &&
      data.allowedPreset
    ) {
      const auth: DemoSessionAuth = {
        key: trimmed,
        role: data.role,
        allowedPreset: data.allowedPreset,
        expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : null,
        clientTokens: data.role === 'owner' ? data.clientTokens : undefined,
        expiringTokens: data.role === 'owner' ? data.expiringTokens : undefined,
      };
      setStoredDemoAuth(auth);
      return { auth };
    }
    return { auth: null };
  } catch {
    return { auth: null };
  }
}

export async function verifyDemoAccessKey(
  accessKey: string,
  presetId: PresetId
): Promise<DemoSessionAuth | null> {
  const result = await verifyDemoAccessResult(accessKey, presetId);
  return result.auth;
}

function isStaticGitHubPagesHost(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.toLowerCase().endsWith('github.io');
}

function buildContextualLinks(
  presetId: PresetId,
  userMessage: string,
  replyText: string,
  lang: ChatLanguage
): { links: AssistantLink[]; openCallbackForm: boolean } {
  const preset = CHATBOT_PRESETS[presetId];
  const combined = `${userMessage} ${replyText}`.toLowerCase();
  const links: AssistantLink[] = [];

  const mentionsEmergency =
    combined.includes('emergency') ||
    combined.includes('notfall') ||
    combined.includes('notdienst') ||
    combined.includes('zahnaerztekammer') ||
    combined.includes('ndz.at') ||
    combined.includes('pain') ||
    combined.includes('schmerz');

  const mentionsBooking =
    combined.includes('book') ||
    combined.includes('termin') ||
    combined.includes('softdent') ||
    combined.includes('calendly') ||
    combined.includes('appointment') ||
    combined.includes('lang=en');

  const mentionsCallback =
    combined.includes('callback') ||
    combined.includes('rückruf') ||
    combined.includes('30-second') ||
    combined.includes('30s') ||
    combined.includes('whatsapp') ||
    combined.includes('contact');

  if (
    preset.bookingUrl &&
    preset.bookingUrl.en !== '#quick-callback' &&
    (mentionsBooking || preset.category === 'dental' || preset.category === 'aesthetics')
  ) {
    links.push({
      label: pickText(preset.bookingUrl.label, lang),
      url:
        (lang === 'de'
          ? preset.bookingUrl.de
          : lang === 'fa'
            ? preset.bookingUrl.fa
            : preset.bookingUrl.en) || preset.bookingUrl.en,
    });
  }

  if (preset.emergencyUrl && mentionsEmergency) {
    links.push({
      label: pickText(preset.emergencyUrl.label, lang),
      url: preset.emergencyUrl.url,
    });
  }

  return {
    links,
    openCallbackForm: mentionsCallback || mentionsEmergency,
  };
}

export async function sendChatMessage(
  payload: SendChatPayload
): Promise<ChatAssistantReply> {
  const { presetId, message, language, history, accessKey } = payload;

  if (staticHostDetected || isStaticGitHubPagesHost()) {
    return getFallbackReply(presetId, message, language);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 9500);

  try {
    const effectiveKey =
      accessKey || getAuthorizedSessionForPreset(presetId)?.key || '';
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        presetId,
        message,
        language,
        history,
        accessKey: effectiveKey || undefined,
      }),
      signal: controller.signal,
    });

    if (response.status === 401 && presetId !== 'portfolio') {
      return {
        text: 'Access locked: please enter a valid access key for this private client preview.',
        source: 'fallback',
      };
    }

    if (response.status === 404 || response.status === 405) {
      staticHostDetected = true;
      return getFallbackReply(presetId, message, language);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return getFallbackReply(presetId, message, language);
    }

    const data = (await response.json()) as {
      ok?: boolean;
      reply?: string;
      suggestions?: Array<{ label: string; prompt: string }>;
      fallbackRequired?: boolean;
    };

    if (!data?.ok || !data.reply || data.fallbackRequired) {
      return getFallbackReply(presetId, message, language);
    }

    const enrichment = buildContextualLinks(
      presetId,
      message,
      data.reply,
      language
    );

    return {
      text: data.reply,
      source: 'gemini',
      links: enrichment.links,
      openCallbackForm: enrichment.openCallbackForm,
      showQualifier: detectQualifierIntent(presetId, message, data.reply),
      showSlots: detectSlotIntent(message, data.reply),
      suggestions: Array.isArray(data.suggestions) ? data.suggestions : undefined,
    };
  } catch {
    return getFallbackReply(presetId, message, language);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function animateFallbackStream(
  reply: ChatAssistantReply,
  onChunk: (partialText: string) => void
): Promise<ChatAssistantReply> {
  const full = reply.text;
  const step = Math.max(12, Math.ceil(full.length / 18));
  for (let i = step; i < full.length; i += step) {
    onChunk(full.slice(0, i));
    await new Promise((r) => window.setTimeout(r, 18));
  }
  onChunk(full);
  return reply;
}

export async function streamChatMessage(
  payload: SendChatPayload,
  onChunk: (partialText: string) => void
): Promise<ChatAssistantReply> {
  const { presetId, message, language, history, accessKey } = payload;

  if (staticHostDetected || isStaticGitHubPagesHost()) {
    return animateFallbackStream(
      getFallbackReply(presetId, message, language),
      onChunk
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const effectiveKey =
      accessKey || getAuthorizedSessionForPreset(presetId)?.key || '';
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        presetId,
        message,
        language,
        history,
        stream: true,
        accessKey: effectiveKey || undefined,
      }),
      signal: controller.signal,
    });

    if (response.status === 401 && presetId !== 'portfolio') {
      const lockedReply: ChatAssistantReply = {
        text: 'Access locked: please enter a valid access key for this private client preview.',
        source: 'fallback',
      };
      onChunk(lockedReply.text);
      return lockedReply;
    }

    if (response.status === 404 || response.status === 405) {
      staticHostDetected = true;
      return animateFallbackStream(
        getFallbackReply(presetId, message, language),
        onChunk
      );
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('text/event-stream') && response.body) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let accumulated = '';
      let suggestions: Array<{ label: string; prompt: string }> | undefined;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        const events = sseBuffer.split(/\r?\n\r?\n/);
        sseBuffer = events.pop() ?? '';

        for (const ev of events) {
          const dataLine = ev
            .split(/\r?\n/)
            .find((line) => line.startsWith('data:'));
          if (!dataLine) continue;
          try {
            const parsed = JSON.parse(dataLine.slice(5).trim()) as {
              delta?: string;
              done?: boolean;
              fallbackRequired?: boolean;
              suggestions?: Array<{ label: string; prompt: string }>;
            };
            if (parsed.fallbackRequired && !accumulated) {
              return animateFallbackStream(
                getFallbackReply(presetId, message, language),
                onChunk
              );
            }
            if (typeof parsed.delta === 'string' && parsed.delta) {
              accumulated += parsed.delta;
              onChunk(accumulated);
            }
            if (parsed.done && Array.isArray(parsed.suggestions)) {
              suggestions = parsed.suggestions;
            }
          } catch {
            // Ignore partial chunk JSON
          }
        }
      }

      if (!accumulated.trim()) {
        return animateFallbackStream(
          getFallbackReply(presetId, message, language),
          onChunk
        );
      }

      const enrichment = buildContextualLinks(
        presetId,
        message,
        accumulated,
        language
      );

      return {
        text: accumulated.trim(),
        source: 'gemini',
        links: enrichment.links,
        openCallbackForm: enrichment.openCallbackForm,
        showQualifier: detectQualifierIntent(presetId, message, accumulated),
        showSlots: detectSlotIntent(message, accumulated),
        suggestions,
      };
    }

    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as {
        ok?: boolean;
        reply?: string;
        suggestions?: Array<{ label: string; prompt: string }>;
        fallbackRequired?: boolean;
      };
      if (data?.ok && data.reply && !data.fallbackRequired) {
        const enrichment = buildContextualLinks(
          presetId,
          message,
          data.reply,
          language
        );
        return animateFallbackStream(
          {
            text: data.reply,
            source: 'gemini',
            links: enrichment.links,
            openCallbackForm: enrichment.openCallbackForm,
            showQualifier: detectQualifierIntent(presetId, message, data.reply),
            showSlots: detectSlotIntent(message, data.reply),
            suggestions: data.suggestions,
          },
          onChunk
        );
      }
    }

    return animateFallbackStream(
      getFallbackReply(presetId, message, language),
      onChunk
    );
  } catch {
    return animateFallbackStream(
      getFallbackReply(presetId, message, language),
      onChunk
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function fetchLiveSlots(
  presetId: PresetId,
  language: ChatLanguage,
  accessKey?: string
): Promise<LiveSlotsResult> {
  const smartFallback = generateSmartOpenSlots(presetId, language);
  if (staticHostDetected || isStaticGitHubPagesHost()) {
    return smartFallback;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);
  try {
    const effectiveKey =
      accessKey || getAuthorizedSessionForPreset(presetId)?.key || '';
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'slots',
        presetId,
        language,
        accessKey: effectiveKey || undefined,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return smartFallback;
    const data = (await res.json()) as {
      ok?: boolean;
      source?: 'google-calendar';
      fallbackToSchedule?: boolean;
      timezone?: string;
      timezoneShort?: string;
      lastSyncedLabel?: string;
      slots?: OpenSlotItem[];
    };
    if (
      data?.ok &&
      !data.fallbackToSchedule &&
      data.source === 'google-calendar' &&
      Array.isArray(data.slots) &&
      data.slots.length > 0
    ) {
      return {
        ok: true,
        source: 'google-calendar',
        timezone: data.timezone || smartFallback.timezone,
        timezoneShort: data.timezoneShort || smartFallback.timezoneShort,
        lastSyncedLabel: data.lastSyncedLabel || 'Google Calendar Live',
        slots: data.slots,
      };
    }
    return smartFallback;
  } catch {
    return smartFallback;
  } finally {
    window.clearTimeout(timer);
  }
}

function readStoredLeads(): LeadRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeadRecord[]) : [];
  } catch {
    return [];
  }
}

function readStatusOverrides(): Record<string, LeadRecord['status']> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LEAD_STATUS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, LeadRecord['status']>)
      : {};
  } catch {
    return {};
  }
}

export function getLeadsForPreset(presetId: PresetId): LeadRecord[] {
  const stored = readStoredLeads().filter((lead) => lead.presetId === presetId);
  const seeded = CHATBOT_PRESETS[presetId].sampleMorningDigest;
  const overrides = readStatusOverrides();

  return [...stored, ...seeded].map((lead) => ({
    ...lead,
    status: overrides[lead.id] ?? lead.status,
  }));
}

export function getAllLiveLeadCount(presetId: PresetId): number {
  return getLeadsForPreset(presetId).filter((l) => l.status !== 'completed').length;
}

export function updateLeadStatus(
  leadId: string,
  status: LeadRecord['status']
): void {
  if (typeof window === 'undefined') return;
  try {
    const overrides = readStatusOverrides();
    overrides[leadId] = status;
    window.localStorage.setItem(
      LEAD_STATUS_STORAGE_KEY,
      JSON.stringify(overrides)
    );
    window.dispatchEvent(new CustomEvent(LEADS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCapturedLeadsForPreset(presetId: PresetId): void {
  if (typeof window === 'undefined') return;
  try {
    const remaining = readStoredLeads().filter(
      (lead) => lead.presetId !== presetId
    );
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(remaining));
    const overrides = readStatusOverrides();
    for (const seed of CHATBOT_PRESETS[presetId].sampleMorningDigest) {
      delete overrides[seed.id];
    }
    window.localStorage.setItem(
      LEAD_STATUS_STORAGE_KEY,
      JSON.stringify(overrides)
    );
    window.dispatchEvent(new CustomEvent(LEADS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function inferPriority(
  inquiry: string,
  explicit?: LeadRecord['priority']
): LeadRecord['priority'] {
  if (explicit) return explicit;
  const lower = inquiry.toLowerCase();
  if (
    lower.includes('pain') ||
    lower.includes('urgent') ||
    lower.includes('schmerz') ||
    lower.includes('notfall') ||
    lower.includes('akut') ||
    lower.includes('today')
  ) {
    return 'urgent';
  }
  if (
    lower.includes('book') ||
    lower.includes('termin') ||
    lower.includes('slot') ||
    lower.includes('flight') ||
    lower.includes('pickup') ||
    lower.includes('quote')
  ) {
    return 'booking';
  }
  return 'inquiry';
}

export async function submitLeadCallback(
  payload: SubmitLeadPayload
): Promise<{ lead: LeadRecord; webhookSent: boolean }> {
  const now = new Date();
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const inferredSegment: LeadRecord['segment'] | undefined =
    payload.segment ??
    (payload.presetId === 'shahin'
      ? /vtct|level\s*7|cpd|course|academy|diploma|doctor|dentist|nurse|midwi|pharmac|prospectus|آکادمی|دوره|دیپلم|پزشک|پرستار/i.test(
          payload.inquiry
        )
        ? 'academy'
        : 'clinic'
      : undefined);

  const lead: LeadRecord = {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    presetId: payload.presetId,
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    inquiry: payload.inquiry.trim(),
    preferredLang: payload.preferredLang,
    timestamp: `${formattedTime} (Live)`,
    isoTime: now.toISOString(),
    priority: inferPriority(payload.inquiry, payload.priority),
    status: 'new',
    source: 'live-visitor',
    segment: inferredSegment,
    extraContext:
      payload.extraContext ||
      (inferredSegment === 'academy'
        ? 'Academy Delegate · Captured in Chat'
        : inferredSegment === 'clinic'
          ? 'Harley Street Clinic Patient · Captured in Chat'
          : `${CHATBOT_PRESETS[payload.presetId].shortLabel} · Captured in Chat`),
  };

  if (typeof window !== 'undefined') {
    try {
      const existing = readStoredLeads();
      const updated = [lead, ...existing].slice(0, 60);
      window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(LEADS_UPDATED_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }

  let webhookSent = false;
  const businessName = CHATBOT_PRESETS[payload.presetId].businessName;
  const leadPayload = {
    ...lead,
    businessName,
  };

  // 1. Primary: Server-side Vercel /api/chat webhook (keeps LEAD_WEBHOOK_URL secret)
  if (!staticHostDetected && !isStaticGitHubPagesHost()) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8500);
    try {
      const accessKey =
        getAuthorizedSessionForPreset(payload.presetId)?.key || undefined;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'lead',
          presetId: payload.presetId,
          accessKey,
          lead: leadPayload,
        }),
        signal: controller.signal,
      });

      if (res.status === 404 || res.status === 405) {
        staticHostDetected = true;
      } else if (
        res.ok &&
        (res.headers.get('content-type') || '').includes('application/json')
      ) {
        const data = (await res.json()) as { webhookSent?: boolean };
        if (data?.webhookSent) {
          webhookSent = true;
        }
      }
    } catch {
      // Fall through to secondary client-side webhook if configured
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  // 2. Secondary fallback: VITE_LEAD_WEBHOOK_URL (e.g. GitHub Pages or if LEAD_WEBHOOK_URL not set)
  if (!webhookSent) {
    const webhookUrl = (
      import.meta.env?.VITE_LEAD_WEBHOOK_URL as string | undefined
    )?.trim();

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(leadPayload),
        });
        webhookSent = true;
      } catch {
        webhookSent = false;
      }
    }
  }

  return { lead, webhookSent };
}
