import {
  CHATBOT_PRESETS,
  ChatLanguage,
  pickText,
  PresetId,
} from '../data/chatbotPresets';

export interface AssistantLink {
  label: string;
  url: string;
}

export interface ChatAssistantReply {
  text: string;
  source: 'gemini' | 'fallback';
  openCallbackForm?: boolean;
  showQualifier?: boolean;
  showSlots?: boolean;
  links?: AssistantLink[];
  suggestions?: Array<{ label: string; prompt: string }>;
}

export function detectSlotIntent(
  userMessage: string,
  replyText: string
): boolean {
  const combined = `${userMessage} ${replyText}`.toLowerCase();
  // Never hijack medical emergencies with slot booking cards
  if (
    includesAny(combined, [
      'zahnaerztekammer',
      'ndz.at',
      'emergency',
      'notfall',
      'notdienst',
      'severe pain',
      'swelling',
    ])
  ) {
    return false;
  }

  return includesAny(combined, [
    'available',
    'availability',
    'next slot',
    'open slot',
    'live slot',
    'which time',
    'what time',
    'tomorrow',
    'this week',
    'termin',
    'nächste',
    'freie',
    'wann',
    'morgen',
    'heute',
    'uhrzeit',
    'وقت خالی',
    'نوبت',
    'زمان',
    'فردا',
    'امروز',
    'کی',
  ]);
}

export function detectQualifierIntent(
  presetId: PresetId,
  userMessage: string,
  replyText: string
): boolean {
  const combined = `${userMessage} ${replyText}`.toLowerCase();
  if (presetId === 'shahin') {
    return includesAny(combined, [
      'vtct',
      'level 7',
      'eligib',
      'cpd',
      'doctor',
      'dentist',
      'nurse',
      'midwi',
      'pharmac',
      'clinic',
      'consult',
      '£50',
      'profhilo',
      'polynucleot',
      'biostim',
      'prp',
      'دیپلم',
      'دوره',
      'پزشک',
      'کلینیک',
      'مشاوره',
    ]);
  }
  if (presetId === 'bitriol' || presetId === 'jovanovic' || presetId === 'fieltsch') {
    return includesAny(combined, [
      'kasse',
      'ögk',
      'oegk',
      'svs',
      'kfa',
      'bvaeb',
      'insur',
      'privat',
      'wahlarzt',
      'reimburse',
      'kosten',
      'e-card',
      'ecard',
    ]);
  }
  if (presetId === 'chauffeur') {
    return includesAny(combined, [
      'quote',
      'price',
      'rate',
      'dxb',
      'lhr',
      's-class',
      'v-class',
      'maybach',
      'hourly',
      'transfer',
    ]);
  }
  if (presetId === 'salon') {
    return includesAny(combined, [
      'price',
      'cost',
      'balayage',
      'cut',
      'keratin',
      'bridal',
      'slot',
      'stylist',
    ]);
  }
  if (presetId === 'portfolio') {
    return includesAny(combined, [
      'service',
      'hire',
      'project',
      'scope',
      'rate',
      'quote',
      'chatbot',
      'saas',
    ]);
  }
  if (presetId === 'contractor') {
    return includesAny(combined, [
      'hvac',
      'ac',
      'cool',
      'heat',
      'furnace',
      'plumb',
      'pipe',
      'leak',
      'water heater',
      'drain',
      'roof',
      'hail',
      'storm',
      'shingle',
      'inspect',
      'diagnostic',
      'emergenc',
      'repair',
    ]);
  }
  return false;
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function getDentalReply(
  presetId: 'bitriol' | 'jovanovic' | 'fieltsch',
  query: string,
  lang: ChatLanguage
): ChatAssistantReply {
  const preset = CHATBOT_PRESETS[presetId];
  const isDe = lang === 'de';
  const emergencyLink = preset.emergencyUrl
    ? [{ label: pickText(preset.emergencyUrl.label, lang), url: preset.emergencyUrl.url }]
    : [];
  const bookingLink =
    preset.bookingUrl && preset.bookingUrl.en !== '#quick-callback'
      ? [
          {
            label: pickText(preset.bookingUrl.label, lang),
            url: (isDe ? preset.bookingUrl.de : preset.bookingUrl.en) || preset.bookingUrl.en,
          },
        ]
      : [];

  // 1. Strict medical guardrail: symptoms, pain, diagnosis, medication/prescriptions
  if (
    includesAny(query, [
      'pain',
      'ache',
      'toothache',
      'swollen',
      'swelling',
      'bleed',
      'antibiotic',
      'painkiller',
      'ibuprofen',
      'prescribe',
      'medication',
      'medicine',
      'diagnos',
      'cavity',
      'infection',
      'abscess',
      'broken',
      'schmerz',
      'zahnschmerz',
      'geschwoll',
      'blut',
      'antibiotik',
      'schmerzmittel',
      'rezept',
      'diagnos',
      'karies',
      'entzünd',
      'notfall',
      'emergency',
      'akut',
      'urgent',
      'ndz',
      'notdienst',
      'zahnaerztekammer',
    ])
  ) {
    if (presetId === 'fieltsch') {
      return {
        text: isDe
          ? 'Wichtiger medizinischer Hinweis: Als digitaler Praxisassistent stelle ich keine Diagnosen und empfehle oder verschreibe keine Medikamente. Bei akuten Schmerzen außerhalb unserer Ordinationszeiten (Mo–Do 08:00–11:00 & 13:00–15:00) wenden Sie sich bitte direkt an das Notdienstzentrum Salzburg (ndz.at) oder fordern Sie einen dringenden Rückruf über das Formular unten an.'
          : 'Clinical guardrail: As a digital reception assistant, I cannot diagnose dental symptoms or recommend/prescribe medication. For acute dental pain outside clinic hours (Mon–Thu 08:00–11:00 & 13:00–15:00), please contact the Salzburg Dental Emergency Service (ndz.at) directly, or submit an urgent callback below for our reception team.',
        source: 'fallback',
        openCallbackForm: true,
        links: emergencyLink,
      };
    }

    const phoneWindowNote =
      presetId === 'bitriol'
        ? isDe
          ? 'Unser Telefonfenster ist täglich von 08:00–14:00 Uhr unter +43 1 263 64 64 besetzt.'
          : 'Our reception phone window is 08:00–14:00 at +43 1 263 64 64.'
        : isDe
          ? 'Sie erreichen uns telefonisch unter +43 664 162 3111.'
          : 'You can reach our studio desk at +43 664 162 3111.';

    return {
      text: isDe
        ? `Wichtiger Hinweis: Ich kann keine medizinischen Diagnosen stellen oder Medikamente verschreiben. Bei akuten Zahnschmerzen oder Notfällen außerhalb der Ordinationszeiten wenden Sie sich bitte direkt an den Wiener Zahnärztlichen Notdienst (wr.zahnaerztekammer.at). ${phoneWindowNote} Gerne können Sie auch unten direkt einen dringenden Rückruf hinterlassen.`
        : `Clinical guardrail: I cannot diagnose dental symptoms or prescribe/recommend medication. For acute toothache or emergencies outside practice hours, please use the Vienna Dental Chamber Emergency Service (wr.zahnaerztekammer.at). ${phoneWindowNote} You can also leave an urgent 30-second callback request below.`,
      source: 'fallback',
      openCallbackForm: true,
      links: emergencyLink,
    };
  }

  // 2. Callback / Booking / Softdent / Calendly
  if (
    includesAny(query, [
      'book',
      'appointment',
      'termin',
      'buchen',
      'softdent',
      'calendly',
      'callback',
      'rückruf',
      'call me',
      'schedule',
      'slot',
      'lang=en',
    ])
  ) {
    if (presetId === 'fieltsch') {
      return {
        text: isDe
          ? `Sie können Ihren Termin in Salzburg (Linzer Gasse 27) bequem über unsere Online-Buchung / Calendly anfragen oder direkt unten einen 30-Sekunden-Rückruf hinterlassen. Tipp für den Erstbesuch: Bitte E-Card und den ausgefüllten Anamnesebogen bereithalten.`
          : `You can schedule your appointment in Salzburg (Linzer Gasse 27) via our Calendly / online booking flow or submit the 30-second callback form below so our desk confirms your slot and pre-visit Anamnesebogen.`,
        source: 'fallback',
        openCallbackForm: true,
        links: bookingLink,
      };
    }

    const softdentUrl = isDe ? preset.bookingUrl?.de : preset.bookingUrl?.en;
    return {
      text: isDe
        ? `Termine bei ${preset.businessName} können Sie direkt online über Softdent buchen (${softdentUrl}) oder Sie hinterlassen unten in 30 Sekunden Ihren Rückrufwunsch für unser Empfangsteam.`
        : `You can book directly online with ${preset.businessName} via our English Softdent portal (?lang=en: ${softdentUrl}) — or complete the 30-second callback card below and our reception will call you back.`,
      source: 'fallback',
      openCallbackForm: true,
      links: bookingLink,
    };
  }

  // 3. Dr. Fieltsch Pre-visit / 3Shape / 3D X-ray / Anamnesebogen (check before generic E-Card insurance)
  if (
    presetId === 'fieltsch' &&
    includesAny(query, [
      '3shape',
      'scan',
      '3d',
      'x-ray',
      'xray',
      'röntgen',
      'anamnesebogen',
      'form',
      'formular',
      'first',
      'erstbesuch',
      'bring',
      'mitbringen',
      'prep',
      'vorbereit',
    ])
  ) {
    return {
      text: isDe
        ? 'Für Ihren Besuch bei Dr. Fieltsch (Linzer Gasse 27, Salzburg): 1) **E-Card** & Lichtbildausweis mitbringen, 2) **Anamnesebogen** (medizinischer Fragebogen) vorab unter zahnmedizinsalzburg.at herunterladen & ausfüllen, 3) Dank unserem digitalen **3Shape Intraoral-Scanner** entfallen unangenehme Abdrucklöffel, und für präzise Diagnostik steht modernes **3D-Röntgen** bereit.'
        : 'Pre-Visit Prep for Dr. Fieltsch (Linzer Gasse 27, Salzburg): 1) Bring your valid **E-Card** & photo ID, 2) Download & complete your **Anamnesebogen** (medical history form) ahead of arrival via zahnmedizinsalzburg.at, 3) Enjoy impression-free **3Shape 3D optical scanning** (no messy putty molds) plus precision **3D X-ray** diagnostics on site.',
      source: 'fallback',
      links: [
        { label: 'zahnmedizinsalzburg.at', url: 'https://zahnmedizinsalzburg.at' },
        ...bookingLink,
      ],
    };
  }

  // 4. Insurance / Kassen / Wahlarzt
  if (
    includesAny(query, [
      'insur',
      'kasse',
      'alle kassen',
      'ögk',
      'oegk',
      'svs',
      'kfa',
      'bvaeb',
      'privat',
      'wahlarzt',
      'cost',
      'kosten',
      'reimburse',
      'e-card',
      'ecard',
    ])
  ) {
    if (presetId === 'bitriol') {
      return {
        text: isDe
          ? 'In der Ordination Dr. Barbara Bitriol (1220 Wien) behandeln wir **Alle Kassen** (ÖGK, SVS, BVAEB, KFA) sowie **Privatpatienten**. Bitte bringen Sie Ihre gültige E-Card zum Termin mit.'
          : 'Dr. Barbara Bitriol Dental Practice (1220 Vienna) accepts **Alle Kassen** (all Austrian statutory insurances: ÖGK, SVS, BVAEB, KFA) as well as **Private** patients. Just bring your E-Card to your visit.',
        source: 'fallback',
        links: bookingLink,
      };
    }
    if (presetId === 'jovanovic') {
      return {
        text: isDe
          ? 'Bei Dr. Miona Jovanovic (1020 Wien) sind **SVS & KFA** direkt als Kassenarzt abrechenbar. Für **ÖGK & BVAEB** sowie Privatpatienten arbeiten wir als **Wahlarztpraxis** — Sie erhalten eine detaillierte Honorarnote zur Rückerstattung bei Ihrer Krankenkasse.'
          : 'At Dr. Miona Jovanovic Dental Studio (1020 Vienna), **SVS & KFA** are covered directly under contract (Kassenarzt). For **ÖGK & BVAEB** and private patients, we operate as a **Wahlarzt** studio — you receive an itemized invoice for statutory tariff reimbursement.',
        source: 'fallback',
        links: bookingLink,
      };
    }
    return {
      text: isDe
        ? 'Die Ordination Dr. Matthias Fieltsch (Salzburg) rechnet mit allen gängigen österreichischen Kassen (ÖGK, BVAEB, SVS, KFA) sowie privat ab. Bitte bringen Sie zum Termin unbedingt Ihre gültige **E-Card** und den **Anamnesebogen** mit.'
        : 'Dr. Matthias Fieltsch Dental Practice (Salzburg) works with major Austrian health funds (ÖGK, BVAEB, SVS, KFA) and private patients. Please remember to bring your valid **E-Card** and completed **Anamnesebogen**.',
      source: 'fallback',
      links: bookingLink,
    };
  }

  // 5. Anxiety-free / Elevator / Wheelchair / UNO-City / Longevity / Services
  if (
    includesAny(query, [
      'anxi',
      'fear',
      'angst',
      'gentle',
      'einfühlsam',
      'elevat',
      'aufzug',
      'wheelchair',
      'rollstuhl',
      'barrierefrei',
      'access',
      'uno',
      'u1',
      'longev',
      'prevent',
      'prävent',
      'veneer',
      'aligner',
      'hygien',
      'clean',
      'mundhygiene',
      'child',
      'kinder',
    ])
  ) {
    if (presetId === 'bitriol') {
      return {
        text: isDe
          ? 'Unsere Praxis (Wagramer Straße 25/1/B-2, 1220 Wien, nahe UNO-City & U1 Alte Donau) ist auf **einfühlsame, angstfreie Behandlung** für Kinder, Familien und internationale Patienten spezialisiert. Der Zugang im 1. Stock ist **komplett barrierefrei mit Aufzug und rollstuhlgerecht**.'
          : 'Our 1220 Vienna practice (Wagramer Straße 25/1/B-2, right near UNO-City & U1 Alte Donau) specializes in **gentle, anxiety-free dental care** for nervous patients, children, and international diplomats. The 1st-floor clinic offers full **elevator & wheelchair-accessible** entry.',
        source: 'fallback',
        links: bookingLink,
      };
    }
    if (presetId === 'jovanovic') {
      return {
        text: isDe
          ? 'Dr. Miona Jovanovic (1020 Wien) verbindet **präventive & Longevity-Zahnmedizin** mit einer ruhigen, angstfreien Studio-Atmosphäre (u.a. moderne Entspannungshilfen). Schwerpunkte: professionelle Mundhygiene, Zahnerhalt, Veneers, Aligner, Bleaching und Implantologie — auf Deutsch, Englisch und Serbisch.'
          : 'Dr. Miona Jovanovic (1020 Vienna) focuses on **preventive & longevity dentistry** in a calm, anxiety-free environment (including relaxing digital comfort tools). Services span prophylaxis/hygiene, tooth preservation, veneers, clear aligners, whitening, and implants — delivered in English, German & Serbian.',
        source: 'fallback',
        links: bookingLink,
      };
    }
    return {
      text: isDe
        ? 'Bei Dr. Fieltsch (Salzburg) sorgt digitale Präzision mit **3Shape Intraoral-Scanner** (abdruckfrei!) und **3D-Röntgen** für besonders angenehme, schonende Behandlungen ohne würgereizauslösende Abdrücke.'
        : 'At Dr. Fieltsch (Salzburg), impression-free **3Shape digital scanning** and **3D X-ray imaging** eliminate traditional messy molds for a calm, high-precision appointment.',
      source: 'fallback',
      links: bookingLink,
    };
  }

  // 6. Hours / Address / Contact
  if (
    includesAny(query, [
      'hour',
      'open',
      'time',
      'phone',
      'address',
      'where',
      'locat',
      'öffnungszeit',
      'telefon',
      'adresse',
      'wo ',
      'wann',
      'kontakt',
      'email',
    ])
  ) {
    return {
      text: isDe
        ? `**${preset.businessName}**\nAdresse: ${preset.location}\nZeiten: ${preset.openingHours.de}\nTelefon: ${preset.phoneDisplay}${preset.emailDisplay ? ` · E-Mail: ${preset.emailDisplay}` : ''}`
        : `**${preset.businessName}**\nAddress: ${preset.location}\nHours: ${preset.openingHours.en}\nPhone: ${preset.phoneDisplay}${preset.emailDisplay ? ` · Email: ${preset.emailDisplay}` : ''}`,
      source: 'fallback',
      links: [...bookingLink, ...emergencyLink],
    };
  }

  // 7. Default dental greeting/overview
  return {
    text: isDe
      ? `Gerne helfe ich Ihnen rund um **${preset.businessName}** (${preset.location}):\n• Kassen & Versicherung: ${preset.insuranceSummary?.de}\n• Zeiten: ${preset.openingHours.de}\n• Online-Buchung oder 30-Sekunden-Rückruf direkt hier im Chat möglich.\n(Hinweis: Keine medizinischen Diagnosen oder Rezepte.)`
      : `I'd be glad to help with **${preset.businessName}** (${preset.location}):\n• Insurance: ${preset.insuranceSummary?.en}\n• Hours: ${preset.openingHours.en}\n• You can use our online booking link or request a 30-second reception callback right here.\n(Clinical boundary: I do not diagnose symptoms or prescribe medication.)`,
    source: 'fallback',
    links: bookingLink,
  };
}

function getShahinReply(query: string, lang: ChatLanguage): ChatAssistantReply {
  const isFa = lang === 'fa';
  const preset = CHATBOT_PRESETS.shahin;
  const waLink: AssistantLink[] = preset.whatsappUrl
    ? [{ label: isFa ? 'واتساپ پذیرش هارلی استریت' : 'WhatsApp Harley Street Desk', url: preset.whatsappUrl }]
    : [];

  // 1. Academy / VTCT Level 7 / CPD Courses / Eligibility
  if (
    includesAny(query, [
      'vtct',
      'level 7',
      'diploma',
      'eligib',
      'cpd',
      'course',
      'train',
      'academy',
      'doctor',
      'dentist',
      'nurse',
      'midwi',
      'pharmac',
      'prospectus',
      'آکادمی',
      'دوره',
      'دیپلم',
      'پزشک',
      'دندانپزشک',
      'پرستار',
      'ماما',
      'داروساز',
      'کاتالوگ',
      'واجد',
    ])
  ) {
    return {
      text: isFa
        ? '**آکادمی زیبایی شاهین (۲ هارلی استریت):**\n• **دیپلم VTCT Level 7** و بررسی رایگان واجد شرایط بودن ویژه پزشکان، دندانپزشکان، پرستاران، ماماها و داروسازان.\n• **دوره‌های عملی بوتاکس و فیلر با اعتبار CPD** زیر نظر پزشک روی مدل زنده.\n• برای دریافت **کاتالوگ و مشاوره رایگان دوره**، فرم تماس ۳۰ ثانیه‌ای زیر را پر کنید یا مستقیم در واتساپ پیام دهید.'
        : '**Shahin Aesthetic Academy (2 Harley Street, London):**\n• **VTCT Level 7 Diploma** pathway + complimentary Level 7 Eligibility Review for Doctors, Dentists, Nurses, Midwives & Pharmacists.\n• **Doctor-led CPD-accredited hands-on Botox & Dermal Filler courses** with live clinical models.\n• Request your **Free Course Consultation & Prospectus** via the 30-second callback card below or WhatsApp.',
      source: 'fallback',
      openCallbackForm: includesAny(query, ['callback', 'book', 'request ', 'کاتالوگ', 'رزرو', 'تماس']),
      links: waLink,
    };
  }

  // 2. Clinic Treatments / £50 Consultation / Deposit
  if (
    includesAny(query, [
      'clinic',
      'treat',
      'anti-wrinkle',
      'wrinkle',
      'filler',
      'profhilo',
      'polynucleot',
      'biostim',
      'prp',
      'thread',
      'fat',
      '£50',
      '50',
      'consult',
      'deposit',
      'کلینیک',
      'درمان',
      'بوتاکس',
      'فیلر',
      'پروفایلو',
      'پلی',
      'بایواستیمولاتور',
      'نخ',
      'مشاوره',
      'پوند',
      'نوبت',
    ])
  ) {
    return {
      text: isFa
        ? '**کلینیک زیبایی شاهین (۲ هارلی استریت، طبقه ۴):**\n• خدمات: تزریق ضدچروک، فیلر، اسکین‌بوسترها (**پروفایلو و پلی‌نوکلئوتید**)، **بایواستیمولاتورها**، **PRP**، **لیفت نخ** و **چربی‌سوز**.\n• **مشاوره ۳۰ دقیقه‌ای کلینیک: ۵۰ پوند** (۱۰۰٪ قابل کسر از هزینه درمان).\n• برای تأیید وقت و ودیعه ۵۰ پوندی، فرم زیر را پر کنید یا در واتساپ پیام دهید.'
        : '**Shahin Harley Street Clinic Treatments:**\n• Anti-wrinkle injections, Dermal fillers, Skin boosters (**Profhilo & Polynucleotides**), **Biostimulators**, **PRP therapy**, **Threads** & **Fat dissolving**.\n• **30-Minute Clinic Consultation: £50** (100% deductible toward your treatment).\n• Confirm your appointment & deposit callback right below without leaving the chat.',
      source: 'fallback',
      openCallbackForm: includesAny(query, ['callback', 'book', 'deposit', 'رزرو', 'تماس']),
      links: waLink,
    };
  }

  // 3. Hours / Address / Contact / Booking
  if (
    includesAny(query, [
      'hour',
      'open',
      'time',
      'where',
      'address',
      'harley',
      'phone',
      'email',
      'whatsapp',
      'book',
      'callback',
      'ساعت',
      'آدرس',
      'تلفن',
      'واتساپ',
      'رزرو',
      'تماس',
    ])
  ) {
    return {
      text: isFa
        ? '**آکادمی و کلینیک زیبایی شاهین**\n• آدرس: ۲ هارلی استریت، طبقه چهارم، لندن W1G 9PA\n• ساعات کاری: دوشنبه تا شنبه، ۹:۰۰ تا ۱۸:۰۰\n• تلفن: 020 7167 3437 · ایمیل: info@shahin.org.uk\nمی‌توانید همین‌جا درخواست تماس ۳۰ ثانیه‌ای ثبت کنید.'
        : '**Shahin Aesthetic Academy & Clinic**\n• Address: 2 Harley Street, 4th Floor, London W1G 9PA, UK\n• Hours: Monday–Saturday, 09:00–18:00\n• Phone: 020 7167 3437 · Email: info@shahin.org.uk\nSubmit the 30-second callback card below or message us on WhatsApp.',
      source: 'fallback',
      openCallbackForm: true,
      links: waLink,
    };
  }

  return {
    text: CHATBOT_PRESETS.shahin.greeting[lang] || CHATBOT_PRESETS.shahin.greeting.en,
    source: 'fallback',
    links: waLink,
  };
}

function getPortfolioReply(query: string): ChatAssistantReply {
  if (
    includesAny(query, [
      'hire',
      'contact',
      'callback',
      'project',
      'quote',
      'price',
      'rate',
      'availab',
      'book',
      'call',
      'email',
      'reach',
      'work together',
    ])
  ) {
    return {
      text: "Lokesh is available for international remote contracts & AI conversion builds (US, UK, EU & UAE). You can email **lokeshbhardwajlj@gmail.com** directly or submit the 30-second Project Inquiry Callback form right below — no phone clutter, fast direct response.",
      source: 'fallback',
      openCallbackForm: true,
      links: [
        {
          label: 'Email lokeshbhardwajlj@gmail.com',
          url: 'mailto:lokeshbhardwajlj@gmail.com?subject=Project%20Inquiry%20%E2%80%94%20Lokesh%20Bhardwaj',
        },
        {
          label: 'LinkedIn Profile',
          url: 'https://www.linkedin.com/in/bhardwaj-lokesh-5a412011b',
        },
      ],
    };
  }

  if (
    includesAny(query, [
      'harlem',
      'wizard',
      'envesthub',
      'envest',
      'sellcord',
      'metrics',
      'project',
      'case',
      'portfolio',
      'vue',
      'fullcalendar',
      'stripe',
      'sso',
      'apexcharts',
      'schema',
    ])
  ) {
    return {
      text: "Lokesh's 3 flagship production systems:\n1) **Harlem Wizards** (Oct 2025–Present, Vue 2/Vuetify 2/Vuex/FullCalendar/Axios): Enterprise event & Assembly Scheduling Flow with slot capacity & deterministic overbooking protection.\n2) **EnvestHub** (2024–2025, React.js/Node.js): Dynamic JSON schema-driven fund SaaS with DB-backed documents & an integrated AI chatbot for Q&A, uploads & live record updates.\n3) **Metrics by Sellcord** (2023–2024, React/Node): Walmart seller analytics with Google SSO, Stripe subscriptions & ApexCharts.",
      source: 'fallback',
    };
  }

  if (
    includesAny(query, [
      'exp',
      'year',
      '4+',
      'kanhasoft',
      'tech initiator',
      '30%',
      'speed',
      'fast',
      'vitals',
      'perf',
      'stack',
      'react',
      'next',
      'typescript',
      'edu',
      'mca',
      'bca',
    ])
  ) {
    return {
      text: "Lokesh has **4+ years** of production experience (May 2022–Present): currently **Senior Frontend Developer at Tech Initiator** (Oct 2025–Present) and previously **3+ years at Kanhasoft** (May 2022–Sep 2025), where he **reduced page load times by 30%** and improved Core Web Vitals. Core stack: React.js, Next.js, TypeScript, Vue.js 2, Vuex, Tailwind CSS, Node.js, REST & GraphQL, plus MCA (Silver Oak University) & BCA.",
      source: 'fallback',
    };
  }

  if (includesAny(query, ['service', 'offer', 'chatbot', 'ai', 'dental', 'demo', 'salon', 'chauffeur'])) {
    return {
      text: "Lokesh specializes in 3 high-ROI deliverables for global teams: (01) **SaaS UI & Frontend Architecture Modernization**, (02) **Booking Engines, FullCalendar Workflows & Config-Driven AI Receptionists** (like the live Dental, Salon & Chauffeur demos right in this studio!), and (03) **Core Web Vitals & 30%+ Speed Optimization**. Want to scope one for your business?",
      source: 'fallback',
      openCallbackForm: true,
    };
  }

  return {
    text: "I'm Lokesh Bhardwaj's AI assistant! Ask me about his **4+ years** building **Harlem Wizards**, **EnvestHub**, and **Metrics by Sellcord**, his **30% load-speed improvement**, React/Next.js/Vue stack — or tap **Request Project Callback** below to start a project inquiry.",
    source: 'fallback',
  };
}

function getSalonReply(query: string): ChatAssistantReply {
  if (includesAny(query, ['price', 'cost', 'menu', 'how much', 'balayage', 'cut', 'keratin', 'bridal'])) {
    return {
      text: "**Luxe Hair & Beauty Studio Pricing (Austin & London):**\n• Signature Balayage & Gloss: **$220 / £180** (2h 45m)\n• Precision Cut & Blowout: **$95 / £75** (60m)\n• Silk Keratin Smoothing: **$260 / £210** (2h 15m)\n• Editorial / Event Styling: **$165 / £135** (75m)\nWant me to hold one of today's or tomorrow's stylist slots?",
      source: 'fallback',
      openCallbackForm: true,
    };
  }
  if (includesAny(query, ['slot', 'stylist', 'avail', 'today', 'tomorrow', 'when', 'time', 'open'])) {
    return {
      text: "**Current Demo Stylist Availability (Austin & London):**\n• Senior Colorist: **Today 14:30** & **Fri 11:30**\n• Creative Director (Cut/Styling): **Tomorrow 11:00** & **Thu 10:30**\n• Studio Hours: Tue–Sat 09:00–20:00, Sun 10:00–17:00.\nDrop your details in the 30-second callback card below to lock in a slot!",
      source: 'fallback',
      openCallbackForm: true,
    };
  }
  if (includesAny(query, ['book', 'reserve', 'callback', 'call', 'appoint'])) {
    return {
      text: "Let's reserve your Luxe Hair & Beauty Studio slot! Fill in your name, mobile, and preferred city/treatment in the 30-second callback card below — it routes straight to our front desk Staff Morning Digest.",
      source: 'fallback',
      openCallbackForm: true,
    };
  }
  return {
    text: "Welcome to Luxe Hair & Beauty Studio (Austin & London)! We offer **complimentary 15-min color consultations** and flexible 24-hour rescheduling. Ask for our pricing menu, open stylist slots, or request a 30-second booking callback below.",
    source: 'fallback',
  };
}

function getChauffeurReply(query: string): ChatAssistantReply {
  if (
    includesAny(query, [
      'quote',
      'price',
      'cost',
      'rate',
      'dxb',
      'lhr',
      'heathrow',
      'dubai',
      'london',
      'mayfair',
      'difc',
      'downtown',
      's-class',
      'v-class',
      'maybach',
      'hourly',
      'transfer',
      'airport',
    ])
  ) {
    return {
      text: "**Apex Executive Instant Quote Guide:**\n• **DXB → Downtown / DIFC (S-Class):** **AED 320** (3 pax, 60m flight wait)\n• **Heathrow LHR → Mayfair / Central (S-Class):** **£145** (3 pax, Meet & Greet)\n• **Mercedes V-Class VIP MPV (6 pax, 6 bags):** **AED 390** (Dubai) / **£175** (London)\n• **Maybach S680 / Roadshow Hourly:** **AED 650 / £290+** (90m airport wait)\nReady to confirm your pickup & flight number?",
      source: 'fallback',
      openCallbackForm: true,
    };
  }
  if (includesAny(query, ['flight', 'delay', 'track', 'wait', 'luggage', 'bag', 'meet', 'greet', 'terminal'])) {
    return {
      text: "**Live Flight Tracking & Airport Protocol:**\nOur dispatch tracks your IATA flight number in real time. Every airport pickup includes **60 minutes complimentary waiting time after touchdown** (90 minutes for First Class Maybach), inside-terminal Meet & Greet with name board, and **zero surcharge for airline delays**.",
      source: 'fallback',
    };
  }
  if (includesAny(query, ['whatsapp', 'book', 'reserve', 'dispatch', 'callback', 'chauffeur', 'call'])) {
    return {
      text: "Submit your route, flight number, and WhatsApp/phone number in the 30-second dispatch card below — our 24/7 concierge assigns your chauffeur immediately and logs it in the Dispatch Morning Digest.",
      source: 'fallback',
      openCallbackForm: true,
    };
  }
  return {
    text: "Welcome to Apex Executive Chauffeur (Dubai & London). I can generate an instant route/vehicle quote (S-Class, V-Class, Maybach), explain our 60-min live flight-tracking wait policy, or capture a WhatsApp dispatch booking below.",
    source: 'fallback',
  };
}

function getContractorReply(query: string): ChatAssistantReply {
  if (includesAny(query, ['gas', 'smell', 'spark', 'fire', 'electrical'])) {
    return {
      text: "**Immediate Safety Step:** If you smell natural gas or see sparking panels, **evacuate the property immediately and call 911 or your utility gas emergency line.** Once everyone is safe, leave your details below for licensed follow-up repair.",
      source: 'fallback',
      openCallbackForm: true,
    };
  }

  if (includesAny(query, ['burst', 'flood', 'plumb', 'pipe', 'water heater', 'leak', 'drain'])) {
    return {
      text: "**24/7 Plumbing & Water Leak Triage:**\n• For active leaks, turn off your **main water shutoff valve** right away.\n• **Dispatch Fee:** **$79** with **60–90 min emergency dispatch** across Austin, Phoenix & Dallas.\n• Pick your trade or lock an urgent arrival window right inside chat.",
      source: 'fallback',
      showQualifier: true,
    };
  }

  if (includesAny(query, ['roof', 'hail', 'storm', 'shingle', 'ceiling', 'insurance', 'claim'])) {
    return {
      text: "**Storm Damage & Roofing Inspection:**\n• **Free 15-Point Roof Inspection** including high-res moisture & hail damage photos formatted for **insurance claims**.\n• Emergency tarping available today if water is actively entering.\n• Select Roofing below or open **Live Slots** to lock a US Central arrival window.",
      source: 'fallback',
      showQualifier: true,
    };
  }

  if (includesAny(query, ['ac', 'hvac', 'cool', 'heat', 'furnace', 'air', 'warm', 'diagnostic', 'tune'])) {
    return {
      text: "**HVAC No-Cool & Heating Rescue:**\n• **Diagnostic Fee:** **$89 (100% waived if you proceed with the repair)** — same-day 2-hour arrival windows in Austin, Phoenix & Dallas.\n• Seasonal **AC Precision Tune-Up: $69 Special**.\n• Tap HVAC in the quick check below or grab an open arrival slot!",
      source: 'fallback',
      showQualifier: true,
    };
  }

  if (includesAny(query, ['book', 'callback', 'dispatch', 'window', 'lock', 'schedule', 'slot'])) {
    return {
      text: "Let's lock in your **2-hour arrival window**! Share your ZIP code, issue (HVAC/Plumbing/Roofing), and mobile number in the 30-second dispatch card below — it logs straight into the Morning Dispatch Digest.",
      source: 'fallback',
      openCallbackForm: true,
    };
  }

  return {
    text: "Welcome to **Apex Home Services** (Austin, Phoenix & Dallas). Ask about **HVAC cooling repair ($89 waived w/ repair)**, **urgent plumbing ($79 dispatch)**, **free storm roof inspections**, or tap **Live Slots** for today's US Central arrival windows.",
    source: 'fallback',
  };
}

export function getFallbackReply(
  presetId: PresetId,
  userMessage: string,
  language: ChatLanguage
): ChatAssistantReply {
  const normalized = userMessage.trim().toLowerCase();

  let reply: ChatAssistantReply;
  switch (presetId) {
    case 'bitriol':
    case 'jovanovic':
    case 'fieltsch':
      reply = getDentalReply(presetId, normalized, language);
      break;
    case 'portfolio':
      reply = getPortfolioReply(normalized);
      break;
    case 'salon':
      reply = getSalonReply(normalized);
      break;
    case 'chauffeur':
      reply = getChauffeurReply(normalized);
      break;
    case 'shahin':
      reply = getShahinReply(normalized, language);
      break;
    case 'contractor':
      reply = getContractorReply(normalized);
      break;
  }

  return {
    ...reply,
    showQualifier:
      reply.showQualifier ?? detectQualifierIntent(presetId, normalized, reply.text),
    showSlots: reply.showSlots ?? detectSlotIntent(normalized, reply.text),
  };
}
