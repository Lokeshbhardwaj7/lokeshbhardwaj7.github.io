import {
  CHATBOT_PRESETS,
  ChatLanguage,
  pickText,
  PresetId,
  PresetQuickChip,
} from '../data/chatbotPresets';

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

function buildChip(
  id: string,
  enLabel: string,
  altLabel: string,
  enPrompt: string,
  altPrompt: string,
  action?: PresetQuickChip['action'],
  altLang: 'de' | 'fa' = 'de'
): PresetQuickChip {
  return {
    id,
    label: altLang === 'fa' ? { en: enLabel, fa: altLabel } : { en: enLabel, de: altLabel },
    prompt: altLang === 'fa' ? { en: enPrompt, fa: altPrompt } : { en: enPrompt, de: altPrompt },
    action,
  };
}

export function getSmartFollowUpChips(
  presetId: PresetId,
  lastUserMessage: string,
  lastAssistantReply: string,
  language: ChatLanguage,
  askedTexts: string[]
): PresetQuickChip[] {
  const combined = `${lastUserMessage} ${lastAssistantReply}`.toLowerCase();
  const askedJoined = askedTexts.join(' ').toLowerCase();

  let candidates: PresetQuickChip[] = [];

  if (presetId === 'portfolio') {
    if (hasAny(combined, ['harlem', 'envesthub', 'sellcord', 'fullcalendar', 'stripe', 'schema'])) {
      candidates = [
        buildChip(
          'dyn-speed',
          'How he cut load time 30%',
          '30% Speed Boost',
          'How did Lokesh achieve a 30% page load speed boost at Kanhasoft?',
          'Wie erreichte Lokesh 30% schnellere Ladezeiten?'
        ),
        buildChip(
          'dyn-stack',
          'React / Next / Vue stack',
          'Tech Stack',
          'What frontend and backend technologies does Lokesh specialize in?',
          'Welche Technologien beherrscht Lokesh?'
        ),
        buildChip(
          'dyn-services',
          'Hire for AI / SaaS UI',
          'Services',
          'What services does Lokesh offer for international SaaS and service businesses?',
          'Welche Services bietet Lokesh an?'
        ),
        buildChip(
          'dyn-cb',
          'Request 30s Project Callback',
          'Rückruf anfordern',
          "I'd like to discuss a frontend or AI receptionist project with Lokesh.",
          'Ich möchte ein Projekt mit Lokesh besprechen.',
          'callback'
        ),
      ];
    } else if (hasAny(combined, ['30%', 'speed', 'kanhasoft', 'tech initiator', 'years', '4+'])) {
      candidates = [
        buildChip(
          'dyn-projects',
          'Harlem Wizards & EnvestHub',
          'Projekte ansehen',
          'Explain what Lokesh built on Harlem Wizards, EnvestHub, and Metrics by Sellcord.',
          'Was hat Lokesh bei Harlem Wizards und EnvestHub gebaut?'
        ),
        buildChip(
          'dyn-services',
          'AI Chatbot & SaaS Services',
          'Services',
          'What services does Lokesh offer for international SaaS and service businesses?',
          'Welche Services bietet Lokesh an?'
        ),
        buildChip(
          'dyn-cb',
          'Start 30s Project Brief',
          'Projektanfrage starten',
          "I'd like to discuss a frontend or AI receptionist project with Lokesh.",
          'Ich möchte ein Projekt mit Lokesh besprechen.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-projects',
          'See Case Studies',
          'Case Studies',
          'Explain what Lokesh built on Harlem Wizards, EnvestHub, and Metrics by Sellcord.',
          'Erkläre die Case Studies.'
        ),
        buildChip(
          'dyn-exp',
          '4+ Yrs & 30% Speed Impact',
          'Erfahrung & Speed',
          "Tell me about Lokesh's 4+ years experience and how he achieved a 30% page load speed boost.",
          'Erzähle über Lokeshs Erfahrung.'
        ),
        buildChip(
          'dyn-cb',
          'Request Project Callback',
          'Rückruf anfordern',
          "I'd like to discuss a frontend or AI receptionist project with Lokesh.",
          'Rückruf anfordern.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'bitriol') {
    if (hasAny(combined, ['pain', 'ache', 'emergency', 'schmerz', 'notfall', 'zahnaerztekammer'])) {
      candidates = [
        buildChip(
          'dyn-bit-hours',
          '08:00–14:00 Phone Window',
          'Telefonzeiten 08–14 Uhr',
          'What are your phone hours and clinic address near UNO-City?',
          'Wann sind Ihre Telefonzeiten und wo ist die Praxis?'
        ),
        buildChip(
          'dyn-bit-cb',
          'Request Urgent Callback',
          'Dringenden Rückruf senden',
          'Please arrange an urgent reception callback for me.',
          'Bitte rufen Sie mich dringend zurück.',
          'callback'
        ),
        buildChip(
          'dyn-bit-softdent',
          'Softdent Booking (?lang=en)',
          'Softdent Online-Termin',
          'How do I book an appointment online in English via Softdent?',
          'Wie buche ich online über Softdent?',
          'booking'
        ),
      ];
    } else if (hasAny(combined, ['kasse', 'ögk', 'svs', 'insurance', 'privat'])) {
      candidates = [
        buildChip(
          'dyn-bit-softdent',
          'Book via Softdent (?lang=en)',
          'Softdent Termin buchen',
          'How do I book an appointment online in English via Softdent?',
          'Wie kann ich online über Softdent einen Termin buchen?',
          'booking'
        ),
        buildChip(
          'dyn-bit-access',
          'Elevator & Anxiety-Free Care',
          'Aufzug & Angstpatienten',
          'Is the clinic gentle for anxious patients and wheelchair/elevator accessible?',
          'Ist die Praxis barrierefrei mit Aufzug und für Angstpatienten geeignet?'
        ),
        buildChip(
          'dyn-bit-cb',
          'Request 30s Callback',
          '30s Rückruf anfordern',
          'I would like a reception callback to schedule a visit.',
          'Ich wünsche einen Rückruf zur Terminvereinbarung.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-bit-kassen',
          'Alle Kassen & Private?',
          'Alle Kassen & Privat?',
          'Do you accept Alle Kassen (ÖGK, SVS, KFA) and private insurance?',
          'Nehmen Sie alle Kassen und Privatpatienten an?'
        ),
        buildChip(
          'dyn-bit-hours',
          'Hours (08–14h) & U1 Access',
          'Zeiten & U1 Anfahrt',
          'What are your opening hours, phone window, and U1 Alte Donau directions?',
          'Wann sind die Öffnungszeiten und wie komme ich per U1 hin?'
        ),
        buildChip(
          'dyn-bit-cb',
          'Request 30s Callback',
          '30s Rückruf',
          'I would like to request a reception callback.',
          'Ich möchte einen Rückruf anfordern.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'jovanovic') {
    if (hasAny(combined, ['ögk', 'svs', 'kfa', 'bvaeb', 'wahlarzt', 'insurance', 'kasse'])) {
      candidates = [
        buildChip(
          'dyn-jov-book',
          'Softdent Booking (?lang=en)',
          'Softdent Termin buchen',
          'Can I book online in English via Softdent or check opening hours?',
          'Kann ich online über Softdent buchen?',
          'booking'
        ),
        buildChip(
          'dyn-jov-longevity',
          'Preventive & Longevity Care',
          'Prävention & Longevity',
          'What treatments are included in preventive and longevity dentistry?',
          'Welche Leistungen gehören zur präventiven Zahnmedizin?'
        ),
        buildChip(
          'dyn-jov-cb',
          '30s Studio Callback',
          '30s Praxis-Rückruf',
          'Please arrange a callback for a consultation.',
          'Bitte rufen Sie mich für eine Beratung zurück.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-jov-ins',
          'SVS/KFA vs ÖGK Wahlarzt',
          'SVS/KFA vs ÖGK Abrechnung',
          'How does insurance billing work for ÖGK, SVS, KFA, and BVAEB?',
          'Wie funktioniert die Abrechnung mit ÖGK, SVS, KFA und BVAEB?'
        ),
        buildChip(
          'dyn-jov-hours',
          '1020 Vienna Hours & Contact',
          '1020 Wien Zeiten & Kontakt',
          'What are your opening hours and address in 1020 Vienna?',
          'Wann sind Ihre Ordinationszeiten in 1020 Wien?'
        ),
        buildChip(
          'dyn-jov-cb',
          '30s Studio Callback',
          '30s Rückruf',
          'Please arrange a callback for a consultation.',
          'Bitte rufen Sie mich zurück.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'fieltsch') {
    if (hasAny(combined, ['3shape', '3d', 'x-ray', 'röntgen', 'scan'])) {
      candidates = [
        buildChip(
          'dyn-fiel-prep',
          'E-Card & Anamnesebogen Prep',
          'E-Card & Anamnesebogen',
          'What should I bring for my first visit (E-Card and Anamnesebogen)?',
          'Was muss ich zum Erstbesuch mitbringen (E-Card und Anamnesebogen)?',
          'previsit'
        ),
        buildChip(
          'dyn-fiel-hours',
          'Salzburg Hours & Insurance',
          'Zeiten & Kassen (Salzburg)',
          'What are your Salzburg opening hours and accepted health funds?',
          'Welche Kassen nehmen Sie und wann haben Sie geöffnet?'
        ),
        buildChip(
          'dyn-fiel-cb',
          'Book / 30s Callback',
          'Termin / Rückruf',
          'I want to schedule a visit via Calendly or request a callback.',
          'Ich möchte einen Termin vereinbaren oder einen Rückruf.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-fiel-3shape',
          '3Shape Scan & 3D X-Ray',
          '3Shape & 3D-Röntgen',
          'Tell me about your 3Shape digital scanner and 3D X-ray equipment.',
          'Wie funktionieren der 3Shape Digital-Scanner und das 3D-Röntgen?'
        ),
        buildChip(
          'dyn-fiel-ndz',
          'Salzburg Emergency (ndz.at)',
          'Notdienst Salzburg (ndz.at)',
          'What is the Salzburg dental emergency link after clinic hours?',
          'Wo finde ich den zahnärztlichen Notdienst in Salzburg (ndz.at)?',
          'emergency'
        ),
        buildChip(
          'dyn-fiel-cb',
          'Book / 30s Callback',
          'Termin / Rückruf',
          'I want to schedule a visit via Calendly or request a callback.',
          'Ich möchte einen Termin vereinbaren.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'salon') {
    if (hasAny(combined, ['price', 'cost', 'balayage', 'keratin', '$220', '£180'])) {
      candidates = [
        buildChip(
          'dyn-sal-slots',
          'Open Stylist Slots Today',
          'Freie Termine',
          'Which Senior Stylist or Creative Director slots are open today and tomorrow?',
          'Welche Termine sind frei?'
        ),
        buildChip(
          'dyn-sal-consult',
          'Free Color Consultation?',
          'Beratung',
          'Do you offer free color consultations and what is your cancellation policy?',
          'Bieten Sie Farbberatung an?'
        ),
        buildChip(
          'dyn-sal-cb',
          'Lock Stylist Slot (30s)',
          'Termin buchen',
          "I'd like to reserve a stylist slot via quick callback.",
          'Termin buchen.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-sal-price',
          'Balayage & Cut Pricing',
          'Preise',
          'What are your prices for Balayage, Precision Cut, and Keratin Smoothing?',
          'Preise?'
        ),
        buildChip(
          'dyn-sal-cb',
          'Reserve Stylist Callback',
          'Rückruf',
          "I'd like to reserve a stylist slot via quick callback.",
          'Rückruf.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'chauffeur') {
    if (hasAny(combined, ['aed', '£', 'quote', 's-class', 'v-class', 'maybach'])) {
      candidates = [
        buildChip(
          'dyn-ch-flight',
          '60m Flight Tracking FAQ',
          'Flugtracking FAQ',
          'How does your flight tracking work if my flight into DXB or Heathrow is delayed?',
          'Wie funktioniert das Flugtracking?'
        ),
        buildChip(
          'dyn-ch-hourly',
          'Hourly Roadshow Charters',
          'Stundenbuchung',
          'Do you offer hourly chauffeur charters for executive roadshows in London or Dubai?',
          'Stundenbuchung?'
        ),
        buildChip(
          'dyn-ch-cb',
          'WhatsApp / Callback Dispatch',
          'WhatsApp Dispatch',
          'I want to book an airport pickup and leave my flight & WhatsApp contact.',
          'Transfer buchen.',
          'callback'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-ch-quote',
          'Instant DXB / LHR Quote',
          'Sofort-Preisquote',
          'Give me transfer quotes for DXB to Downtown Dubai and Heathrow to Mayfair across S-Class and V-Class.',
          'Preisquote?'
        ),
        buildChip(
          'dyn-ch-cb',
          'Book Airport Pickup (30s)',
          'Transfer buchen',
          'I want to book an airport pickup and leave my flight & WhatsApp contact.',
          'Transfer buchen.',
          'callback'
        ),
      ];
    }
  } else if (presetId === 'shahin') {
    if (hasAny(combined, ['vtct', 'level 7', 'cpd', 'academy', 'doctor', 'nurse', 'دیپلم', 'دوره', 'آکادمی'])) {
      candidates = [
        buildChip(
          'dyn-sha-cpd',
          'CPD Botox & Filler Courses',
          'دوره‌های عملی بوتاکس و فیلر',
          'What doctor-led CPD-accredited Botox and Dermal Filler hands-on courses do you offer?',
          'چه دوره‌های عملی بوتاکس و فیلر با اعتبار CPD برگزار می‌کنید؟',
          undefined,
          'fa'
        ),
        buildChip(
          'dyn-sha-clinic',
          'Clinic Treatments & £50 Consult',
          'درمان‌های کلینیک و مشاوره ۵۰ پوندی',
          'Tell me about your clinic treatments (Profhilo, Polynucleotides, Biostimulators, PRP, Threads) and the £50 deductible consultation.',
          'درباره درمان‌های کلینیک (پروفایلو، پلی‌نوکلئوتید، PRP، نخ) و مشاوره ۵۰ پوندی توضیح دهید.',
          undefined,
          'fa'
        ),
        buildChip(
          'dyn-sha-cb',
          'Request Free Course Consult',
          'درخواست مشاوره رایگان دوره',
          'I would like a free VTCT Level 7 eligibility review and course prospectus.',
          'می‌خواهم درخواست بررسی شرایط VTCT Level 7 و کاتالوگ دوره را ثبت کنم.',
          'callback',
          'fa'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-sha-vtct',
          'VTCT Level 7 Pathway',
          'مسیر دیپلم VTCT Level 7',
          'Tell me about the VTCT Level 7 Diploma pathway, eligibility for medical professionals, and free course consultation.',
          'درباره دوره VTCT Level 7، شرایط ثبت‌نام کادر درمان و مشاوره رایگان توضیح دهید.',
          undefined,
          'fa'
        ),
        buildChip(
          'dyn-sha-hours',
          'Harley St Hours & WhatsApp',
          'ساعات کاری و واتساپ هارلی استریت',
          'What are your Harley Street clinic hours, phone number, and WhatsApp link?',
          'ساعات کاری، شماره تلفن و لینک واتساپ کلینیک هارلی استریت چیست؟',
          undefined,
          'fa'
        ),
        buildChip(
          'dyn-sha-deposit',
          'Book £50 Consult / Callback',
          'رزرو مشاوره ۵۰ پوندی',
          'I would like to book the 30-minute £50 deductible clinic consultation.',
          'می‌خواهم نوبت مشاوره ۳۰ دقیقه‌ای ۵۰ پوندی کلینیک را رزرو کنم.',
          'callback',
          'fa'
        ),
      ];
    }
  } else if (presetId === 'contractor') {
    if (hasAny(combined, ['hvac', 'ac', 'cool', 'heat', 'furnace', 'diagnostic'])) {
      candidates = [
        buildChip(
          'dyn-con-slots',
          'See Today 2h Arrival Windows',
          'Arrival Windows',
          'What are the next available 2-hour HVAC arrival windows today in Central Time?',
          'Arrival windows?'
        ),
        buildChip(
          'dyn-con-tuneup',
          '$69 Seasonal AC Tune-Up',
          '$69 Tune-Up',
          'Tell me what is included in the $69 seasonal AC precision tune-up.',
          'Tune-up details?'
        ),
        buildChip(
          'dyn-con-cb',
          'Lock HVAC Arrival Window (30s)',
          'Lock Window',
          'Lock in my 2-hour HVAC arrival window via the 30-second dispatch form.',
          'Lock window.',
          'callback'
        ),
      ];
    } else if (hasAny(combined, ['plumb', 'burst', 'pipe', 'leak', 'water heater', 'roof', 'hail', 'storm'])) {
      candidates = [
        buildChip(
          'dyn-con-emerg',
          'Urgent 60–90m Dispatch',
          'Emergency Dispatch',
          'We need urgent 60 to 90 minute emergency dispatch right now.',
          'Emergency dispatch.',
          'callback'
        ),
        buildChip(
          'dyn-con-roof2',
          'Free Insurance Photo Report',
          'Roof Inspection',
          'Does your free 15-point roof inspection include photos for homeowners insurance claims?',
          'Insurance photos?'
        ),
        buildChip(
          'dyn-con-hvac2',
          'HVAC Diagnostic ($89 Waived)',
          'HVAC Repair',
          'How does the $89 HVAC diagnostic waived with repair work?',
          'HVAC diagnostic?'
        ),
      ];
    } else {
      candidates = [
        buildChip(
          'dyn-con-hvac3',
          'AC Not Cooling ($89 Waived)',
          'HVAC Help',
          'My AC stopped cooling — how fast can a technician arrive today and what is the diagnostic fee?',
          'AC repair?'
        ),
        buildChip(
          'dyn-con-plumb3',
          'Burst Pipe / Leak Triage',
          'Plumbing Triage',
          'We have an urgent water leak / pipe issue — can you dispatch an emergency plumber?',
          'Plumbing triage?'
        ),
        buildChip(
          'dyn-con-cb3',
          'Lock Arrival Window (30s)',
          'Book Window',
          'I want to lock in the next available arrival window via the 30-second dispatch callback.',
          'Book window.',
          'callback'
        ),
      ];
    }
  }

  // Filter out chips whose prompt was already asked in this session
  const fresh = candidates.filter((chip) => {
    const promptKey = pickText(chip.prompt, language).toLowerCase().slice(0, 28);
    return !askedJoined.includes(promptKey);
  });

  if (fresh.length >= 2) {
    return fresh;
  }

  // Fallback to remaining default preset chips if user explored most topics
  const defaults = CHATBOT_PRESETS[presetId].quickChips;
  const remainingDefaults = defaults.filter((chip) => {
    const promptKey = pickText(chip.prompt, language).toLowerCase().slice(0, 28);
    return !askedJoined.includes(promptKey);
  });

  return remainingDefaults.length > 0 ? remainingDefaults : defaults;
}
