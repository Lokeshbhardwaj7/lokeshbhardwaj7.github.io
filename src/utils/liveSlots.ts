import { ChatLanguage, PresetId } from '../data/chatbotPresets';

export interface OpenSlotItem {
  id: string;
  dayLabel: string;
  dateLabel: string;
  timeLabel: string;
  practitionerOrService: string;
  status: 'open' | 'last-slot';
}

export interface LiveSlotsResult {
  ok: boolean;
  source: 'google-calendar' | 'smart-schedule';
  timezone: string;
  timezoneShort: string;
  lastSyncedLabel: string;
  slots: OpenSlotItem[];
}

interface PresetScheduleProfile {
  timezone: string;
  timezoneShort: string;
  closedWeekdays: number[]; // 0 = Sun, 6 = Sat
  times: string[];
  services: Partial<Record<ChatLanguage, string[]>> & { en: string[] };
}

const PRESET_SCHEDULES: Record<PresetId, PresetScheduleProfile> = {
  portfolio: {
    timezone: 'Asia/Kolkata',
    timezoneShort: 'IST · EU/UK Overlap',
    closedWeekdays: [0],
    times: ['14:30 IST (09:00 UTC)', '17:00 IST (11:30 UTC)', '19:30 IST (14:00 UTC)', '21:00 IST (15:30 UTC)'],
    services: {
      en: ['Discovery Call (20m)', 'Frontend Architecture Review', 'AI Chatbot Scoping', 'Performance Audit Sync'],
      de: ['Kennenlerngespräch (20m)', 'Architektur-Review', 'KI-Chatbot Scoping', 'Performance Audit'],
      fa: ['جلسه آشنایی (۲۰ دقیقه)', 'بررسی معماری فرانت‌اند', 'مشاوره چت‌بات هوش مصنوعی', 'بررسی سرعت سایت'],
    },
  },
  bitriol: {
    timezone: 'Europe/Vienna',
    timezoneShort: 'Vienna (CET/CEST)',
    closedWeekdays: [0, 6],
    times: ['09:15', '11:30', '15:15', '16:45'],
    services: {
      en: ['Routine Check-Up (All Kassen)', 'Anxiety-Free First Visit', 'Oral Hygiene Session', 'Gentle Consultation'],
      de: ['Kontrolltermin (Alle Kassen)', 'Angstfreier Ersttermin', 'Mundhygiene', 'Einfühlsame Beratung'],
    },
  },
  jovanovic: {
    timezone: 'Europe/Vienna',
    timezoneShort: 'Vienna (CET/CEST)',
    closedWeekdays: [0, 6],
    times: ['08:30', '11:00', '14:30', '17:15'],
    services: {
      en: ['Preventive Longevity Hygiene', 'Digital Smile / Veneer Consult', 'Clear Aligner Scan', 'New Patient Exam'],
      de: ['Prophylaxe & Mundhygiene', 'Veneer / Ästhetik-Beratung', 'Aligner 3D-Scan', 'Erstordination'],
    },
  },
  fieltsch: {
    timezone: 'Europe/Vienna',
    timezoneShort: 'Salzburg (CET/CEST)',
    closedWeekdays: [0, 5, 6],
    times: ['08:45', '10:15', '13:30', '14:30'],
    services: {
      en: ['3Shape Digital Scan + Check-Up', 'E-Card First Visit', '3D X-Ray Consultation', 'Hygiene Slot'],
      de: ['3Shape 3D-Scan & Kontrolle', 'Ersttermin mit E-Card', '3D-Röntgen Beratung', 'Mundhygiene-Termin'],
    },
  },
  salon: {
    timezone: 'Europe/London',
    timezoneShort: 'London / Austin Desk',
    closedWeekdays: [1], // Closed Monday
    times: ['11:00', '13:30', '15:45', '17:30'],
    services: {
      en: ['Senior Colorist · Balayage', 'Creative Director · Cut & Gloss', 'Complimentary 15m Color Consult', 'Silk Keratin Slot'],
      de: ['Senior Colorist · Balayage', 'Creative Director · Schnitt', 'Farbberatung (15m)', 'Keratin Treatment'],
    },
  },
  chauffeur: {
    timezone: 'Asia/Dubai',
    timezoneShort: '24/7 Dispatch (DXB / LHR)',
    closedWeekdays: [],
    times: ['In 45 mins (Standby)', 'Tomorrow · 06:30', 'Tomorrow · 11:00', 'Tomorrow · 18:30'],
    services: {
      en: ['Mercedes-Benz S-Class Pickup', 'Mercedes V-Class VIP MPV', 'Maybach S680 Chauffeur', 'DXB / LHR Fast-Track Transfer'],
      de: ['Mercedes-Benz S-Klasse Transfer', 'Mercedes V-Klasse VIP MPV', 'Maybach Chauffeur', 'Flughafen Abholung'],
    },
  },
  shahin: {
    timezone: 'Europe/London',
    timezoneShort: 'Harley St, London',
    closedWeekdays: [0], // Mon-Sat 09:00-18:00
    times: ['10:30', '12:15', '14:45', '16:30'],
    services: {
      en: [
        'VTCT Level 7 Consult (Free)',
        'Harley St Clinic (£50 Consult)',
        'Profhilo / Polynucleotides Review',
        'CPD Hands-On Course Call',
      ],
      de: ['VTCT Level 7 Beratung', 'Harley St Clinic Konsultation'],
      fa: [
        'مشاوره رایگان VTCT Level 7',
        'مشاوره ۳۰ دقیقه‌ای کلینیک (۵۰ پوند)',
        'بررسی پروفایلو و پلی‌نوکلئوتید',
        'مشاوره دوره عملی CPD',
      ],
    },
  },
  contractor: {
    timezone: 'America/Chicago',
    timezoneShort: 'US Central (CT · Austin/Dallas)',
    closedWeekdays: [],
    times: ['60–90m Standby', '13:00–15:00 CT', '16:00–18:00 CT', '08:00–10:00 CT'],
    services: {
      en: [
        'Urgent Emergency Dispatch',
        'HVAC No-Cool 2h Window',
        'Plumbing Leak / Water Heater',
        'Free 15-Pt Roof Inspection',
      ],
      de: ['Notdienst Dispatch', 'Klima-Service', 'Sanitär-Fenster', 'Dach-Check'],
    },
  },
};

function getZonedDateParts(date: Date, timeZone: string): {
  weekdayIndex: number;
  hour: number;
  dateIso: string;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    weekday: 'short',
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdayIndex = Math.max(0, dayNames.indexOf(map.weekday || 'Mon'));
  const hour = Number.parseInt(map.hour || '12', 10) % 24;
  const dateIso = `${map.year}-${map.month}-${map.day}`;
  return { weekdayIndex, hour, dateIso };
}

function formatLocalizedDate(date: Date, timeZone: string, lang: ChatLanguage): string {
  const locale = lang === 'de' ? 'de-AT' : lang === 'fa' ? 'fa-IR' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function generateSmartOpenSlots(
  presetId: PresetId,
  lang: ChatLanguage
): LiveSlotsResult {
  const profile = PRESET_SCHEDULES[presetId];
  const now = new Date();
  const nowParts = getZonedDateParts(now, profile.timezone);
  const servicePool = profile.services[lang] || profile.services.en;
  const slots: OpenSlotItem[] = [];

  // For chauffeur 24/7 dispatch, show immediate + next-day windows cleanly
  if (presetId === 'chauffeur') {
    const tomorrow = new Date(now.getTime() + 86_400_000);
    const tomorrowLabel = formatLocalizedDate(tomorrow, profile.timezone, lang);
    const todayLabel = lang === 'de' ? 'Heute' : 'Today';

    for (let i = 0; i < 4; i += 1) {
      const isImmediate = i === 0;
      slots.push({
        id: `slot-${presetId}-${i}`,
        dayLabel: isImmediate ? todayLabel : lang === 'de' ? 'Morgen' : 'Tomorrow',
        dateLabel: isImmediate ? 'DXB / LHR' : tomorrowLabel,
        timeLabel: profile.times[i],
        practitionerOrService: servicePool[i % servicePool.length],
        status: i === 0 || i === 2 ? 'last-slot' : 'open',
      });
    }

    return {
      ok: true,
      source: 'smart-schedule',
      timezone: profile.timezone,
      timezoneShort: profile.timezoneShort,
      lastSyncedLabel: lang === 'de' ? 'Live-Disposition aktiv' : '24/7 Dispatch Ready',
      slots,
    };
  }

  if (presetId === 'contractor') {
    const tomorrow = new Date(now.getTime() + 86_400_000);
    const todayFormatted = formatLocalizedDate(now, profile.timezone, lang);
    const tomorrowFormatted = formatLocalizedDate(tomorrow, profile.timezone, lang);

    for (let i = 0; i < 4; i += 1) {
      const isEmergencyOrToday = i < 3;
      slots.push({
        id: `slot-${presetId}-${i}`,
        dayLabel: i === 0 ? '24/7 Priority' : isEmergencyOrToday ? 'Today' : 'Tomorrow',
        dateLabel: isEmergencyOrToday ? todayFormatted : tomorrowFormatted,
        timeLabel: profile.times[i],
        practitionerOrService: servicePool[i % servicePool.length],
        status: i === 0 || i === 1 ? 'last-slot' : 'open',
      });
    }

    return {
      ok: true,
      source: 'smart-schedule',
      timezone: profile.timezone,
      timezoneShort: profile.timezoneShort,
      lastSyncedLabel: '24/7 Trade Dispatch Ready',
      slots,
    };
  }

  let dayOffset = nowParts.hour >= 15 ? 1 : 0;
  let guard = 0;

  while (slots.length < 4 && guard < 12) {
    const candidate = new Date(now.getTime() + dayOffset * 86_400_000);
    const parts = getZonedDateParts(candidate, profile.timezone);
    guard += 1;

    if (profile.closedWeekdays.includes(parts.weekdayIndex)) {
      dayOffset += 1;
      continue;
    }

    const timeIdx = (slots.length + parts.weekdayIndex) % profile.times.length;
    const pickedTime = profile.times[timeIdx];
    const pickedHour = Number.parseInt(pickedTime.slice(0, 2), 10);

    // If same-day slot has already passed + 1h buffer, jump to next open day
    if (dayOffset === 0 && Number.isFinite(pickedHour) && pickedHour <= nowParts.hour + 1) {
      dayOffset += 1;
      continue;
    }

    const isToday = dayOffset === 0;
    const isTomorrow = dayOffset === 1;
    const dayLabel = isToday
      ? lang === 'de'
        ? 'Heute'
        : lang === 'fa'
          ? 'امروز'
          : 'Today'
      : isTomorrow
        ? lang === 'de'
          ? 'Morgen'
          : lang === 'fa'
            ? 'فردا'
            : 'Tomorrow'
        : lang === 'de'
          ? 'Nächster'
          : lang === 'fa'
            ? 'وقت بعدی'
            : 'Next Open';

    slots.push({
      id: `slot-${presetId}-${parts.dateIso}-${slots.length}`,
      dayLabel,
      dateLabel: formatLocalizedDate(candidate, profile.timezone, lang),
      timeLabel: pickedTime,
      practitionerOrService: servicePool[slots.length % servicePool.length],
      status: slots.length === 0 || slots.length === 2 ? 'last-slot' : 'open',
    });

    dayOffset += slots.length === 2 ? 0 : 1;
  }

  return {
    ok: true,
    source: 'smart-schedule',
    timezone: profile.timezone,
    timezoneShort: profile.timezoneShort,
    lastSyncedLabel:
      lang === 'de'
        ? 'Öffnungszeiten-Abgleich'
        : lang === 'fa'
          ? 'برنامه زمان‌بندی مطب'
          : 'Practice Hours Schedule',
    slots,
  };
}
