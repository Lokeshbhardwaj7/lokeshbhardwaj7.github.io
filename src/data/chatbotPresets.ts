export type PresetId =
  | 'portfolio'
  | 'bitriol'
  | 'jovanovic'
  | 'fieltsch'
  | 'salon'
  | 'chauffeur'
  | 'shahin'
  | 'contractor';

export type ChatLanguage = 'en' | 'de' | 'fa';

export interface LocalizedText {
  en: string;
  de?: string;
  fa?: string;
}

export function pickText(text: LocalizedText, lang: ChatLanguage): string {
  return text[lang] || text.en;
}

export interface PresetQuickChip {
  id: string;
  label: LocalizedText;
  prompt: LocalizedText;
  action?: 'callback' | 'booking' | 'emergency' | 'quote' | 'previsit';
}

export interface LeadRecord {
  id: string;
  presetId: PresetId;
  name: string;
  phone: string;
  inquiry: string;
  preferredLang: ChatLanguage;
  timestamp: string;
  isoTime: string;
  priority: 'urgent' | 'booking' | 'inquiry';
  status: 'new' | 'pending-callback' | 'completed';
  source: 'live-visitor' | 'after-hours-sample';
  segment?: 'academy' | 'clinic';
  extraContext?: string;
}

export interface PresetRateOrRouteItem {
  id: string;
  label: LocalizedText;
  detail: LocalizedText;
  price: string;
  durationOrCapacity: string;
}

export interface ChatbotPreset {
  id: PresetId;
  shortLabel: string;
  categoryLabel: LocalizedText;
  businessName: string;
  assistantName: string;
  tagline: LocalizedText;
  location: string;
  category: 'portfolio' | 'dental' | 'beauty' | 'luxury-mobility' | 'aesthetics' | 'home-services';
  hasBilingual: boolean;
  secondaryLanguage?: 'de' | 'fa';
  defaultLanguage: ChatLanguage;
  themeMode?: 'obsidian' | 'harley-ivory';
  accentHex: string;
  badgeText: LocalizedText;
  greeting: LocalizedText;
  openingHours: LocalizedText;
  phoneDisplay: string;
  emailDisplay?: string;
  whatsappUrl?: string;
  bookingUrl?: {
    en: string;
    de?: string;
    fa?: string;
    label: LocalizedText;
    platform: string;
  };
  emergencyUrl?: {
    url: string;
    label: LocalizedText;
  };
  insuranceSummary?: LocalizedText;
  accessibilityNote?: LocalizedText;
  preVisitChecklist?: LocalizedText[];
  pricingOrRoutes?: PresetRateOrRouteItem[];
  quickChips: PresetQuickChip[];
  callbackTitle: LocalizedText;
  callbackSubtitle: LocalizedText;
  callbackPlaceholder: LocalizedText;
  guardrailsNote?: LocalizedText;
  sampleMorningDigest: LeadRecord[];
}

export const PRESET_ORDER: PresetId[] = [
  'portfolio',
  'bitriol',
  'jovanovic',
  'fieltsch',
  'salon',
  'chauffeur',
  'shahin',
  'contractor',
];

export function isPresetId(value: string | null | undefined): value is PresetId {
  return Boolean(value && PRESET_ORDER.includes(value as PresetId));
}

export function resolveDemoPresetFromSearch(search: string): PresetId | null {
  const params = new URLSearchParams(search);
  if (!params.has('demo')) return null;
  const raw = params.get('demo')?.trim().toLowerCase();
  if (!raw || raw === 'studio' || raw === 'all' || raw === '1' || raw === 'true') {
    return 'bitriol';
  }
  if (isPresetId(raw)) {
    return raw;
  }
  return 'portfolio';
}

export const CHATBOT_PRESETS: Record<PresetId, ChatbotPreset> = {
  portfolio: {
    id: 'portfolio',
    shortLabel: 'Portfolio',
    categoryLabel: {
      en: 'Senior Frontend & AI Systems',
      de: 'Senior Frontend & KI-Systeme',
    },
    businessName: 'Bhardwaj Lokesh',
    assistantName: 'Lokesh AI Concierge',
    tagline: {
      en: 'Senior Frontend Architect · React, Next.js, Vue & Zero-Cost AI Conversion Systems',
      de: 'Senior Frontend Architect · React, Next.js, Vue & KI-Konversionssysteme',
    },
    location: 'Ahmedabad, IN · US / UK / EU / UAE Remote',
    category: 'portfolio',
    hasBilingual: false,
    defaultLanguage: 'en',
    accentHex: '#34D399',
    badgeText: {
      en: '4+ Yrs Exp · 30% Faster Loads · Live Inquiry Capture',
      de: '4+ J. Erfahrung · 30% schneller · Live-Anfragen',
    },
    greeting: {
      en: "Hi! I'm Lokesh Bhardwaj's AI assistant. Ask me about his 4+ years building Harlem Wizards, EnvestHub & Metrics by Sellcord, his 30% page-speed impact, or request a 30-second project callback.",
      de: "Hallo! Ich bin der KI-Assistent von Lokesh Bhardwaj. Fragen Sie mich nach seinen Projekten oder starten Sie eine Projektanfrage.",
    },
    openingHours: {
      en: 'Mon–Fri · Flexible overlap across US, UK, EU & UAE timezones (IST +5:30)',
      de: 'Mo–Fr · Flexible Überschneidung mit US, UK, EU & VAE Zeitzonen',
    },
    phoneDisplay: 'Direct call link shared after brief',
    emailDisplay: 'lokeshbhardwajlj@gmail.com',
    bookingUrl: {
      en: 'mailto:lokeshbhardwajlj@gmail.com?subject=Project%20Inquiry%20%E2%80%94%20Lokesh%20Bhardwaj',
      de: 'mailto:lokeshbhardwajlj@gmail.com?subject=Project%20Inquiry%20%E2%80%94%20Lokesh%20Bhardwaj',
      label: {
        en: 'Email Direct Brief',
        de: 'Direkte E-Mail senden',
      },
      platform: 'Direct Email / Inquiry',
    },
    quickChips: [
      {
        id: 'exp',
        label: { en: '4+ Yrs & 30% Speed Boost', de: 'Erfahrung & 30% Speed' },
        prompt: {
          en: "Tell me about Lokesh's 4+ years experience and how he achieved a 30% page load speed boost.",
          de: 'Erzähle mir über Lokeshs Erfahrung und den 30% Speed-Boost.',
        },
      },
      {
        id: 'projects',
        label: { en: 'Harlem Wizards & EnvestHub', de: 'Projekte im Überblick' },
        prompt: {
          en: 'Explain what Lokesh built on Harlem Wizards, EnvestHub, and Metrics by Sellcord.',
          de: 'Was hat Lokesh bei Harlem Wizards, EnvestHub und Metrics by Sellcord gebaut?',
        },
      },
      {
        id: 'services',
        label: { en: 'AI Chatbot & SaaS Services', de: 'Services & KI-Chatbot' },
        prompt: {
          en: 'What services does Lokesh offer for international SaaS and service businesses?',
          de: 'Welche Services bietet Lokesh für internationale Teams an?',
        },
      },
      {
        id: 'callback',
        label: { en: 'Request Project Callback', de: 'Rückruf anfordern' },
        prompt: {
          en: "I'd like to discuss a frontend or AI receptionist project with Lokesh.",
          de: 'Ich möchte ein Projekt mit Lokesh besprechen.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: '30-Second Project Inquiry Callback',
      de: '30-Sekunden Projektanfrage',
    },
    callbackSubtitle: {
      en: 'Share your contact details & scope — Lokesh responds personally via email or call link.',
      de: 'Kontaktdaten hinterlassen — Lokesh meldet sich persönlich.',
    },
    callbackPlaceholder: {
      en: 'e.g. Need a bilingual AI booking assistant or React SaaS UI overhaul',
      de: 'z.B. Zweisprachiger KI-Assistent oder React SaaS UI',
    },
    sampleMorningDigest: [
      {
        id: 'port-seed-1',
        presetId: 'portfolio',
        name: 'Marcus Weber (Vienna Agency)',
        phone: '+43 660 555 0192',
        inquiry: 'Interested in white-label bilingual dental AI receptionists for 3 clinic clients.',
        preferredLang: 'en',
        timestamp: '07:42 AM',
        isoTime: '2026-12-12T07:42:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Scope: AI Receptionist & Booking System',
      },
      {
        id: 'port-seed-2',
        presetId: 'portfolio',
        name: 'Elena Vance (UK SaaS Founder)',
        phone: '+44 7700 900412',
        inquiry: 'React dashboard Core Web Vitals optimization + dynamic schema form builder.',
        preferredLang: 'en',
        timestamp: '06:15 AM',
        isoTime: '2026-12-12T06:15:00Z',
        priority: 'inquiry',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Scope: SaaS UI Modernization',
      },
    ],
  },

  bitriol: {
    id: 'bitriol',
    shortLabel: 'Dr. Bitriol',
    categoryLabel: {
      en: '1220 Vienna · UNO-City Dental',
      de: '1220 Wien · Zahnarztpraxis',
    },
    businessName: 'Zahnarztpraxis Dr. Barbara Bitriol',
    assistantName: 'Dr. Bitriol Digital Reception',
    tagline: {
      en: 'Gentle, anxiety-free dental care near UNO-City (1220 Vienna) · Alle Kassen & Private',
      de: 'Einfühlsame, angstfreie Zahnmedizin bei der UNO-City (1220 Wien) · Alle Kassen & Privat',
    },
    location: 'Wagramer Straße 25/1/B-2, 1220 Wien (U1 Alte Donau)',
    category: 'dental',
    hasBilingual: true,
    defaultLanguage: 'en',
    accentHex: '#2DD4BF',
    badgeText: {
      en: '1220 Vienna · Alle Kassen & Private · Elevator Access',
      de: '1220 Wien · Alle Kassen & Privat · Barrierefrei',
    },
    greeting: {
      en: 'Welcome to Dr. Barbara Bitriol Dental Practice (1220 Vienna, near UNO-City). I can help with Alle Kassen/Private insurance, barrier-free access, Softdent online booking (?lang=en), phone hours (08:00–14:00), or requesting a 30s callback.',
      de: 'Willkommen in der Zahnarztpraxis Dr. Barbara Bitriol (1220 Wien, Nähe UNO-City). Ich helfe Ihnen gerne bei Fragen zu Alle Kassen & Privat, barrierefreiem Zugang, Softdent-Terminbuchung, Telefonzeiten (08:00–14:00) oder einem Rückrufwunsch.',
    },
    openingHours: {
      en: 'Phone Reception: 08:00–14:00 · Mon 08:30–13:30 & 14:30–17:30 · Tue 08:30–14:00 · Wed 09:30–14:00 & 15:00–18:30',
      de: 'Telefonzeiten: 08:00–14:00 · Mo 08:30–13:30 & 14:30–17:30 · Di 08:30–14:00 · Mi 09:30–14:00 & 15:00–18:30',
    },
    phoneDisplay: '+43 1 263 64 64',
    emailDisplay: 'office@dr-bitriol.at',
    bookingUrl: {
      en: 'https://www.dr-bitriol.at/?lang=en#online-termin',
      de: 'https://www.dr-bitriol.at/#online-termin',
      label: {
        en: 'Open Softdent Booking (EN ?lang=en)',
        de: 'Softdent Online-Termin (DE)',
      },
      platform: 'Softdent Online Booking',
    },
    emergencyUrl: {
      url: 'https://wr.zahnaerztekammer.at',
      label: {
        en: 'Vienna Dental Emergency (wr.zahnaerztekammer.at)',
        de: 'Wiener Zahnärztlicher Notdienst (wr.zahnaerztekammer.at)',
      },
    },
    insuranceSummary: {
      en: 'All Austrian statutory insurances (Alle Kassen: ÖGK, SVS, BVAEB, KFA) + Private patients welcome.',
      de: 'Alle Kassen (ÖGK, SVS, BVAEB, KFA) sowie Privatpatienten herzlich willkommen.',
    },
    accessibilityNote: {
      en: '1st floor with elevator / wheelchair-accessible barrier-free entrance. 2 min from U1 Alte Donau.',
      de: '1. Stock mit Aufzug & rollstuhlgerechtem, barrierefreiem Zugang. 2 Min. von der U1 Alte Donau.',
    },
    quickChips: [
      {
        id: 'softdent',
        label: { en: 'Book via Softdent (?lang=en)', de: 'Softdent Termin buchen' },
        prompt: {
          en: 'How do I book an appointment online in English via Softdent?',
          de: 'Wie kann ich online über Softdent einen Termin buchen?',
        },
        action: 'booking',
      },
      {
        id: 'kassen',
        label: { en: 'Alle Kassen & Private?', de: 'Kassen & Privat?' },
        prompt: {
          en: 'Do you accept Alle Kassen (ÖGK, SVS, KFA) and private insurance?',
          de: 'Nehmen Sie alle Kassen und Privatpatienten an?',
        },
      },
      {
        id: 'anxiety',
        label: { en: 'Anxiety-Free & Elevator Access', de: 'Angstfreie Behandlung & Aufzug' },
        prompt: {
          en: 'Is the clinic gentle for anxious patients and wheelchair/elevator accessible?',
          de: 'Ist die Praxis für Angstpatienten geeignet und barrierefrei mit Aufzug erreichbar?',
        },
      },
      {
        id: 'hours-emergency',
        label: { en: 'Hours (08–14h) & Emergency', de: 'Telefonzeiten & Notdienst' },
        prompt: {
          en: 'What are your phone hours and what should I do in a dental emergency?',
          de: 'Wann sind Ihre Telefonzeiten und wohin wende ich mich im Notfall?',
        },
        action: 'emergency',
      },
    ],
    callbackTitle: {
      en: '30-Second Reception Callback Request',
      de: '30-Sekunden Rückrufanfrage',
    },
    callbackSubtitle: {
      en: 'Leave your details — our 1220 Vienna desk prioritizes callbacks during the 08:00–14:00 phone window.',
      de: 'Hinterlassen Sie Ihre Nummer — unser Team ruft Sie im Telefonfenster 08:00–14:00 verlässlich zurück.',
    },
    callbackPlaceholder: {
      en: 'e.g. Check-up + oral hygiene next week (ÖGK E-Card, prefer morning)',
      de: 'z.B. Kontrolle + Mundhygiene nächste Woche (ÖGK, vormittags bevorzugt)',
    },
    guardrailsNote: {
      en: 'Clinical Guardrail: Does not diagnose symptoms or prescribe medication. Acute pain routes to wr.zahnaerztekammer.at.',
      de: 'Medizinischer Hinweis: Keine Diagnosen oder Rezepte. Bei akuten Schmerzen: wr.zahnaerztekammer.at.',
    },
    sampleMorningDigest: [
      {
        id: 'bit-seed-1',
        presetId: 'bitriol',
        name: 'Sarah Jenkins (UNO-City Staff)',
        phone: '+43 676 555 0148',
        inquiry: 'New patient check-up + cleaning. Needs wheelchair/elevator access & EN consultation.',
        preferredLang: 'en',
        timestamp: '07:18 AM',
        isoTime: '2026-12-12T07:18:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Alle Kassen (ÖGK) · Softdent EN link viewed',
      },
      {
        id: 'bit-seed-2',
        presetId: 'bitriol',
        name: 'Lukas Hofer',
        phone: '+43 664 555 0821',
        inquiry: 'Starke Zahnschmerzen seit gestern Abend, bittet um Akut-Einschub am Vormittag.',
        preferredLang: 'de',
        timestamp: '06:50 AM',
        isoTime: '2026-12-12T06:50:00Z',
        priority: 'urgent',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Hinweis auf wr.zahnaerztekammer.at erhalten',
      },
    ],
  },

  jovanovic: {
    id: 'jovanovic',
    shortLabel: 'Dr. Jovanovic',
    categoryLabel: {
      en: '1020 Vienna · Longevity Dental',
      de: '1020 Wien · Zahnstudio',
    },
    businessName: 'Zahnarztstudio Dr. Miona Jovanovic',
    assistantName: 'Dr. Jovanovic Studio Concierge',
    tagline: {
      en: 'Preventive & Longevity Dentistry in 1020 Vienna · SVS/KFA Kassenarzt · ÖGK/BVAEB Wahlarzt',
      de: 'Präventive & Longevity-Zahnmedizin in 1020 Wien · SVS/KFA Kasse · ÖGK/BVAEB Wahlarzt',
    },
    location: 'Zirkusgasse 3/2/RO1, 1020 Wien (Leopoldstadt)',
    category: 'dental',
    hasBilingual: true,
    defaultLanguage: 'en',
    accentHex: '#D6C3A5',
    badgeText: {
      en: '1020 Vienna · Preventive & Longevity · EN / DE / SR',
      de: '1020 Wien · Prävention & Ästhetik · DE / EN / SR',
    },
    greeting: {
      en: 'Welcome to Dr. Miona Jovanovic Dental Studio in 1020 Vienna. Ask about our preventive & longevity dentistry, SVS/KFA direct insurance vs. ÖGK/BVAEB Wahlarzt reimbursement, Softdent (?lang=en) booking, or request a callback.',
      de: 'Willkommen in der Zahnarztpraxis Dr. med. dent. Miona Jovanovic in 1020 Wien. Gerne helfe ich bei Fragen zu präventiver Zahnmedizin, SVS/KFA vs. ÖGK/BVAEB Wahlarzt, Softdent-Terminbuchung oder einem Rückrufwunsch.',
    },
    openingHours: {
      en: 'Mon & Wed 13:00–19:00 · Tue 07:30–12:30 · Thu & Fri 07:30–13:30',
      de: 'Mo & Mi 13:00–19:00 · Di 07:30–12:30 · Do & Fr 07:30–13:30',
    },
    phoneDisplay: '+43 664 162 3111',
    emailDisplay: 'office@zahnarzt-jovanovic.at',
    bookingUrl: {
      en: 'https://zahnarzt-jovanovic.at/?lang=en#booking',
      de: 'https://zahnarzt-jovanovic.at/#termin',
      label: {
        en: 'Book Online via Softdent (?lang=en)',
        de: 'Online-Termin über Softdent (DE)',
      },
      platform: 'Softdent Online Booking',
    },
    emergencyUrl: {
      url: 'https://wr.zahnaerztekammer.at',
      label: {
        en: 'Vienna Dental Emergency (wr.zahnaerztekammer.at)',
        de: 'Wiener Zahnärztlicher Notdienst (wr.zahnaerztekammer.at)',
      },
    },
    insuranceSummary: {
      en: 'Direct Kassenarzt for SVS & KFA · Wahlarzt (private with tariff reimbursement) for ÖGK & BVAEB + Private.',
      de: 'Kassenarzt für SVS & KFA · Wahlarzt (mit Kassenrückerstattung) für ÖGK & BVAEB sowie Privat.',
    },
    accessibilityNote: {
      en: 'Calm, technology-assisted preventive studio in Leopoldstadt (1020 Vienna). Team speaks DE, EN & SR.',
      de: 'Moderne, angstfreie Wohlfühlpraxis in der Leopoldstadt (1020 Wien). Sprachen: DE, EN & SR.',
    },
    quickChips: [
      {
        id: 'insurance-1020',
        label: { en: 'ÖGK / SVS / KFA Coverage', de: 'ÖGK / SVS / KFA Abrechnung' },
        prompt: {
          en: 'How does insurance billing work for ÖGK, SVS, KFA, and BVAEB?',
          de: 'Wie funktioniert die Abrechnung mit ÖGK, SVS, KFA und BVAEB?',
        },
      },
      {
        id: 'longevity',
        label: { en: 'Preventive & Longevity Care', de: 'Prävention & Longevity' },
        prompt: {
          en: 'What treatments are included in preventive and longevity dentistry?',
          de: 'Welche Leistungen gehören zur präventiven und ästhetischen Zahnmedizin?',
        },
      },
      {
        id: 'softdent-en',
        label: { en: 'Softdent Booking (?lang=en)', de: 'Softdent Termin buchen' },
        prompt: {
          en: 'Can I book online in English via Softdent or check opening hours?',
          de: 'Kann ich online über Softdent buchen und wann sind die Ordinationszeiten?',
        },
        action: 'booking',
      },
      {
        id: 'callback-jovanovic',
        label: { en: '30s Callback Request', de: '30s Rückruf anfordern' },
        prompt: {
          en: 'Please arrange a callback for a consultation.',
          de: 'Bitte rufen Sie mich für eine Terminberatung zurück.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: '30-Second Studio Callback',
      de: '30-Sekunden Praxis-Rückruf',
    },
    callbackSubtitle: {
      en: 'Our 1020 Vienna team will confirm your ideal slot and insurance details.',
      de: 'Unser Team in 1020 Wien klärt Ihren Wunschtermin und Kassenstatus direkt.',
    },
    callbackPlaceholder: {
      en: 'e.g. Veneer / aligner consultation or longevity hygiene check (SVS / ÖGK)',
      de: 'z.B. Mundhygiene oder Aligner-Beratung (SVS / ÖGK Wahlarzt)',
    },
    guardrailsNote: {
      en: 'Clinical Guardrail: Information & booking only — no medical diagnosis or prescriptions.',
      de: 'Hinweis: Keine ärztliche Diagnose oder Verschreibung — bei Notfällen wr.zahnaerztekammer.at.',
    },
    sampleMorningDigest: [
      {
        id: 'jov-seed-1',
        presetId: 'jovanovic',
        name: 'Hannah Lindqvist',
        phone: '+43 699 555 0274',
        inquiry: 'Interested in clear aligners + prophylactic cleaning (ÖGK Wahlarzt inquiry).',
        preferredLang: 'en',
        timestamp: '07:55 AM',
        isoTime: '2026-12-12T07:55:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Softdent ?lang=en info shared',
      },
      {
        id: 'jov-seed-2',
        presetId: 'jovanovic',
        name: 'Stefan Novak',
        phone: '+43 664 555 0933',
        inquiry: 'SVS Patient — jährliche Kontrolle & professionelle Zahnreinigung am Nachmittag.',
        preferredLang: 'de',
        timestamp: '06:30 AM',
        isoTime: '2026-12-12T06:30:00Z',
        priority: 'inquiry',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Kassenarzt SVS bestätigt',
      },
    ],
  },

  fieltsch: {
    id: 'fieltsch',
    shortLabel: 'Dr. Fieltsch',
    categoryLabel: {
      en: '5020 Salzburg · Digital Dental',
      de: '5020 Salzburg · Moderne Zahnmedizin',
    },
    businessName: 'Zahnarztordination Dr. Matthias Fieltsch',
    assistantName: 'Dr. Fieltsch Digital Desk',
    tagline: {
      en: 'Salzburg Digital Dentistry · 3Shape Intraoral Scan · 3D X-Ray · Pre-Visit E-Card & Anamnesebogen',
      de: 'Zahnmedizin Salzburg · 3Shape Digital-Scan · 3D-Röntgen · E-Card & Anamnesebogen-Service',
    },
    location: 'Linzer Gasse 27, 5020 Salzburg',
    category: 'dental',
    hasBilingual: true,
    defaultLanguage: 'en',
    accentHex: '#38BDF8',
    badgeText: {
      en: 'Salzburg · 3Shape 3D Scan · E-Card & Anamnesebogen Helper',
      de: 'Salzburg · 3Shape & 3D-Röntgen · E-Card & Anamnesebogen',
    },
    greeting: {
      en: 'Welcome to Dr. Matthias Fieltsch Dental Practice in Salzburg. I can walk you through our impression-free 3Shape digital scanner, 3D X-ray imaging, E-Card & Anamnesebogen pre-visit checklist, ndz.at emergency info, or Calendly/callback booking.',
      de: 'Willkommen in der Zahnarztordination Dr. Matthias Fieltsch in Salzburg. Ich informiere Sie gerne über unseren abdruckfreien 3Shape-Scanner, 3D-Röntgen, E-Card & Anamnesebogen-Checkliste, ndz.at Notdienst sowie Termine.',
    },
    openingHours: {
      en: 'Mon–Thu 08:00–11:00 & 13:00–15:00 · Fri by arrangement / callback',
      de: 'Mo–Do 08:00–11:00 & 13:00–15:00 · Fr nach Vereinbarung',
    },
    phoneDisplay: '+43 662 87 13 56',
    emailDisplay: 'info@zahnmedizinsalzburg.at',
    bookingUrl: {
      en: 'https://zahnmedizinsalzburg.at/#calendly-booking',
      de: 'https://zahnmedizinsalzburg.at/#termin',
      label: {
        en: 'Open Calendly / Online Booking',
        de: 'Calendly / Online-Termin öffnen',
      },
      platform: 'Calendly + Reception Callback',
    },
    emergencyUrl: {
      url: 'https://ndz.at',
      label: {
        en: 'Salzburg Dental Emergency (ndz.at)',
        de: 'Notdienstzentrum Salzburg (ndz.at)',
      },
    },
    insuranceSummary: {
      en: 'Accepts Austrian health funds (ÖGK, BVAEB, SVS, KFA) — please bring your valid E-Card.',
      de: 'Alle gängigen Kassen (ÖGK, BVAEB, SVS, KFA) — bitte gültige E-Card mitbringen.',
    },
    preVisitChecklist: [
      {
        en: 'Valid Austrian E-Card + photo ID for check-in',
        de: 'Gültige E-Card + Lichtbildausweis zur Anmeldung',
      },
      {
        en: 'Completed Anamnesebogen (downloadable via zahnmedizinsalzburg.at)',
        de: 'Ausgefüllter Anamnesebogen (Download auf zahnmedizinsalzburg.at)',
      },
      {
        en: 'List of current medications / allergies & recent X-rays if available',
        de: 'Aktuelle Medikamentenliste / Allergien & vorhandene Röntgenbilder',
      },
      {
        en: 'No messy putty impressions needed — 3Shape 3D digital optical scanning on site',
        de: 'Kein unangenehmer Abdruck nötig — digitaler 3Shape-Scan vor Ort',
      },
    ],
    quickChips: [
      {
        id: 'previsit-salzburg',
        label: { en: 'E-Card & Anamnesebogen Helper', de: 'E-Card & Anamnesebogen-Hilfe' },
        prompt: {
          en: 'What should I bring for my first visit (E-Card and Anamnesebogen)?',
          de: 'Was muss ich zum Erstbesuch mitbringen (E-Card und Anamnesebogen)?',
        },
        action: 'previsit',
      },
      {
        id: 'tech-3shape',
        label: { en: '3Shape Scan & 3D X-Ray', de: '3Shape & 3D-Röntgen' },
        prompt: {
          en: 'Tell me about your 3Shape digital scanner and 3D X-ray equipment.',
          de: 'Wie funktionieren der 3Shape Digital-Scanner und das 3D-Röntgen?',
        },
      },
      {
        id: 'salzburg-emergency',
        label: { en: 'Salzburg Emergency (ndz.at)', de: 'Notdienst Salzburg (ndz.at)' },
        prompt: {
          en: 'What is the Salzburg dental emergency link after clinic hours?',
          de: 'Wo finde ich den zahnärztlichen Notdienst in Salzburg (ndz.at)?',
        },
        action: 'emergency',
      },
      {
        id: 'calendly-cb',
        label: { en: 'Book / 30s Callback', de: 'Termin / Rückruf' },
        prompt: {
          en: 'I want to schedule a visit via Calendly or request a callback.',
          de: 'Ich möchte einen Termin vereinbaren oder einen Rückruf anfordern.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: '30-Second Salzburg Callback Capture',
      de: '30-Sekunden Rückruf (Salzburg)',
    },
    callbackSubtitle: {
      en: 'Our Linzer Gasse desk also sends your Anamnesebogen prep link right away.',
      de: 'Unser Team in der Linzer Gasse meldet sich mit Terminvorschlägen & Anamnesebogen.',
    },
    callbackPlaceholder: {
      en: 'e.g. First visit check-up + 3D X-ray consult (have E-Card ready)',
      de: 'z.B. Erstordination + 3D-Röntgen Beratung (E-Card vorhanden)',
    },
    guardrailsNote: {
      en: 'Clinical Guardrail: Does not diagnose or prescribe. Urgent off-hours dental care routes to ndz.at.',
      de: 'Hinweis: Keine Diagnose oder Verschreibung. Notdienst außerhalb der Zeiten: ndz.at.',
    },
    sampleMorningDigest: [
      {
        id: 'fiel-seed-1',
        presetId: 'fieltsch',
        name: 'Katharina Berger',
        phone: '+43 662 555 0187',
        inquiry: 'Ersttermin mit 3Shape Scan für Krone — Anamnesebogen bereits ausgefüllt.',
        preferredLang: 'de',
        timestamp: '07:25 AM',
        isoTime: '2026-12-12T07:25:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'E-Card (ÖGK) bestätigt · Anamnesebogen bereit',
      },
      {
        id: 'fiel-seed-2',
        presetId: 'fieltsch',
        name: 'David Miller',
        phone: '+43 650 555 0419',
        inquiry: 'Visiting Salzburg — lost temporary crown, asking about ndz.at vs today morning slot.',
        preferredLang: 'en',
        timestamp: '05:50 AM',
        isoTime: '2026-12-12T05:50:00Z',
        priority: 'urgent',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Routed to ndz.at emergency info + morning callback queued',
      },
    ],
  },

  salon: {
    id: 'salon',
    shortLabel: 'Salon',
    categoryLabel: {
      en: 'Austin & London Outreach Demo',
      de: 'Austin & London Salon Demo',
    },
    businessName: 'Luxe Hair & Beauty Studio',
    assistantName: 'Luxe Salon Booking Concierge',
    tagline: {
      en: 'Austin (South Congress) & London (Marylebone) · Transparent Pricing, Stylist Slots & 24/7 Booking',
      de: 'Austin & London · Transparente Preise, Stylist-Slots & Buchung',
    },
    location: 'Austin TX · London Marylebone',
    category: 'beauty',
    hasBilingual: false,
    defaultLanguage: 'en',
    accentHex: '#F472B6',
    badgeText: {
      en: 'Austin & London · Service Pricing & Live Stylist Slots',
      de: 'Austin & London · Preise & Stylisten-Termine',
    },
    greeting: {
      en: "Hi gorgeous! Welcome to Luxe Hair & Beauty Studio (Austin & London). Ask about our Balayage, Precision Cuts & Keratin pricing, check open Stylist slots, or lock in a 30-second booking callback.",
      de: 'Willkommen im Luxe Hair & Beauty Studio.',
    },
    openingHours: {
      en: 'Tue–Sat 09:00–20:00 · Sun 10:00–17:00',
      de: 'Di–Sa 09:00–20:00 · So 10:00–17:00',
    },
    phoneDisplay: '+44 20 7946 0821 / +1 (512) 555-0148',
    emailDisplay: 'concierge@luxestudio-demo.example',
    bookingUrl: {
      en: '#quick-callback',
      de: '#quick-callback',
      label: {
        en: 'Reserve Stylist Callback',
        de: 'Stylist-Rückruf buchen',
      },
      platform: 'Direct Studio Booking',
    },
    pricingOrRoutes: [
      {
        id: 'balayage',
        label: { en: 'Signature Balayage & Gloss', de: 'Signature Balayage & Gloss' },
        detail: {
          en: 'Senior Colorist · Includes bond builder & blowout',
          de: 'Senior Colorist inkl. Pflege & Blowout',
        },
        price: '$220 / £180',
        durationOrCapacity: '2h 45m · Today 14:30',
      },
      {
        id: 'cut',
        label: { en: 'Precision Cut & Blowout', de: 'Precision Cut & Blowout' },
        detail: {
          en: 'Creative Director · Tailored dry & wet sculpt',
          de: 'Creative Director',
        },
        price: '$95 / £75',
        durationOrCapacity: '60m · Tomorrow 11:00',
      },
      {
        id: 'keratin',
        label: { en: 'Silk Keratin Smoothing', de: 'Silk Keratin Smoothing' },
        detail: {
          en: 'Formaldehyde-free frizz shield up to 16 weeks',
          de: 'Bis zu 16 Wochen Glanz',
        },
        price: '$260 / £210',
        durationOrCapacity: '2h 15m · Thu 10:30',
      },
      {
        id: 'bridal',
        label: { en: 'Editorial / Event Styling', de: 'Event Styling' },
        detail: {
          en: 'Runway waves, updo & red-carpet finish',
          de: 'Event Finish',
        },
        price: '$165 / £135',
        durationOrCapacity: '75m · Fri 16:00',
      },
    ],
    quickChips: [
      {
        id: 'salon-pricing',
        label: { en: 'Pricing Menu (US / UK)', de: 'Preise' },
        prompt: {
          en: 'What are your prices for Balayage, Precision Cut, and Keratin Smoothing?',
          de: 'Was kosten Balayage, Schnitt und Keratin?',
        },
      },
      {
        id: 'stylist-slots',
        label: { en: 'Open Stylist Slots', de: 'Freie Termine' },
        prompt: {
          en: 'Which Senior Stylist or Creative Director slots are open today and tomorrow?',
          de: 'Welche Stylisten-Termine sind frei?',
        },
      },
      {
        id: 'salon-policy',
        label: { en: 'Consultation & Policy', de: 'Beratung' },
        prompt: {
          en: 'Do you offer free color consultations and what is your cancellation policy?',
          de: 'Bieten Sie kostenlose Farbberatung an?',
        },
      },
      {
        id: 'salon-book',
        label: { en: 'Book 30s Callback', de: 'Termin buchen' },
        prompt: {
          en: "I'd like to reserve a stylist slot via quick callback.",
          de: 'Ich möchte einen Termin buchen.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: 'Lock In Your Stylist Slot (30s)',
      de: 'Stylist-Termin reservieren',
    },
    callbackSubtitle: {
      en: 'Pick your city (Austin/London) & treatment in the note — front desk confirms within 15 mins.',
      de: 'Stadt & Wunschbehandlung angeben.',
    },
    callbackPlaceholder: {
      en: 'e.g. London Marylebone — Balayage + Gloss tomorrow afternoon',
      de: 'z.B. Balayage morgen Nachmittag',
    },
    sampleMorningDigest: [
      {
        id: 'sal-seed-1',
        presetId: 'salon',
        name: 'Chloe Bennett',
        phone: '+44 7700 900118',
        inquiry: 'London Marylebone: Signature Balayage + Gloss with Senior Colorist (Fri afternoon).',
        preferredLang: 'en',
        timestamp: '08:05 AM',
        isoTime: '2026-12-12T08:05:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Est. Ticket: £180 · New Client',
      },
      {
        id: 'sal-seed-2',
        presetId: 'salon',
        name: 'Maya Alvarez',
        phone: '+1 (512) 555-0194',
        inquiry: 'Austin South Congress: Bridal hair trial inquiry for group of 4.',
        preferredLang: 'en',
        timestamp: '06:40 AM',
        isoTime: '2026-12-12T06:40:00Z',
        priority: 'inquiry',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'High-Value Group Booking ($660+)',
      },
    ],
  },

  chauffeur: {
    id: 'chauffeur',
    shortLabel: 'Chauffeur',
    categoryLabel: {
      en: 'Dubai & London Outreach Demo',
      de: 'Dubai & London Chauffeur Demo',
    },
    businessName: 'Apex Executive Chauffeur',
    assistantName: 'Apex Dispatch & Quote AI',
    tagline: {
      en: 'Dubai (DXB / DIFC) & London (LHR / Mayfair) · Instant Vehicle Quotes, Live Flight Tracking & VIP Dispatch',
      de: 'Dubai & London VIP-Chauffeur & Flughafentransfer',
    },
    location: 'Dubai DIFC · London Mayfair',
    category: 'luxury-mobility',
    hasBilingual: false,
    defaultLanguage: 'en',
    accentHex: '#F59E0B',
    badgeText: {
      en: 'Dubai & London · Instant Quote Helper · 60m Flight Wait',
      de: 'Dubai & London · Sofort-Preisrechner & Flugtracking',
    },
    greeting: {
      en: 'Welcome to Apex Executive Chauffeur (Dubai & London). Need an instant airport transfer quote (DXB / LHR), fleet options (S-Class, V-Class, Maybach), flight-tracking details, or immediate WhatsApp/callback dispatch?',
      de: 'Willkommen bei Apex Executive Chauffeur.',
    },
    openingHours: {
      en: '24/7 Live Flight Dispatch · Instant Chauffeur Coordination',
      de: '24/7 Live-Flugüberwachung & Chauffeur-Service',
    },
    phoneDisplay: '+971 4 555 0199 / +44 20 7946 0992',
    emailDisplay: 'dispatch@apexchauffeur-demo.example',
    bookingUrl: {
      en: '#quick-callback',
      de: '#quick-callback',
      label: {
        en: 'Dispatch Chauffeur / WhatsApp Callback',
        de: 'Chauffeur anfragen',
      },
      platform: 'WhatsApp / Instant Dispatch',
    },
    pricingOrRoutes: [
      {
        id: 'dxb-sclass',
        label: { en: 'DXB Airport → Downtown / DIFC (S-Class)', de: 'DXB → Downtown (S-Klasse)' },
        detail: {
          en: 'Mercedes-Benz S-Class · Meet & Greet + 60m wait',
          de: 'Mercedes S-Klasse inkl. 60 Min. Wartezeit',
        },
        price: 'AED 320',
        durationOrCapacity: 'Up to 3 Pax · 2 Bags',
      },
      {
        id: 'lhr-sclass',
        label: { en: 'Heathrow (LHR) → Mayfair / City (S-Class)', de: 'LHR → Mayfair (S-Klasse)' },
        detail: {
          en: 'Mercedes-Benz S-Class · Live IATA flight tracking',
          de: 'Mercedes S-Klasse inkl. Flugtracking',
        },
        price: '£145',
        durationOrCapacity: 'Up to 3 Pax · 2 Bags',
      },
      {
        id: 'vclass-vip',
        label: { en: 'Mercedes V-Class VIP MPV (DXB / LHR)', de: 'Mercedes V-Klasse VIP' },
        detail: {
          en: 'Conference seating · Family & executive luggage',
          de: 'Bis zu 6 Personen + 6 Koffer',
        },
        price: 'AED 390 / £175',
        durationOrCapacity: 'Up to 6 Pax · 6 Bags',
      },
      {
        id: 'maybach-hourly',
        label: { en: 'Maybach S680 / Hourly Charter', de: 'Maybach / Stundenbuchung' },
        detail: {
          en: 'First-Class roadshow & 90m complimentary airport wait',
          de: 'Roadshow & VIP-Charter',
        },
        price: 'AED 650 / £290+',
        durationOrCapacity: 'Min. 3h Hourly or Transfer',
      },
    ],
    quickChips: [
      {
        id: 'quote-route',
        label: { en: 'Instant DXB / LHR Quote', de: 'Sofort-Preisquote' },
        prompt: {
          en: 'Give me transfer quotes for DXB to Downtown Dubai and Heathrow to Mayfair across S-Class and V-Class.',
          de: 'Preise für DXB und Heathrow Transfers.',
        },
        action: 'quote',
      },
      {
        id: 'flight-track',
        label: { en: 'Flight Delay & Wait Time FAQ', de: 'Flugtracking FAQ' },
        prompt: {
          en: 'How does your flight tracking work if my flight into DXB or Heathrow is delayed?',
          de: 'Wie funktioniert die Flugüberwachung bei Verspätung?',
        },
      },
      {
        id: 'fleet-hourly',
        label: { en: 'Hourly Charter & Fleet', de: 'Flotte & Stundenbuchung' },
        prompt: {
          en: 'Do you offer hourly chauffeur charters for executive roadshows in London or Dubai?',
          de: 'Bieten Sie Stundenbuchungen für Roadshows an?',
        },
      },
      {
        id: 'chauffeur-book',
        label: { en: 'WhatsApp / Callback Dispatch', de: 'Rückruf & WhatsApp' },
        prompt: {
          en: 'I want to book an airport pickup and leave my flight & WhatsApp contact.',
          de: 'Ich möchte einen Transfer buchen.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: 'Instant Chauffeur / WhatsApp Dispatch',
      de: 'Sofortige Chauffeur-Anfrage',
    },
    callbackSubtitle: {
      en: 'Include pickup airport/route, flight number & preferred vehicle — dispatch confirms via WhatsApp/call.',
      de: 'Route, Flugnummer & Fahrzeug angeben.',
    },
    callbackPlaceholder: {
      en: 'e.g. EK001 landing DXB T3 18:40 -> DIFC, S-Class, WhatsApp confirmation',
      de: 'z.B. Flug EK001 DXB T3 -> DIFC, S-Klasse',
    },
    sampleMorningDigest: [
      {
        id: 'chauf-seed-1',
        presetId: 'chauffeur',
        name: 'Tariq Al-Mansoor',
        phone: '+971 50 555 0134',
        inquiry: 'BA107 DXB Terminal 1 arrival -> Emirates Hills. Requested Mercedes V-Class (4 pax, 5 bags).',
        preferredLang: 'en',
        timestamp: '07:10 AM',
        isoTime: '2026-12-12T07:10:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Quote Quoted: AED 390 · WhatsApp Preferred',
      },
      {
        id: 'chauf-seed-2',
        presetId: 'chauffeur',
        name: 'Victoria Sterling',
        phone: '+44 7700 900771',
        inquiry: 'Full-day Mayfair / Canary Wharf investor roadshow (8 hrs) in S-Class tomorrow.',
        preferredLang: 'en',
        timestamp: '05:45 AM',
        isoTime: '2026-12-12T05:45:00Z',
        priority: 'urgent',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Est. Charter: £760 · Priority Dispatch',
      },
    ],
  },

  shahin: {
    id: 'shahin',
    shortLabel: 'Shahin Harley St',
    categoryLabel: {
      en: 'Harley Street · Academy & Clinic',
      de: 'Harley Street · Akademie & Klinik',
      fa: 'هارلی استریت · آکادمی و کلینیک',
    },
    businessName: 'Shahin Aesthetic Academy & Clinic',
    assistantName: 'Shahin Harley Street Concierge',
    tagline: {
      en: '2 Harley Street, London · VTCT Level 7 Aesthetic Training & Doctor-Led Facial Rejuvenation',
      fa: '۲ هارلی استریت، لندن · آموزش تخصصی VTCT Level 7 و درمان‌های زیبایی پزشک‌محور',
    },
    location: '2 Harley Street, 4th Floor, London W1G 9PA, UK',
    category: 'aesthetics',
    hasBilingual: true,
    secondaryLanguage: 'fa',
    defaultLanguage: 'en',
    themeMode: 'harley-ivory',
    accentHex: '#B5904B',
    badgeText: {
      en: '2 Harley Street · VTCT Level 7 Academy & Clinic',
      fa: '۲ هارلی استریت · آکادمی VTCT Level 7 و کلینیک',
    },
    greeting: {
      en: 'Welcome to Shahin Aesthetic Academy & Clinic at 2 Harley Street, London. Are you enquiring about our VTCT Level 7 / CPD medical aesthetic training for practitioners, or booking a £50 clinic treatment consultation?',
      fa: 'به آکادمی و کلینیک زیبایی شاهین در ۲ هارلی استریت لندن خوش آمدید. آیا درباره دوره‌های آموزشی VTCT Level 7 و CPD برای پزشکان/پرستاران سؤال دارید یا قصد رزرو مشاوره ۵۰ پوندی کلینیک را دارید؟',
    },
    openingHours: {
      en: 'Monday – Saturday, 09:00 – 18:00 · 2 Harley Street, 4th Floor, London W1G 9PA',
      fa: 'دوشنبه تا شنبه، ۹:۰۰ تا ۱۸:۰۰ · ۲ هارلی استریت، طبقه چهارم، لندن W1G 9PA',
    },
    phoneDisplay: '020 7167 3437',
    emailDisplay: 'info@shahin.org.uk',
    whatsappUrl: 'https://wa.me/message/2WYGSSZ2JV3VN1',
    bookingUrl: {
      en: 'https://wa.me/message/2WYGSSZ2JV3VN1',
      fa: 'https://wa.me/message/2WYGSSZ2JV3VN1',
      label: {
        en: 'WhatsApp Harley Street Desk',
        fa: 'واتساپ پذیرش هارلی استریت',
      },
      platform: 'WhatsApp Concierge',
    },
    insuranceSummary: {
      en: 'Academy: VTCT Level 7 Diploma & CPD-accredited hands-on Botox/Filler training for Doctors, Dentists, Nurses, Midwives & Pharmacists.',
      fa: 'آکادمی: دیپلم VTCT Level 7 و دوره‌های عملی بوتاکس و فیلر با اعتبار CPD ویژه پزشکان، دندانپزشکان، پرستاران، ماماها و داروسازان.',
    },
    accessibilityNote: {
      en: 'Clinic: 30-Min Consultation (£50, deductible toward treatment) · Anti-wrinkle, Dermal Fillers, Profhilo & Polynucleotides, Biostimulators, PRP, Threads & Fat Dissolving.',
      fa: 'کلینیک: مشاوره ۳۰ دقیقه‌ای (۵۰ پوند، قابل کسر از هزینه درمان) · تزریق ضدچروک، فیلر، پروفایلو و پلی‌نوکلئوتید، بایواستیمولاتور، PRP، لیفت نخ و چربی‌سوز.',
    },
    pricingOrRoutes: [
      {
        id: 'vtct-level-7',
        label: {
          en: 'VTCT Level 7 Diploma Pathway',
          fa: 'مسیر دیپلم VTCT Level 7',
        },
        detail: {
          en: 'Doctors, Dentists, Nurses, Midwives & Pharmacists · Eligibility Review + Free Consultation',
          fa: 'ویژه پزشکان، دندانپزشکان، پرستاران، ماماها و داروسازان · بررسی واجد شرایط بودن',
        },
        price: 'Free Review',
        durationOrCapacity: 'Academy Pathway · Prospectus',
      },
      {
        id: 'cpd-hands-on',
        label: {
          en: 'Doctor-Led CPD Botox & Dermal Filler Courses',
          fa: 'دوره‌های عملی بوتاکس و فیلر (CPD)',
        },
        detail: {
          en: 'Small-group Harley Street hands-on clinical training with live models',
          fa: 'آموزش عملی با مدل زنده زیر نظر پزشک در هارلی استریت',
        },
        price: 'CPD Accredited',
        durationOrCapacity: 'Hands-On Training',
      },
      {
        id: 'clinic-consult',
        label: {
          en: '30-Min Harley Street Clinic Consultation',
          fa: 'مشاوره ۳۰ دقیقه‌ای کلینیک هارلی استریت',
        },
        detail: {
          en: '£50 deposit — 100% deductible toward your chosen treatment',
          fa: 'ودیعه ۵۰ پوندی — قابل کسر کامل از هزینه درمان',
        },
        price: '£50 Deductible',
        durationOrCapacity: '30 Mins · Deposit',
      },
      {
        id: 'skin-boosters',
        label: {
          en: 'Profhilo, Polynucleotides, Biostimulators & PRP',
          fa: 'پروفایلو، پلی‌نوکلئوتید، بایواستیمولاتور و PRP',
        },
        detail: {
          en: 'Plus Anti-wrinkle, Dermal Fillers, Threads & Fat Dissolving',
          fa: 'همراه با تزریق ضدچروک، فیلر، نخ و مزوتراپی چربی‌سوز',
        },
        price: 'Bespoke Plan',
        durationOrCapacity: 'Clinic Treatments',
      },
    ],
    quickChips: [
      {
        id: 'shahin-vtct',
        label: {
          en: 'VTCT Level 7 & Eligibility',
          fa: 'دیپلم VTCT Level 7 و شرایط',
        },
        prompt: {
          en: 'Tell me about the VTCT Level 7 Diploma pathway, eligibility for medical professionals, and free course consultation.',
          fa: 'درباره دوره VTCT Level 7، شرایط ثبت‌نام کادر درمان و مشاوره رایگان توضیح دهید.',
        },
      },
      {
        id: 'shahin-cpd',
        label: {
          en: 'CPD Botox & Filler Courses',
          fa: 'دوره‌های عملی بوتاکس و فیلر',
        },
        prompt: {
          en: 'What doctor-led CPD-accredited Botox and Dermal Filler hands-on courses do you offer?',
          fa: 'چه دوره‌های عملی بوتاکس و فیلر با اعتبار CPD برگزار می‌کنید؟',
        },
      },
      {
        id: 'shahin-clinic',
        label: {
          en: 'Clinic Treatments & £50 Consult',
          fa: 'درمان‌های کلینیک و مشاوره ۵۰ پوندی',
        },
        prompt: {
          en: 'Tell me about your clinic treatments (Profhilo, Polynucleotides, Biostimulators, PRP, Threads) and the £50 deductible consultation.',
          fa: 'درباره درمان‌های کلینیک (پروفایلو، پلی‌نوکلئوتید، PRP، نخ) و مشاوره ۵۰ پوندی توضیح دهید.',
        },
      },
      {
        id: 'shahin-cb',
        label: {
          en: '30s Booking / Prospectus Callback',
          fa: 'رزرو سریع / دریافت کاتالوگ',
        },
        prompt: {
          en: 'I would like to arrange a 30-second callback for an Academy prospectus or Harley Street clinic consultation.',
          fa: 'می‌خواهم درخواست تماس ۳۰ ثانیه‌ای برای کاتالوگ آکادمی یا نوبت کلینیک ثبت کنم.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: '30-Second Harley Street Callback / Deposit Request',
      fa: 'درخواست تماس ۳۰ ثانیه‌ای هارلی استریت',
    },
    callbackSubtitle: {
      en: 'Specify Academy (Level 7 / CPD Prospectus) or Clinic (£50 Consultation / Treatment) — our team responds promptly.',
      fa: 'لطفاً مشخص کنید برای آکادمی (Level 7 / CPD) یا کلینیک (مشاوره ۵۰ پوندی) پیام می‌گذارید.',
    },
    callbackPlaceholder: {
      en: 'e.g. GMC Doctor — VTCT Level 7 Eligibility Review OR Clinic: Profhilo + £50 Consult',
      fa: 'مثلاً: پزشک هستم — بررسی شرایط VTCT Level 7 یا رزرو مشاوره ۵۰ پوندی کلینیک',
    },
    guardrailsNote: {
      en: 'Medical Governance: Information & booking concierge only — clinical suitability and treatment plans are assessed in person by our Harley Street practitioners.',
      fa: 'حاکمیت پزشکی: این دستیار فقط برای اطلاعات و رزرو نوبت است — ارزیابی پزشکی و برنامه درمان حضوری توسط پزشکان کلینیک انجام می‌شود.',
    },
    sampleMorningDigest: [
      {
        id: 'sha-seed-1',
        presetId: 'shahin',
        name: 'Dr. Parisa Rahimi (GDC Dentist)',
        phone: '+44 7700 900314',
        inquiry: 'Requesting VTCT Level 7 Diploma eligibility review & next London hands-on cohort dates.',
        preferredLang: 'fa',
        timestamp: '07:50 AM',
        isoTime: '2026-12-18T07:50:00Z',
        priority: 'booking',
        status: 'pending-callback',
        source: 'after-hours-sample',
        segment: 'academy',
        extraContext: 'Academy Delegate · Prospectus + Free Course Consult',
      },
      {
        id: 'sha-seed-2',
        presetId: 'shahin',
        name: 'Claire Kensington',
        phone: '+44 7700 900628',
        inquiry: 'Booking 30-Min Clinic Consultation (£50 deductible) for Profhilo & Polynucleotides under-eye plan.',
        preferredLang: 'en',
        timestamp: '07:22 AM',
        isoTime: '2026-12-18T07:22:00Z',
        priority: 'booking',
        status: 'new',
        source: 'after-hours-sample',
        segment: 'clinic',
        extraContext: 'Harley Street Clinic Patient · £50 Deposit Ready',
      },
      {
        id: 'sha-seed-3',
        presetId: 'shahin',
        name: 'Hannah Okafor (NMC Registered Nurse)',
        phone: '+44 7700 900845',
        inquiry: 'Enquiring about doctor-led CPD Botox & Dermal Filler foundation course syllabus.',
        preferredLang: 'en',
        timestamp: '06:40 AM',
        isoTime: '2026-12-18T06:40:00Z',
        priority: 'inquiry',
        status: 'pending-callback',
        source: 'after-hours-sample',
        segment: 'academy',
        extraContext: 'Academy Delegate · Nurse Prescriber Pathway',
      },
      {
        id: 'sha-seed-4',
        presetId: 'shahin',
        name: 'Nadia Farhadi',
        phone: '+44 7700 900511',
        inquiry: 'سؤال درباره لیفت با نخ و بایواستیمولاتور و رزرو وقت مشاوره روز شنبه در هارلی استریت.',
        preferredLang: 'fa',
        timestamp: '06:05 AM',
        isoTime: '2026-12-18T06:05:00Z',
        priority: 'inquiry',
        status: 'new',
        source: 'after-hours-sample',
        segment: 'clinic',
        extraContext: 'Harley Street Clinic Patient · Farsi Preferred',
      },
    ],
  },

  contractor: {
    id: 'contractor',
    shortLabel: 'US Home Services',
    categoryLabel: {
      en: 'US Home Services · HVAC, Plumbing & Roofing',
      de: 'Haustechnik & Notdienst',
    },
    businessName: 'Apex Home Services',
    assistantName: 'Apex 24/7 Dispatch AI',
    tagline: {
      en: 'Austin · Phoenix · Dallas — Licensed HVAC, Plumbing & Storm Roofing with 2-hour arrival windows & after-hours emergency triage',
      de: '24/7 Haustechnik, Klima & Sanitär Notdienst',
    },
    location: 'Austin, TX · Phoenix, AZ · Dallas, TX',
    category: 'home-services',
    hasBilingual: false,
    defaultLanguage: 'en',
    accentHex: '#F59E0B',
    badgeText: {
      en: '24/7 Emergency Dispatch · Same-Day 2h Arrival Windows',
    },
    greeting: {
      en: "Hi, I'm the 24/7 Dispatch Assistant for Apex Home Services (Austin, Phoenix & Dallas). Tell me if you need HVAC cooling/heating repair, urgent plumbing, or a storm roof inspection — I can check next arrival windows and dispatch a licensed tech.",
    },
    openingHours: {
      en: 'Standard Service: Mon–Sat 07:00–19:00 CT · 24/7 After-Hours Emergency Triage (AC Out, Burst Pipe, Active Roof Leak)',
    },
    phoneDisplay: '(512) 555-0194 (Demo Line)',
    emailDisplay: 'dispatch@apexhomeservices-demo.example',
    bookingUrl: {
      en: '#quick-callback',
      label: { en: 'Lock Arrival Window / Dispatch Callback' },
      platform: '24/7 Dispatch Desk',
    },
    pricingOrRoutes: [
      {
        id: 'hvac-diag',
        label: { en: 'HVAC AC / Heating Diagnostic & Repair' },
        detail: {
          en: 'Full system check, refrigerant pressure test & same-day repair options ($89 diagnostic waived with repair).',
        },
        price: '$89 (Waived)',
        durationOrCapacity: '2h Arrival Window',
      },
      {
        id: 'plumb-emerg',
        label: { en: 'Plumbing, Burst Pipe & Water Heater Triage' },
        detail: {
          en: 'Priority leak containment, slab/line diagnostics, and tankless or standard water heater swap.',
        },
        price: '$79 Dispatch',
        durationOrCapacity: '60–90m Emergency',
      },
      {
        id: 'roof-scan',
        label: { en: 'Storm Hail & Roof Leak Inspection' },
        detail: {
          en: '15-point shingle/flashing inspection with drone & moisture photos formatted for insurance claims.',
        },
        price: 'Free Check',
        durationOrCapacity: '45m · Claim Photos',
      },
      {
        id: 'ac-tuneup',
        label: { en: 'Seasonal AC Precision Tune-Up' },
        detail: {
          en: 'Coil wash, capacitor/amp draw test & filter swap before peak summer heat.',
        },
        price: '$69 Special',
        durationOrCapacity: '60m Service',
      },
    ],
    quickChips: [
      {
        id: 'con-hvac',
        label: { en: 'HVAC / AC Not Cooling' },
        prompt: {
          en: 'My AC stopped cooling — how fast can a technician arrive today and what is the diagnostic fee?',
        },
      },
      {
        id: 'con-plumb',
        label: { en: 'Plumbing / Burst Pipe' },
        prompt: {
          en: 'We have an urgent water leak / pipe issue — can you dispatch an emergency plumber?',
        },
      },
      {
        id: 'con-roof',
        label: { en: 'Roof Leak & Storm Check' },
        prompt: {
          en: 'I need a roof leak or storm damage inspection — do you offer free estimates and insurance photo reports?',
        },
      },
      {
        id: 'con-cb',
        label: { en: 'Lock Arrival Window (30s)' },
        prompt: {
          en: 'I want to lock in the next available arrival window via the 30-second dispatch callback.',
        },
        action: 'callback',
      },
    ],
    callbackTitle: {
      en: '30-Second Priority Dispatch Request',
    },
    callbackSubtitle: {
      en: 'Enter your ZIP/issue & mobile — our dispatcher locks your 2-hour arrival window immediately.',
    },
    callbackPlaceholder: {
      en: 'e.g. Austin 78704 — AC blowing warm air, need today afternoon arrival window',
    },
    guardrailsNote: {
      en: 'Emergency Safety First: If you smell natural gas, evacuate immediately and call 911 / your gas utility. For active burst pipes, shut off the main water valve while our dispatcher confirms arrival.',
    },
    sampleMorningDigest: [
      {
        id: 'con-seed-1',
        presetId: 'contractor',
        name: 'Marcus Miller (Austin 78704)',
        phone: '+1 (512) 555-0148',
        inquiry: 'UPSTAIRS AC BLOWING WARM AIR (96°F inside) — Requesting first morning HVAC arrival window.',
        preferredLang: 'en',
        timestamp: '06:42 AM',
        isoTime: '2026-12-22T06:42:00Z',
        priority: 'urgent',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'HVAC No-Cool Triage · $89 Diagnostic Waived w/ Repair',
      },
      {
        id: 'con-seed-2',
        presetId: 'contractor',
        name: 'Elena Ramirez (Phoenix 85016)',
        phone: '+1 (602) 555-0192',
        inquiry: 'Water heater leaking in garage — shut valve off, needs 60-90m plumber dispatch.',
        preferredLang: 'en',
        timestamp: '05:55 AM',
        isoTime: '2026-12-22T05:55:00Z',
        priority: 'urgent',
        status: 'pending-callback',
        source: 'after-hours-sample',
        extraContext: 'Plumbing Emergency · Main Valve Shut Off',
      },
      {
        id: 'con-seed-3',
        presetId: 'contractor',
        name: 'Travis Brooks (Dallas 75214)',
        phone: '+1 (214) 555-0177',
        inquiry: 'Ceiling water spot after last night hail storm — booking Free 15-Pt Roof Inspection + claim photo report.',
        preferredLang: 'en',
        timestamp: '07:18 AM',
        isoTime: '2026-12-22T07:18:00Z',
        priority: 'booking',
        status: 'new',
        source: 'after-hours-sample',
        extraContext: 'Storm Roofing · Insurance Photo Report Needed',
      },
    ],
  },
};
