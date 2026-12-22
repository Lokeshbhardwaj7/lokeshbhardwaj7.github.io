import React, { useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { ChatLanguage, PresetId } from '../../data/chatbotPresets';

interface InteractiveQualifierCardProps {
  presetId: PresetId;
  language: ChatLanguage;
  isHarley?: boolean;
  onSelectForCallback: (prefillText: string) => void;
  onClose?: () => void;
}

interface QualifierOption {
  id: string;
  tabLabel: string;
  badge: string;
  headline: string;
  detail: string;
  prefill: string;
}

function getOptions(presetId: PresetId, lang: ChatLanguage): {
  title: string;
  ctaLabel: string;
  options: QualifierOption[];
} {
  const isDe = lang === 'de';
  const isFa = lang === 'fa';

  if (presetId === 'shahin') {
    if (isFa) {
      return {
        title: 'بررسی سریع شرایط آکادمی و کلینیک',
        ctaLabel: 'ثبت درخواست این مسیر',
        options: [
          {
            id: 'doc',
            tabLabel: 'پزشک / دندانپزشک',
            badge: 'واجد شرایط · مسیر سریع',
            headline: 'دیپلم VTCT Level 7 و دوره‌های عملی CPD',
            detail: 'مدرک معتبر برای پزشکان و دندانپزشکان (GMC/GDC) همراه با تمرین عملی روی مدل زنده در هارلی استریت.',
            prefill: 'پزشک/دندانپزشک هستم — درخواست مشاوره رایگان و کاتالوگ VTCT Level 7',
          },
          {
            id: 'nurse',
            tabLabel: 'پرستار / ماما',
            badge: 'واجد شرایط · NMC',
            headline: 'مسیر تخصصی پرستاران و ماماها',
            detail: 'شامل دیپلم Level 7، آموزش کامل آناتومی، تزریق ایمن و مشاوره رایگان پیش از ثبت‌نام.',
            prefill: 'پرستار/ماما هستم — بررسی شرایط دوره VTCT Level 7',
          },
          {
            id: 'pharm',
            tabLabel: 'داروساز',
            badge: 'واجد شرایط · GPhC',
            headline: 'مسیر زیبایی بالینی برای داروسازان',
            detail: 'آموزش پزشک‌محور بوتاکس و فیلر با استاندارد CPD و پشتیبانی مسیر تجویز.',
            prefill: 'داروساز هستم — درخواست مشاوره رایگان دوره بوتاکس و فیلر',
          },
          {
            id: 'patient',
            tabLabel: 'بیمار کلینیک (£50)',
            badge: 'مشاوره ۳۰ دقیقه‌ای',
            headline: 'مشاوره تخصصی هارلی استریت (۵۰ پوند قابل کسر)',
            detail: 'مناسب پروفایلو، پلی‌نوکلئوتید، بایواستیمولاتور، PRP، لیفت نخ، فیلر و ضدچروک.',
            prefill: 'رزرو مشاوره ۵۰ پوندی کلینیک هارلی استریت (قابل کسر از هزینه درمان)',
          },
        ],
      };
    }

    return {
      title: 'Instant Pathway & Eligibility Check',
      ctaLabel: 'Confirm This Pathway (30s)',
      options: [
        {
          id: 'doc',
          tabLabel: 'Doctor / Dentist',
          badge: 'Eligible · Fast-Track',
          headline: 'VTCT Level 7 Diploma + Doctor-Led CPD Courses',
          detail: 'Full GMC/GDC medical aesthetic accreditation with supervised live-model hands-on training at 2 Harley Street.',
          prefill: 'Doctor/Dentist — Requesting VTCT Level 7 Eligibility Review & Free Course Consultation',
        },
        {
          id: 'nurse',
          tabLabel: 'Nurse / Midwife',
          badge: 'Eligible · NMC Track',
          headline: 'VTCT Level 7 & Foundation CPD Pathway',
          detail: 'Designed for registered Nurses & Midwives (prescriber & non-prescriber tracks) with complimentary course review.',
          prefill: 'Registered Nurse/Midwife — Requesting Level 7 Diploma Prospectus & Eligibility Check',
        },
        {
          id: 'pharm',
          tabLabel: 'Pharmacist',
          badge: 'Eligible · GPhC Track',
          headline: 'Clinical Aesthetics Level 7 Pathway',
          detail: 'Structured hands-on Botox, Dermal Filler & complication-management training led by Harley Street doctors.',
          prefill: 'GPhC Pharmacist — Requesting VTCT Level 7 & CPD Course Consultation',
        },
        {
          id: 'patient',
          tabLabel: 'Clinic Patient (£50)',
          badge: '£50 Deductible',
          headline: '30-Min Harley Street Clinic Consultation',
          detail: '£50 deposit fully deductible toward Profhilo, Polynucleotides, Biostimulators, PRP, Threads, Fillers, or Anti-wrinkle.',
          prefill: 'Clinic Patient — Booking 30-Min Harley Street Consultation (£50 deductible toward treatment)',
        },
      ],
    };
  }

  if (presetId === 'bitriol' || presetId === 'jovanovic' || presetId === 'fieltsch') {
    const isBitriol = presetId === 'bitriol';
    const isJovanovic = presetId === 'jovanovic';

    if (isDe) {
      return {
        title: 'Schnell-Check: Kassenstatus & Ablauf',
        ctaLabel: 'Mit dieser Kasse anfragen',
        options: [
          {
            id: 'oegk',
            tabLabel: 'ÖGK',
            badge: isJovanovic ? 'Wahlarzt' : 'Direkt mit E-Card',
            headline: isJovanovic
              ? 'ÖGK als Wahlarzt (bis ca. 80 % Kassentarif retour)'
              : 'ÖGK Kassenleistung direkt über Ihre E-Card',
            detail: isJovanovic
              ? 'Sie erhalten eine detaillierte Honorarnote zur bequemen Einreichung bei der ÖGK.'
              : isBitriol
                ? 'Alle Kassen in 1220 Wien (UNO-City) — inklusive einfühlsamer Behandlung & Aufzug.'
                : 'ÖGK willkommen in 5020 Salzburg — bitte E-Card & Anamnesebogen mitbringen.',
            prefill: 'Kassenstatus: ÖGK — Terminwunsch / Rückruf erbeten',
          },
          {
            id: 'svs',
            tabLabel: 'SVS',
            badge: 'Direktabrechnung',
            headline: 'SVS Kassenabrechnung direkt mit E-Card',
            detail: isJovanovic
              ? 'Dr. Jovanovic (1020 Wien) rechnet SVS direkt als Kassenarzt ab.'
              : 'Standardleistungen werden direkt über Ihre E-Card mit der SVS abgerechnet.',
            prefill: 'Kassenstatus: SVS — Terminwunsch / Rückruf erbeten',
          },
          {
            id: 'kfa',
            tabLabel: 'KFA / BVAEB',
            badge: isJovanovic ? 'KFA direkt · BVAEB Wahl' : 'Alle Kassen',
            headline: isJovanovic
              ? 'KFA direkt als Kassenarzt · BVAEB als Wahlarzt'
              : 'KFA & BVAEB direkt über E-Card abgerechnet',
            detail: 'Gerne prüfen wir vorab Ihren genauen Leistungsanspruch für Kontrolle oder Hygiene.',
            prefill: 'Kassenstatus: KFA / BVAEB — Terminwunsch / Rückruf erbeten',
          },
          {
            id: 'priv',
            tabLabel: 'Privat',
            badge: 'Transparente Honorare',
            headline: 'Privatpatienten & Zusatzversicherung',
            detail: 'Detaillierter Behandlungs- und Kostenplan vorab für Ihre private Zusatzversicherung.',
            prefill: 'Privatpatient / Zusatzversicherung — Beratungstermin gewünscht',
          },
        ],
      };
    }

    return {
      title: 'Instant Insurance & Visit Qualifier',
      ctaLabel: 'Book With This Insurance',
      options: [
        {
          id: 'oegk',
          tabLabel: 'ÖGK',
          badge: isJovanovic ? 'Wahlarzt' : 'Direct E-Card',
          headline: isJovanovic
            ? 'ÖGK Wahlarzt (up to ~80% statutory tariff reimbursement)'
            : 'ÖGK Covered Directly via Your E-Card',
          detail: isJovanovic
            ? 'Receive an itemized invoice for fast ÖGK reimbursement after your 1020 Vienna visit.'
            : isBitriol
              ? 'All Kassen accepted at 1220 Vienna (UNO-City) with gentle care & elevator access.'
              : 'ÖGK accepted in 5020 Salzburg — bring your E-Card & Anamnesebogen.',
          prefill: 'Insurance: ÖGK — Requesting check-up / hygiene callback',
        },
        {
          id: 'svs',
          tabLabel: 'SVS',
          badge: 'Direct Contract',
          headline: 'SVS Direct Insurance Coverage',
          detail: isJovanovic
            ? 'Dr. Jovanovic (1020 Vienna) bills SVS directly as a contracted Kassenarzt.'
            : 'Standard dental care billed directly via your Austrian SVS E-Card.',
          prefill: 'Insurance: SVS — Requesting dental appointment callback',
        },
        {
          id: 'kfa',
          tabLabel: 'KFA / BVAEB',
          badge: isJovanovic ? 'KFA Direct · BVAEB Wahl' : 'Direct E-Card',
          headline: isJovanovic
            ? 'KFA Contracted Direct · BVAEB Wahlarzt'
            : 'KFA & BVAEB Covered via E-Card',
          detail: 'Bring your valid Austrian E-Card for seamless check-in.',
          prefill: 'Insurance: KFA / BVAEB — Requesting appointment callback',
        },
        {
          id: 'priv',
          tabLabel: 'Private',
          badge: 'Clear Itemized Plan',
          headline: 'Private & International Insurance',
          detail: 'Full written treatment & fee estimate provided upfront for private/expat insurers.',
          prefill: 'Private / Expat Patient — Requesting consultation callback',
        },
      ],
    };
  }

  if (presetId === 'chauffeur') {
    return {
      title: 'Instant Transfer Quote & Vehicle Check',
      ctaLabel: 'Lock This Quote & Flight',
      options: [
        {
          id: 'dxb-s',
          tabLabel: 'DXB · S-Class',
          badge: 'AED 320',
          headline: 'Dubai Airport (DXB) → Downtown / DIFC',
          detail: 'Mercedes S-Class (up to 3 pax, 2 bags) · 60-min complimentary flight wait + Meet & Greet.',
          prefill: 'DXB → Downtown/DIFC (Mercedes S-Class, Est. AED 320) — Flight #:',
        },
        {
          id: 'lhr-s',
          tabLabel: 'LHR · S-Class',
          badge: '£145',
          headline: 'London Heathrow (LHR) → Mayfair / Central',
          detail: 'Mercedes S-Class (up to 3 pax, 2 bags) · Live IATA flight tracking, zero delay fee.',
          prefill: 'Heathrow LHR → Mayfair/Central (Mercedes S-Class, Est. £145) — Flight #:',
        },
        {
          id: 'vclass',
          tabLabel: 'V-Class VIP',
          badge: 'AED 390 / £175',
          headline: 'Executive MPV (Up to 6 Pax + 6 Suitcases)',
          detail: 'Conference-seating Mercedes V-Class for families & executive teams in Dubai or London.',
          prefill: 'VIP Airport Transfer (Mercedes V-Class, 6 pax) — Route & Flight #:',
        },
        {
          id: 'maybach',
          tabLabel: 'Maybach / Hourly',
          badge: 'AED 650 / £290+',
          headline: 'First Class & Roadshow Hourly Charter',
          detail: '90-min complimentary airport wait or min. 3-hour dedicated corporate roadshow chauffeur.',
          prefill: 'First Class / Roadshow Charter Inquiry (Maybach / Hourly) — Date & Route:',
        },
      ],
    };
  }

  if (presetId === 'salon') {
    return {
      title: 'Service Menu & Live Slot Qualifier',
      ctaLabel: 'Hold This Stylist Slot',
      options: [
        {
          id: 'balayage',
          tabLabel: 'Balayage',
          badge: '$220 / £180',
          headline: 'Signature Balayage & Gloss (2h 45m)',
          detail: 'Senior Colorist · Includes bond builder & blowout. Next opening: Today 14:30.',
          prefill: 'Salon Booking: Signature Balayage & Gloss ($220/£180) — Preferred Slot:',
        },
        {
          id: 'cut',
          tabLabel: 'Cut & Blowout',
          badge: '$95 / £75',
          headline: 'Precision Cut & Blowout (60m)',
          detail: 'Creative Director · Tailored dry & wet sculpt. Next opening: Tomorrow 11:00.',
          prefill: 'Salon Booking: Precision Cut & Blowout ($95/£75) — Preferred Slot:',
        },
        {
          id: 'keratin',
          tabLabel: 'Keratin',
          badge: '$260 / £210',
          headline: 'Silk Keratin Smoothing (2h 15m)',
          detail: 'Formaldehyde-free frizz shield up to 16 weeks. Next opening: Thu 10:30.',
          prefill: 'Salon Booking: Silk Keratin Smoothing ($260/£210) — Preferred Slot:',
        },
      ],
    };
  }

  if (presetId === 'contractor') {
    return {
      title: '24/7 Trade & Arrival Window Qualifier',
      ctaLabel: 'Lock Priority Arrival Window',
      options: [
        {
          id: 'hvac',
          tabLabel: 'HVAC Cooling / Heat',
          badge: '$89 Waived w/ Repair',
          headline: 'HVAC System Diagnostic & Cooling Rescue (2h Window)',
          detail: 'Refrigerant pressure check, airflow & capacitor repair — $89 diagnostic fee 100% waived when repaired.',
          prefill: 'HVAC Service — AC / Heating Issue (Austin/Phoenix/Dallas) — Requesting 2h Arrival Window',
        },
        {
          id: 'plumbing',
          tabLabel: 'Plumbing & Leaks',
          badge: '60–90m Priority',
          headline: 'Urgent Pipe Burst, Slab Leak & Water Heater Triage',
          detail: '$79 dispatch fee across Austin, Phoenix & Dallas with immediate main shutoff guidance while en route.',
          prefill: 'Plumbing Triage — Leak / Water Heater / Drain Issue — Requesting 60-90m Dispatch',
        },
        {
          id: 'roofing',
          tabLabel: 'Roof & Storm',
          badge: 'Free 15-Pt Scan',
          headline: 'Hail, Shingle & Active Roof Leak Inspection',
          detail: 'Free 45-min roof inspection including high-res moisture photos formatted for homeowners insurance claims.',
          prefill: 'Roofing Inspection — Booking Free 15-Point Storm / Leak Check + Claim Report',
        },
        {
          id: 'emergency',
          tabLabel: 'After-Hours Urgent',
          badge: '24/7 Live Dispatch',
          headline: 'Same-Day / Night Emergency Dispatch Standby',
          detail: 'Priority on-call technician routing for active flooding, indoor heat >90°F, or storm breach.',
          prefill: 'URGENT 24/7 Dispatch Needed — Requesting Next On-Call Tech Callback:',
        },
      ],
    };
  }

  return {
    title: 'Project Scope & Deliverable Check',
    ctaLabel: 'Send Pre-Filled Scope',
    options: [
      {
        id: 'ai',
        tabLabel: 'AI Receptionist',
        badge: '₹0 Running Cost',
        headline: 'Config-Driven Bilingual AI Booking & Lead Capture',
        detail: 'Built with React/TypeScript, Gemini streaming, deterministic fallback, and Google Sheets/Email webhook.',
        prefill: 'Project Scope: Bilingual AI Receptionist & Booking System',
      },
      {
        id: 'saas',
        tabLabel: 'SaaS UI / Calendar',
        badge: 'Harlem & EnvestHub',
        headline: 'Enterprise Dashboards, FullCalendar & Schema UI',
        detail: 'React, Next.js, or Vue.js 2 + Vuex with deterministic state and overbooking protection.',
        prefill: 'Project Scope: SaaS UI Modernization / Scheduling Workflow',
      },
      {
        id: 'perf',
        tabLabel: '30%+ Speed Boost',
        badge: 'Core Web Vitals',
        headline: 'Frontend Performance & Conversion Optimization',
        detail: 'Verified 30% page load speed reduction, bundle splitting, and pixel-accurate responsive polish.',
        prefill: 'Project Scope: Core Web Vitals & 30%+ Speed Optimization Audit',
      },
    ],
  };
}

export const InteractiveQualifierCard: React.FC<InteractiveQualifierCardProps> = ({
  presetId,
  language,
  isHarley = false,
  onSelectForCallback,
  onClose,
}) => {
  const { title, ctaLabel, options } = getOptions(presetId, language);
  const [selectedId, setSelectedId] = useState<string>(options[0]?.id || '');

  const active = options.find((o) => o.id === selectedId) ?? options[0];
  if (!active) return null;

  return (
    <div
      className={`rounded-2xl border p-3.5 shadow-lg ${
        isHarley
          ? 'border-[#B5904B]/45 bg-[#FAF8F4]'
          : 'border-emerald-400/30 bg-[#0D1318]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className={`flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
            isHarley ? 'text-[#8C6D32]' : 'text-emerald-300'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>{title}</span>
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={`rounded-md p-1 ${
              isHarley
                ? 'text-[#64748B] hover:text-[#0F172A]'
                : 'text-[#98A0AD] hover:text-[#F5F3EE]'
            }`}
            aria-label="Hide qualifier"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Tap Selector Pills */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const isSelected = opt.id === active.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors ${
                isSelected
                  ? isHarley
                    ? 'bg-[#0F172A] font-semibold text-white'
                    : 'bg-emerald-400 font-semibold text-[#060709]'
                  : isHarley
                    ? 'border border-[#111827]/15 bg-white text-[#475569] hover:border-[#B5904B]'
                    : 'border border-[#F5F3EE]/14 bg-[#080A0E] text-[#CBD2DC] hover:border-emerald-400/45'
              }`}
            >
              {opt.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Dynamic Output Panel */}
      <div
        className={`mt-3 rounded-xl border p-3 ${
          isHarley
            ? 'border-[#111827]/10 bg-white'
            : 'border-[#F5F3EE]/10 bg-[#080A0E]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isHarley
                ? 'border border-[#B5904B]/40 bg-[#FAF8F4] text-[#8C6D32]'
                : 'border border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            <span>{active.badge}</span>
          </span>
        </div>
        <h4
          className={`mt-2 text-xs font-semibold ${
            isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
          }`}
        >
          {active.headline}
        </h4>
        <p
          className={`mt-1 text-[11px] leading-relaxed ${
            isHarley ? 'text-[#475569]' : 'text-[#A7B0BD]'
          }`}
        >
          {active.detail}
        </p>

        <button
          type="button"
          onClick={() => onSelectForCallback(active.prefill)}
          className={`mt-3 w-full rounded-xl px-3 py-2 font-mono text-[11px] font-semibold transition-colors ${
            isHarley
              ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              : 'bg-[#F5F3EE] text-[#060709] hover:bg-emerald-300'
          }`}
        >
          {ctaLabel} →
        </button>
      </div>
    </div>
  );
};
