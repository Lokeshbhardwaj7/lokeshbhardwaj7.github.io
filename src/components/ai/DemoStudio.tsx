import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarCheck2,
  Car,
  Check,
  CheckSquare,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  PRESET_ORDER,
  PresetId,
} from '../../data/chatbotPresets';
import {
  clearStoredDemoAccessKey,
  DemoSessionAuth,
  getAllLiveLeadCount,
  getAuthorizedSessionForPreset,
  LEADS_UPDATED_EVENT,
  verifyDemoAccessKey,
} from '../../utils/chatClient';
import { ChatConversationPanel } from './ChatConversationPanel';
import { DemoAccessGate } from './DemoAccessGate';
import { EmbedSnippetModal } from './EmbedSnippetModal';
import { OwnerInviteModal } from './OwnerInviteModal';
import { StaffMorningDigest } from './StaffMorningDigest';

interface DemoStudioProps {
  activePreset: PresetId;
  initialLang?: ChatLanguage;
  embedMode?: boolean;
  urlKey?: string;
  initialStudioMode?: boolean;
  onSelectPreset: (presetId: PresetId) => void;
  onExitStudio: () => void;
}

type StudioViewMode = 'customer' | 'digest';

export const DemoStudio: React.FC<DemoStudioProps> = ({
  activePreset,
  initialLang,
  embedMode = false,
  urlKey,
  initialStudioMode = false,
  onSelectPreset,
  onExitStudio,
}) => {
  const preset = CHATBOT_PRESETS[activePreset];
  const requiresLock = activePreset !== 'portfolio';

  const [sessionAuth, setSessionAuth] = useState<DemoSessionAuth | null>(() =>
    getAuthorizedSessionForPreset(activePreset)
  );
  const [checkingKey, setCheckingKey] = useState<boolean>(
    () => requiresLock && Boolean(urlKey)
  );
  const [showOwnerSwitcher, setShowOwnerSwitcher] = useState<boolean>(
    () => initialStudioMode
  );
  const [ownerInviteModalOpen, setOwnerInviteModalOpen] = useState(false);

  const isOwner =
    sessionAuth?.role === 'owner' && sessionAuth.allowedPreset === '*';
  const isUnlocked = !requiresLock || Boolean(sessionAuth);
  const verifiedKey = sessionAuth?.key || '';

  const [language, setLanguage] = useState<ChatLanguage>(
    initialLang ?? preset.defaultLanguage
  );
  const [viewMode, setViewMode] = useState<StudioViewMode>('customer');
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [copiedDemoUrl, setCopiedDemoUrl] = useState(false);
  const [leadCount, setLeadCount] = useState<number>(() =>
    getAllLiveLeadCount(activePreset)
  );
  const [externalTrigger, setExternalTrigger] = useState<{
    id: number;
    text: string;
    openCallback?: boolean;
    prefillInquiry?: string;
  } | null>(null);

  // Chauffeur quick route/vehicle state
  const [selectedRouteId, setSelectedRouteId] = useState<string>('dxb-sclass');

  // Verify URL ?key=... or existing scoped session auth for activePreset
  useEffect(() => {
    const existing = getAuthorizedSessionForPreset(activePreset);
    if (!urlKey) {
      setSessionAuth(existing);
      setCheckingKey(false);
      return;
    }

    let cancelled = false;
    setCheckingKey(true);
    void verifyDemoAccessKey(urlKey, activePreset).then((auth) => {
      if (cancelled) return;
      if (auth) {
        setSessionAuth(auth);
        if (auth.role === 'owner' && initialStudioMode) {
          setShowOwnerSwitcher(true);
        }
        if (typeof window !== 'undefined') {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('key');
          window.history.replaceState({}, '', `${cleanUrl.pathname}${cleanUrl.search}`);
        }
      } else {
        setSessionAuth(existing);
      }
      setCheckingKey(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activePreset, initialStudioMode, urlKey]);

  // Reset language gracefully when changing between bilingual and EN-only presets
  useEffect(() => {
    const nextPreset = CHATBOT_PRESETS[activePreset];
    if (!nextPreset.hasBilingual) {
      setLanguage('en');
    } else if (initialLang) {
      setLanguage(initialLang);
    }
    setLeadCount(getAllLiveLeadCount(activePreset));
  }, [activePreset, initialLang]);

  useEffect(() => {
    const syncCount = () => setLeadCount(getAllLiveLeadCount(activePreset));
    syncCount();
    window.addEventListener(LEADS_UPDATED_EVENT, syncCount);
    return () => window.removeEventListener(LEADS_UPDATED_EVENT, syncCount);
  }, [activePreset]);

  const isDe = preset.hasBilingual && language === 'de';

  const selectedChauffeurOption = useMemo(() => {
    if (activePreset !== 'chauffeur' || !preset.pricingOrRoutes) return null;
    return (
      preset.pricingOrRoutes.find((r) => r.id === selectedRouteId) ??
      preset.pricingOrRoutes[0]
    );
  }, [activePreset, preset.pricingOrRoutes, selectedRouteId]);

  const handleCopyDemoLink = async () => {
    if (typeof window === 'undefined' || !isOwner) return;
    const scopedToken =
      activePreset === 'portfolio'
        ? ''
        : sessionAuth?.clientTokens?.[activePreset] || '';
    const keyParam = scopedToken ? `&key=${encodeURIComponent(scopedToken)}` : '';
    const shareUrl = `${window.location.origin}${window.location.pathname}?demo=${activePreset}${keyParam}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedDemoUrl(true);
      window.setTimeout(() => setCopiedDemoUrl(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (requiresLock && !isUnlocked) {
    return (
      <DemoAccessGate
        presetId={activePreset}
        checkingInitial={checkingKey}
        onUnlocked={(auth) => {
          setSessionAuth(auth);
          if (auth.role === 'owner') {
            setShowOwnerSwitcher(true);
          }
        }}
        onExitStudio={onExitStudio}
      />
    );
  }

  const triggerChatAction = (
    text: string,
    openCallback = false,
    prefillInquiry?: string
  ) => {
    setViewMode('customer');
    setExternalTrigger({
      id: Date.now(),
      text,
      openCallback,
      prefillInquiry,
    });
  };

  // Pure iframe embed mode (?demo=...&embed=1)
  if (embedMode) {
    return (
      <div className="min-h-screen bg-[#060709] p-2">
        <ChatConversationPanel
          presetId={activePreset}
          language={language}
          accessKey={verifiedKey}
          onLanguageChange={preset.hasBilingual ? setLanguage : undefined}
          compact
        />
      </div>
    );
  }

  const bookingHref =
    preset.bookingUrl && preset.bookingUrl.en !== '#quick-callback'
      ? isDe
        ? preset.bookingUrl.de
        : preset.bookingUrl.en
      : null;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#060709] text-[#F5F3EE]">
      <div className="bg-architect-grid pointer-events-none fixed inset-0 opacity-45" />

      {/* Top Demo Studio Bar */}
      <header className="sticky top-0 z-30 border-b border-[#F5F3EE]/10 bg-[#060709]/92 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Back + Studio Title */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onExitStudio}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/14 bg-[#0B0D11] px-3 py-1.5 font-mono text-xs text-[#CBD2DC] transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Portfolio</span>
              </button>
              <div className="hidden sm:block">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#F5F3EE]">
                    {isOwner ? 'AI Reception Demo Studio' : preset.businessName}
                  </span>
                  {isOwner && (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      Owner Mode
                    </span>
                  )}
                </div>
                <p className="font-mono text-[10px] text-[#98A0AD]">
                  {isOwner
                    ? 'Config-Driven JSON Engine · Gemini 2.5 Flash + Instant Fallback'
                    : 'Private AI Receptionist Preview · Built by Bhardwaj Lokesh'}
                </p>
              </div>
            </div>

            {/* Right Controls: EN/DE Toggle + Copy URL + 1-Line Embed */}
            <div className="flex flex-wrap items-center gap-2">
              {preset.hasBilingual && (
                <div
                  className="inline-flex items-center rounded-full border border-[#F5F3EE]/15 bg-[#0B0D11] p-0.5 font-mono text-xs"
                  role="group"
                  aria-label="Language switcher"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      language === 'en'
                        ? 'bg-emerald-400 font-semibold text-[#060709]'
                        : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('de')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      language === 'de'
                        ? 'bg-emerald-400 font-semibold text-[#060709]'
                        : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                  >
                    DE
                  </button>
                </div>
              )}

              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyDemoLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/14 bg-[#0B0D11] px-3 py-1.5 font-mono text-xs text-[#CBD2DC] transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
                    title="Copy scoped private client invite link"
                  >
                    {copiedDemoUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Client Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Copy Client Link</span>
                        <span className="sm:hidden">Invite</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOwnerInviteModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/14 bg-[#0B0D11] px-3 py-1.5 font-mono text-xs text-[#D6C3A5] transition-colors hover:border-[#D6C3A5]/45"
                    title="View all isolated client links"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">All Client Links</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowOwnerSwitcher((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                      showOwnerSwitcher
                        ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-[#F5F3EE]/14 bg-[#0B0D11] text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                    title="Toggle Owner Vault Switcher"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Owner Vault</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearStoredDemoAccessKey();
                      setSessionAuth(null);
                      setShowOwnerSwitcher(false);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F3EE]/14 bg-[#0B0D11] text-[#98A0AD] transition-colors hover:border-rose-400/40 hover:text-rose-300"
                    title="Lock Preview"
                    aria-label="Lock Preview"
                  >
                    <Lock className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmbedModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F3EE] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#060709] transition-colors hover:bg-emerald-300"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>1-Line Embed</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Industry / Client Switcher Bar (STRICTLY Owner Vault only; never visible to clients or public) */}
          <div className="mt-3 flex flex-col gap-2.5 border-t border-[#F5F3EE]/8 pt-3 md:flex-row md:items-center md:justify-between">
            {isOwner && showOwnerSwitcher ? (
              <nav
                aria-label="Client demo presets"
                className="no-scrollbar flex gap-1.5 overflow-x-auto"
              >
                {PRESET_ORDER.map((id) => {
                  const item = CHATBOT_PRESETS[id];
                  const active = id === activePreset;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectPreset(id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 font-mono text-xs transition-all ${
                        active
                          ? 'border border-emerald-400/50 bg-emerald-400/15 font-semibold text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.16)]'
                          : 'border border-[#F5F3EE]/12 bg-[#0B0D11] text-[#98A0AD] hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]'
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </nav>
            ) : (
              <div className="flex items-center gap-2 font-mono text-xs text-[#98A0AD]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>
                  {activePreset === 'portfolio'
                    ? `Portfolio AI Concierge · ${preset.businessName}`
                    : `Dedicated Client Preview · ${preset.businessName}`}
                </span>
              </div>
            )}

            {/* Patient/Customer View vs Staff Morning Digest Toggle */}
            <div
              className="inline-flex w-full items-center rounded-full border border-[#F5F3EE]/14 bg-[#0B0D11] p-1 md:w-auto"
              role="tablist"
              aria-label="Demo view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'customer'}
                onClick={() => setViewMode('customer')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors sm:px-3.5 sm:text-xs md:flex-initial ${
                  viewMode === 'customer'
                    ? 'bg-[#F5F3EE] font-semibold text-[#060709]'
                    : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {preset.category === 'dental'
                    ? 'Patient View'
                    : 'Customer View'}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'digest'}
                onClick={() => setViewMode('digest')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors sm:px-3.5 sm:text-xs md:flex-initial ${
                  viewMode === 'digest'
                    ? 'bg-emerald-400 font-semibold text-[#060709]'
                    : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span>Staff Morning Digest</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    viewMode === 'digest'
                      ? 'bg-[#060709] text-emerald-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {leadCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Studio Grid */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Context & Preset Capabilities (appears below chat on mobile for instant interaction) */}
          <aside className="order-2 space-y-5 lg:order-1 lg:col-span-5">
            <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/12 bg-[#12161E] px-2.5 py-1 font-mono text-[10px] uppercase"
                    style={{ color: preset.accentHex }}
                  >
                    <Building2 className="h-3 w-3" />
                    <span>{preset.categoryLabel[language]}</span>
                  </span>
                  <h1 className="mt-3 text-xl font-bold tracking-tight text-[#F5F3EE] sm:text-2xl">
                    {preset.businessName}
                  </h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A7B0BD]">
                    {preset.tagline[language]}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-[#F5F3EE]/10 pt-4 text-xs text-[#CBD2DC]">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{preset.openingHours[language]}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D6C3A5]" />
                  <span>{preset.phoneDisplay}</span>
                </div>
                {preset.emailDisplay && (
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A0AD]" />
                    <span>{preset.emailDisplay}</span>
                  </div>
                )}
              </div>

              {/* Insurance / Accessibility Badges for Dental Presets */}
              {(preset.insuranceSummary || preset.accessibilityNote) && (
                <div className="mt-4 space-y-2 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] p-3.5 text-xs leading-relaxed text-[#B8C0CC]">
                  {preset.insuranceSummary && (
                    <p>
                      <strong className="font-semibold text-[#F5F3EE]">
                        {isDe ? 'Kassen: ' : 'Insurance: '}
                      </strong>
                      {preset.insuranceSummary[language]}
                    </p>
                  )}
                  {preset.accessibilityNote && (
                    <p>
                      <strong className="font-semibold text-[#F5F3EE]">
                        {isDe ? 'Praxis & Zugang: ' : 'Access & Care: '}
                      </strong>
                      {preset.accessibilityNote[language]}
                    </p>
                  )}
                </div>
              )}

              {/* Routing Action Buttons (Softdent / Calendly / Emergency) */}
              {(bookingHref || preset.emergencyUrl) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {bookingHref && (
                    <a
                      href={bookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400 hover:text-[#060709]"
                    >
                      <CalendarCheck2 className="h-3.5 w-3.5" />
                      <span>{preset.bookingUrl?.label[language]}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {preset.emergencyUrl && (
                    <a
                      href={preset.emergencyUrl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-400 hover:text-[#060709]"
                    >
                      <span>{preset.emergencyUrl.label[language]}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Preset-Specific Interactive Helper Module */}
            {preset.preVisitChecklist && (
              <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold text-sky-300 uppercase">
                    <CheckSquare className="h-4 w-4" />
                    <span>
                      {isDe
                        ? 'Erstbesuch: E-Card & Anamnesebogen'
                        : 'Pre-Visit E-Card & Anamnesebogen Helper'}
                    </span>
                  </p>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-[#CBD2DC]">
                  {preset.preVisitChecklist.map((item) => (
                    <li key={item.en} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{item[language]}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    triggerChatAction(
                      isDe
                        ? 'Was muss ich zum Erstbesuch mitbringen (E-Card, Anamnesebogen, 3Shape)?'
                        : 'Walk me through the E-Card, Anamnesebogen & 3Shape scan prep for my first visit.'
                    )
                  }
                  className="mt-4 w-full rounded-xl border border-sky-400/35 bg-sky-500/10 px-3 py-2 font-mono text-xs font-medium text-sky-200 transition-colors hover:bg-sky-400 hover:text-[#060709]"
                >
                  {isDe ? 'Checkliste im Chat erklären →' : 'Ask Assistant About Pre-Visit Prep →'}
                </button>
              </div>
            )}

            {/* Salon Menu & Stylist Slot Helper */}
            {activePreset === 'salon' && preset.pricingOrRoutes && (
              <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                <p className="flex items-center gap-2 font-mono text-xs font-semibold text-pink-300 uppercase">
                  <Scissors className="h-4 w-4" />
                  <span>Interactive Menu &amp; Live Stylist Slots</span>
                </p>
                <div className="mt-3 space-y-2">
                  {preset.pricingOrRoutes.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() =>
                        triggerChatAction(
                          `I'd like to book ${svc.label.en} (${svc.price})`,
                          true,
                          `${svc.label.en} (${svc.durationOrCapacity})`
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] p-3 text-left transition-colors hover:border-pink-400/40"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#F5F3EE]">
                          {svc.label.en}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#98A0AD]">
                          {svc.durationOrCapacity}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-pink-300">
                        {svc.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chauffeur Instant Route / Vehicle Quote Helper */}
            {activePreset === 'chauffeur' &&
              preset.pricingOrRoutes &&
              selectedChauffeurOption && (
                <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                  <p className="flex items-center gap-2 font-mono text-xs font-semibold text-amber-300 uppercase">
                    <Car className="h-4 w-4" />
                    <span>Instant Route &amp; Vehicle Quote Helper</span>
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {preset.pricingOrRoutes.map((opt) => {
                      const active = opt.id === selectedChauffeurOption.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedRouteId(opt.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-amber-400/55 bg-amber-500/12'
                              : 'border-[#F5F3EE]/10 bg-[#080A0E] hover:border-[#F5F3EE]/25'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#F5F3EE]">
                              {opt.label.en}
                            </p>
                            <p className="font-mono text-[10px] text-[#98A0AD]">
                              {opt.durationOrCapacity}
                            </p>
                          </div>
                          <span className="font-mono text-xs font-bold text-amber-300">
                            {opt.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 rounded-xl border border-amber-400/25 bg-[#080A0E] p-3">
                    <p className="text-xs text-[#CBD2DC]">
                      {selectedChauffeurOption.detail.en}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        triggerChatAction(
                          `Quote & book: ${selectedChauffeurOption.label.en} (${selectedChauffeurOption.price})`,
                          true,
                          `${selectedChauffeurOption.label.en} — Est. ${selectedChauffeurOption.price}`
                        )
                      }
                      className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 font-mono text-xs font-semibold text-[#060709] hover:bg-amber-300"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Book Quote via WhatsApp / Callback</span>
                    </button>
                  </div>
                </div>
              )}

            {/* Owner Architecture Note vs Client-Facing Value Summary */}
            {isOwner ? (
              <div className="rounded-3xl border border-[#F5F3EE]/10 bg-[#0B0D11]/80 p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] text-emerald-300 uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Owner Architecture Reference</span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#98A0AD]">
                  1 single config engine (<code className="text-[#CBD2DC]">chatbotPresets.ts</code>) powers
                  every client vertical — backed by Gemini 2.5 Flash (<code className="text-[#CBD2DC]">/api/chat</code>),
                  deterministic EN/DE fallback, and live Staff Morning Digest lead capture.
                </p>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#F5F3EE]/10 bg-[#0B0D11]/80 p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] text-emerald-300 uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {isDe ? '24/7 Digitaler Empfang' : '24/7 Automated Reception'}
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#98A0AD]">
                  {isDe
                    ? `Sofortige Antworten für Patienten & Kunden, 30-Sekunden-Rückruferfassung nach Ordinationsschluss und automatische Morgen-Zusammenfassung für ${preset.businessName}.`
                    : `Instant visitor answers, 30-second after-hours callback capture, and automated morning reception summaries — tailored for ${preset.businessName}.`}
                </p>
              </div>
            )}
          </aside>

          {/* Right Interactive Stage: Chat OR Staff Morning Digest */}
          <section className="order-1 lg:order-2 lg:col-span-7">
            {viewMode === 'customer' ? (
              <ChatConversationPanel
                presetId={activePreset}
                language={language}
                accessKey={verifiedKey}
                showEngineBadge={isOwner}
                onLanguageChange={preset.hasBilingual ? setLanguage : undefined}
                onOpenStaffDigest={() => setViewMode('digest')}
                externalPromptTrigger={externalTrigger}
              />
            ) : (
              <StaffMorningDigest
                presetId={activePreset}
                language={language}
                isOwner={isOwner}
                onSwitchToCustomerView={() => setViewMode('customer')}
              />
            )}
          </section>
        </div>
      </main>

      {isOwner && (
        <>
          <EmbedSnippetModal
            open={embedModalOpen}
            presetId={activePreset}
            language={language}
            onClose={() => setEmbedModalOpen(false)}
          />

          <OwnerInviteModal
            open={ownerInviteModalOpen}
            clientTokens={sessionAuth?.clientTokens}
            onClose={() => setOwnerInviteModalOpen(false)}
          />
        </>
      )}
    </div>
  );
};
