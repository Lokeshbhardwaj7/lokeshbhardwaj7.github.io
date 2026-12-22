import React, { useEffect, useState } from 'react';
import {
  Bot,
  Globe,
  Monitor,
  Phone,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  pickText,
  PresetId,
} from '../../data/chatbotPresets';
import { ChatConversationPanel } from './ChatConversationPanel';

interface WebsiteWidgetPreviewProps {
  presetId: PresetId;
  language: ChatLanguage;
  accessKey?: string;
  showEngineBadge?: boolean;
  onLanguageChange?: (lang: ChatLanguage) => void;
  onOpenStaffDigest?: () => void;
}

const DEFAULT_DOMAINS: Record<PresetId, string> = {
  portfolio: 'https://bhardwaj-lokesh.vercel.app',
  bitriol: 'https://www.dr-bitriol.at',
  jovanovic: 'https://zahnarzt-jovanovic.at',
  fieltsch: 'https://zahnmedizinsalzburg.at',
  salon: 'https://www.luxehairstudio.co.uk',
  chauffeur: 'https://www.apexchauffeur.ae',
  shahin: 'https://www.shahin.org.uk',
  contractor: 'https://www.apexhomeservices-us.com',
};

export const WebsiteWidgetPreview: React.FC<WebsiteWidgetPreviewProps> = ({
  presetId,
  language,
  accessKey,
  showEngineBadge = false,
  onLanguageChange,
  onOpenStaffDigest,
}) => {
  const preset = CHATBOT_PRESETS[presetId];
  const isHarley = preset.themeMode === 'harley-ivory';
  const isDe = preset.hasBilingual && language === 'de';
  const isFa = preset.hasBilingual && language === 'fa';

  const [siteUrl, setSiteUrl] = useState<string>(() => DEFAULT_DOMAINS[presetId]);
  const [deviceFrame, setDeviceFrame] = useState<'desktop' | 'mobile'>('desktop');
  const [widgetOpen, setWidgetOpen] = useState<boolean>(true);

  useEffect(() => {
    setSiteUrl(DEFAULT_DOMAINS[presetId]);
    setWidgetOpen(true);
  }, [presetId]);

  const cleanDomainLabel = siteUrl
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .split('/')[0] || 'website.com';

  return (
    <div className="space-y-4">
      {/* Browser Bar + Desktop / Mobile Frame Switch */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 ${
          isHarley
            ? 'border-[#111827]/12 bg-white shadow-sm'
            : 'border-[#F5F3EE]/12 bg-[#0B0D11]'
        }`}
      >
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-current/10 px-3 py-1.5">
          <Globe
            className={`h-3.5 w-3.5 shrink-0 ${
              isHarley ? 'text-[#8C6D32]' : 'text-emerald-400'
            }`}
          />
          <input
            type="text"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            aria-label="Simulated business website URL"
            className={`w-full bg-transparent font-mono text-xs focus:outline-none ${
              isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
            }`}
          />
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center rounded-xl border p-0.5 font-mono text-[11px] ${
              isHarley
                ? 'border-[#111827]/12 bg-[#FAF8F4]'
                : 'border-[#F5F3EE]/12 bg-[#060709]'
            }`}
          >
            <button
              type="button"
              onClick={() => setDeviceFrame('desktop')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors ${
                deviceFrame === 'desktop'
                  ? isHarley
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F5F3EE] text-[#060709]'
                  : isHarley
                    ? 'text-[#475569]'
                    : 'text-[#98A0AD]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceFrame('mobile')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors ${
                deviceFrame === 'mobile'
                  ? isHarley
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F5F3EE] text-[#060709]'
                  : isHarley
                    ? 'text-[#475569]'
                    : 'text-[#98A0AD]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Simulated Brand Website + Floating Corner Widget */}
      <div
        className={`relative mx-auto overflow-hidden rounded-3xl border shadow-2xl transition-all duration-300 ${
          deviceFrame === 'mobile' ? 'max-w-[390px]' : 'w-full'
        } ${
          isHarley
            ? 'border-[#111827]/15 bg-[#FCFBF7] text-[#0F172A]'
            : 'border-[#F5F3EE]/14 bg-[#090B0F] text-[#F5F3EE]'
        }`}
      >
        {/* Simulated Brand Website Top Nav */}
        <div
          className={`flex items-center justify-between border-b px-4 py-3 sm:px-6 ${
            isHarley ? 'border-[#111827]/10 bg-white' : 'border-[#F5F3EE]/10 bg-[#0D1016]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg font-serif text-sm font-bold ${
                isHarley
                  ? 'bg-[#0F172A] text-[#D6C3A5]'
                  : 'bg-emerald-400 text-[#060709]'
              }`}
            >
              {preset.businessName.charAt(0)}
            </span>
            <div>
              <p className="text-xs font-semibold">{preset.businessName}</p>
              <p
                className={`font-mono text-[10px] ${
                  isHarley ? 'text-[#64748B]' : 'text-[#8C95A4]'
                }`}
              >
                {cleanDomainLabel}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-4 text-[11px] font-medium opacity-75 sm:flex">
            <span>{isDe ? 'Leistungen' : isFa ? 'خدمات' : 'Services'}</span>
            <span>{isDe ? 'Ordination' : isFa ? 'درباره ما' : 'Practice'}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px]">
              <Phone className="h-3 w-3" />
              {preset.phoneDisplay}
            </span>
          </div>
        </div>

        {/* Simulated Site Content Body with Bottom-Right Live Floating Bubble */}
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className={`relative min-h-[600px] p-5 sm:min-h-[630px] sm:p-8 ${
            isHarley
              ? 'bg-[radial-gradient(circle_at_top_left,rgba(181,144,75,0.12),transparent_55%)]'
              : 'bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.10),transparent_55%)]'
          }`}
        >
          <div className={deviceFrame === 'mobile' ? 'max-w-full' : 'max-w-md'}>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase ${
                isHarley
                  ? 'border-[#B5904B]/40 bg-white text-[#8C6D32]'
                  : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>{pickText(preset.badgeText, language)}</span>
            </span>

            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {preset.businessName}
            </h2>
            <p
              className={`mt-2.5 text-sm leading-relaxed ${
                isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
              }`}
            >
              {pickText(preset.tagline, language)}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setWidgetOpen(true)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isHarley
                    ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                    : 'bg-emerald-400 text-[#060709] hover:bg-emerald-300'
                }`}
              >
                <Bot className="h-4 w-4" />
                <span>
                  {isDe
                    ? 'Live-Empfang im Widget testen ->'
                    : isFa
                      ? 'تست دستیار زنده روی سایت ->'
                      : 'Open Live Site Concierge ->'}
                </span>
              </button>
            </div>

            {/* Simulated Services Grid on Site */}
            <div className="mt-7 grid grid-cols-1 gap-2.5">
              {(preset.pricingOrRoutes || []).slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 ${
                    isHarley
                      ? 'border-[#111827]/10 bg-white/85'
                      : 'border-[#F5F3EE]/10 bg-[#11151C]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">
                      {pickText(item.label, language)}
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isHarley ? 'text-[#8C6D32]' : 'text-emerald-300'
                      }`}
                    >
                      {item.price}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-[11px] ${
                      isHarley ? 'text-[#64748B]' : 'text-[#8C95A4]'
                    }`}
                  >
                    {pickText(item.detail, language)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Floating Corner Launcher / Popup Widget (True Embed Experience) */}
          <div
            className={`absolute right-3 bottom-3 z-20 flex flex-col items-end sm:right-5 sm:bottom-5 ${
              deviceFrame === 'mobile' ? 'left-3' : 'max-w-[400px]'
            }`}
          >
            {widgetOpen ? (
              <div
                className={
                  deviceFrame === 'mobile'
                    ? 'w-full'
                    : 'w-[min(395px,calc(100vw-2rem))]'
                }
              >
                <ChatConversationPanel
                  presetId={presetId}
                  language={language}
                  accessKey={accessKey}
                  showEngineBadge={showEngineBadge}
                  onLanguageChange={onLanguageChange}
                  onOpenStaffDigest={onOpenStaffDigest}
                  compact
                  onClose={() => setWidgetOpen(false)}
                />
              </div>
            ) : (
              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={() => setWidgetOpen(true)}
                  className={`max-w-[250px] rounded-2xl border px-3.5 py-2 text-left text-[11px] shadow-xl transition-transform hover:scale-[1.02] ${
                    isHarley
                      ? 'border-[#B5904B]/40 bg-white text-[#0F172A]'
                      : 'border-emerald-400/35 bg-[#12161E] text-[#F5F3EE]'
                  }`}
                >
                  {isDe
                    ? 'Fragen zu Kassen oder freien Terminen? Gleich hier chatten.'
                    : isFa
                      ? 'سؤال درباره دوره‌ها یا نوبت خالی دارید؟ همین‌جا بپرسید.'
                      : 'Questions about eligibility, fees, or open slots? Ask 24/7.'}
                </button>
                <button
                  type="button"
                  onClick={() => setWidgetOpen(true)}
                  aria-label="Open live site concierge widget"
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-2xl transition-all ${
                    isHarley
                      ? 'border-[#B5904B]/50 bg-[#0F172A] text-white hover:bg-[#1E293B]'
                      : 'border-emerald-400/45 bg-[#0D1214] text-[#F5F3EE] hover:bg-emerald-400 hover:text-[#060709]'
                  }`}
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  <Bot className="h-4 w-4" />
                  <span>{preset.assistantName}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
