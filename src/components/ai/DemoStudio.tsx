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
  Globe,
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
  Wrench,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  pickText,
  PRESET_ORDER,
  PresetId,
} from '../../data/chatbotPresets';
import {
  clearStoredDemoAccessKey,
  DemoSessionAuth,
  getAllLiveLeadCount,
  getAuthorizedSessionForPreset,
  LEADS_UPDATED_EVENT,
  verifyDemoAccessResult,
} from '../../utils/chatClient';
import { ChatConversationPanel } from './ChatConversationPanel';
import { DemoAccessGate } from './DemoAccessGate';
import { EmbedSnippetModal } from './EmbedSnippetModal';
import { OwnerInviteModal } from './OwnerInviteModal';
import { StaffMorningDigest } from './StaffMorningDigest';
import { WebsiteWidgetPreview } from './WebsiteWidgetPreview';

function formatRemainingExpiry(expiresAt: number): string {
  const diffMs = Math.max(0, expiresAt - Date.now());
  const totalHours = Math.ceil(diffMs / 3_600_000);
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const remHours = totalHours % 24;
    return `${days}d ${remHours}h left`;
  }
  return `${totalHours}h left`;
}

interface DemoStudioProps {
  activePreset: PresetId;
  initialLang?: ChatLanguage;
  embedMode?: boolean;
  urlKey?: string;
  initialStudioMode?: boolean;
  onSelectPreset: (presetId: PresetId) => void;
  onExitStudio: () => void;
}

type StudioViewMode = 'customer' | 'website' | 'digest';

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
  const [expiredLink, setExpiredLink] = useState<boolean>(false);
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
      setExpiredLink(false);
      setCheckingKey(false);
      return;
    }

    let cancelled = false;
    setCheckingKey(true);
    void verifyDemoAccessResult(urlKey, activePreset).then((res) => {
      if (cancelled) return;
      setExpiredLink(Boolean(res.expired));
      if (res.auth) {
        setSessionAuth(res.auth);
        if (res.auth.role === 'owner' && initialStudioMode) {
          setShowOwnerSwitcher(true);
        }
        if (typeof window !== 'undefined') {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('key');
          window.history.replaceState({}, '', `${cleanUrl.pathname}${cleanUrl.search}`);
        }
      } else {
        setSessionAuth(res.expired ? null : existing);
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
    } else {
      setLanguage(nextPreset.defaultLanguage);
    }
    setLeadCount(getAllLiveLeadCount(activePreset));
  }, [activePreset, initialLang]);

  useEffect(() => {
    const syncCount = () => setLeadCount(getAllLiveLeadCount(activePreset));
    syncCount();
    window.addEventListener(LEADS_UPDATED_EVENT, syncCount);
    return () => window.removeEventListener(LEADS_UPDATED_EVENT, syncCount);
  }, [activePreset]);

  const secondaryLang = preset.secondaryLanguage ?? 'de';
  const isDe = preset.hasBilingual && language === 'de';
  const isFa = preset.hasBilingual && language === 'fa';
  const isHarley = preset.themeMode === 'harley-ivory';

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
        expiredNotice={expiredLink}
        onUnlocked={(auth) => {
          setExpiredLink(false);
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
      ? (isDe ? preset.bookingUrl.de : isFa ? preset.bookingUrl.fa : preset.bookingUrl.en) ||
        preset.bookingUrl.en
      : null;

  return (
    <div
      className={`relative min-h-screen overflow-x-clip ${
        isHarley ? 'bg-[#FAF8F4] text-[#0F172A]' : 'bg-[#060709] text-[#F5F3EE]'
      }`}
    >
      {!isHarley && (
        <div className="bg-architect-grid pointer-events-none fixed inset-0 opacity-45" />
      )}

      {/* Top Demo Studio Bar (sticky only on desktop so mobile chat card never clips under header) */}
      <header
        className={`relative z-30 border-b backdrop-blur-xl lg:sticky lg:top-0 ${
          isHarley
            ? 'border-[#111827]/10 bg-white/92'
            : 'border-[#F5F3EE]/10 bg-[#060709]/92'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Back + Studio Title */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onExitStudio}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                  isHarley
                    ? 'border-[#111827]/15 bg-[#FAF8F4] text-[#0F172A] hover:border-[#B5904B]'
                    : 'border-[#F5F3EE]/14 bg-[#0B0D11] text-[#CBD2DC] hover:border-emerald-400/45 hover:text-emerald-300'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Portfolio</span>
              </button>
              <div className="hidden sm:block">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
                    }`}
                  >
                    {isOwner ? 'AI Reception Demo Studio' : preset.businessName}
                  </span>
                  {isOwner && (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      Owner Mode
                    </span>
                  )}
                </div>
                <p
                  className={`font-mono text-[10px] ${
                    isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                  }`}
                >
                  {isOwner
                    ? 'Config-Driven JSON Engine · Gemini 2.5 Flash + Instant Fallback'
                    : 'Private AI Receptionist Preview · Built by Bhardwaj Lokesh'}
                </p>
              </div>
            </div>

            {/* Right Controls: Bilingual Toggle + Owner Tools */}
            <div className="flex flex-wrap items-center gap-2">
              {preset.hasBilingual && (
                <div
                  className={`inline-flex items-center rounded-full border p-0.5 font-mono text-xs ${
                    isHarley
                      ? 'border-[#111827]/15 bg-[#FAF8F4]'
                      : 'border-[#F5F3EE]/15 bg-[#0B0D11]'
                  }`}
                  role="group"
                  aria-label="Language switcher"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      language === 'en'
                        ? isHarley
                          ? 'bg-[#0F172A] font-semibold text-white'
                          : 'bg-emerald-400 font-semibold text-[#060709]'
                        : isHarley
                          ? 'text-[#64748B] hover:text-[#0F172A]'
                          : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage(secondaryLang)}
                    className={`rounded-full px-3 py-1 uppercase transition-colors ${
                      language === secondaryLang
                        ? isHarley
                          ? 'bg-[#0F172A] font-semibold text-white'
                          : 'bg-emerald-400 font-semibold text-[#060709]'
                        : isHarley
                          ? 'text-[#64748B] hover:text-[#0F172A]'
                          : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {secondaryLang.toUpperCase()}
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
          <div
            className={`mt-3 flex flex-col gap-2.5 border-t pt-3 md:flex-row md:items-center md:justify-between ${
              isHarley ? 'border-[#111827]/10' : 'border-[#F5F3EE]/8'
            }`}
          >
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
                          ? isHarley
                            ? 'border border-[#B5904B] bg-[#0F172A] font-semibold text-white'
                            : 'border border-emerald-400/50 bg-emerald-400/15 font-semibold text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.16)]'
                          : isHarley
                            ? 'border border-[#111827]/15 bg-[#FAF8F4] text-[#475569] hover:border-[#B5904B]'
                            : 'border border-[#F5F3EE]/12 bg-[#0B0D11] text-[#98A0AD] hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]'
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </nav>
            ) : (
              <div
                className={`flex flex-wrap items-center gap-2 font-mono text-xs ${
                  isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                  }`}
                />
                <span>
                  {activePreset === 'portfolio'
                    ? `Portfolio AI Concierge · ${preset.businessName}`
                    : `Dedicated Client Preview · ${preset.businessName}`}
                </span>
                {sessionAuth?.expiresAt && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${
                      isHarley
                        ? 'border-[#B5904B]/40 bg-[#FAF8F4] text-[#8C6D32]'
                        : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    <Clock className="h-2.5 w-2.5" />
                    <span>7-Day Preview · {formatRemainingExpiry(sessionAuth.expiresAt)}</span>
                  </span>
                )}
              </div>
            )}

            {/* Chat vs Live Website Bubble Preview vs Staff Morning Digest Toggle */}
            <div
              className={`inline-flex w-full items-center rounded-full border p-1 md:w-auto ${
                isHarley
                  ? 'border-[#111827]/15 bg-[#FAF8F4]'
                  : 'border-[#F5F3EE]/14 bg-[#0B0D11]'
              }`}
              role="tablist"
              aria-label="Demo view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'customer'}
                onClick={() => setViewMode('customer')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors sm:px-3.5 sm:text-xs md:flex-initial ${
                  viewMode === 'customer'
                    ? isHarley
                      ? 'bg-[#0F172A] font-semibold text-white'
                      : 'bg-[#F5F3EE] font-semibold text-[#060709]'
                    : isHarley
                      ? 'text-[#475569] hover:text-[#0F172A]'
                      : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Chat</span>
                <span className="hidden sm:inline">
                  {preset.category === 'dental'
                    ? 'Patient View'
                    : preset.category === 'aesthetics'
                      ? 'Delegate & Patient'
                      : 'Customer View'}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'website'}
                onClick={() => setViewMode('website')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors sm:px-3.5 sm:text-xs md:flex-initial ${
                  viewMode === 'website'
                    ? isHarley
                      ? 'bg-[#0F172A] font-semibold text-white'
                      : 'bg-[#F5F3EE] font-semibold text-[#060709]'
                    : isHarley
                      ? 'text-[#475569] hover:text-[#0F172A]'
                      : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">On-Site</span>
                <span className="hidden sm:inline">Live Site Preview</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'digest'}
                onClick={() => setViewMode('digest')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors sm:px-3.5 sm:text-xs md:flex-initial ${
                  viewMode === 'digest'
                    ? isHarley
                      ? 'bg-[#B5904B] font-semibold text-white'
                      : 'bg-emerald-400 font-semibold text-[#060709]'
                    : isHarley
                      ? 'text-[#475569] hover:text-[#0F172A]'
                      : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Digest</span>
                <span className="hidden sm:inline">Staff Morning Digest</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    viewMode === 'digest'
                      ? isHarley
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-[#060709] text-emerald-300'
                      : isHarley
                        ? 'bg-[#0F172A]/10 text-[#0F172A]'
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

      {/* Main Studio Grid OR On-Site Website Floating Preview */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {viewMode === 'website' ? (
          <WebsiteWidgetPreview
            presetId={activePreset}
            language={language}
            accessKey={verifiedKey}
            showEngineBadge={isOwner}
            onLanguageChange={preset.hasBilingual ? setLanguage : undefined}
            onOpenStaffDigest={() => setViewMode('digest')}
          />
        ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Context & Preset Capabilities (appears below chat on mobile for instant interaction) */}
          <aside className="order-2 space-y-5 lg:order-1 lg:col-span-5">
            <div
              dir={isFa ? 'rtl' : 'ltr'}
              className={`rounded-3xl border p-5 sm:p-6 ${
                isHarley
                  ? 'border-[#111827]/12 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.05)]'
                  : 'border-[#F5F3EE]/12 bg-[#0B0D11]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase ${
                      isHarley
                        ? 'border-[#B5904B]/40 bg-[#FAF8F4] text-[#8C6D32]'
                        : 'border-[#F5F3EE]/12 bg-[#12161E]'
                    }`}
                    style={isHarley ? undefined : { color: preset.accentHex }}
                  >
                    <Building2 className="h-3 w-3" />
                    <span>{pickText(preset.categoryLabel, language)}</span>
                  </span>
                  <h1
                    className={`mt-3 text-xl font-bold tracking-tight sm:text-2xl ${
                      isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
                    }`}
                  >
                    {preset.businessName}
                  </h1>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isHarley ? 'text-[#475569]' : 'text-[#A7B0BD]'
                    }`}
                  >
                    {pickText(preset.tagline, language)}
                  </p>
                </div>
              </div>

              <div
                className={`mt-5 space-y-2.5 border-t pt-4 text-xs ${
                  isHarley
                    ? 'border-[#111827]/10 text-[#1E293B]'
                    : 'border-[#F5F3EE]/10 text-[#CBD2DC]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <Clock
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isHarley ? 'text-[#B5904B]' : 'text-emerald-400'
                    }`}
                  />
                  <span>{pickText(preset.openingHours, language)}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isHarley ? 'text-[#0F172A]' : 'text-[#D6C3A5]'
                    }`}
                  />
                  <span>{preset.phoneDisplay}</span>
                </div>
                {preset.emailDisplay && (
                  <div className="flex items-start gap-2.5">
                    <Mail
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'
                      }`}
                    />
                    <span>{preset.emailDisplay}</span>
                  </div>
                )}
              </div>

              {/* Insurance / Pathway Badges */}
              {(preset.insuranceSummary || preset.accessibilityNote) && (
                <div
                  className={`mt-4 space-y-2 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                    isHarley
                      ? 'border-[#111827]/10 bg-[#FAF8F4] text-[#334155]'
                      : 'border-[#F5F3EE]/10 bg-[#080A0E] text-[#B8C0CC]'
                  }`}
                >
                  {preset.insuranceSummary && (
                    <p>
                      <strong className={isHarley ? 'font-semibold text-[#0F172A]' : 'font-semibold text-[#F5F3EE]'}>
                        {isDe ? 'Kassen: ' : isHarley ? '' : 'Insurance: '}
                      </strong>
                      {pickText(preset.insuranceSummary, language)}
                    </p>
                  )}
                  {preset.accessibilityNote && (
                    <p>
                      <strong className={isHarley ? 'font-semibold text-[#0F172A]' : 'font-semibold text-[#F5F3EE]'}>
                        {isDe ? 'Praxis & Zugang: ' : isHarley ? '' : 'Access & Care: '}
                      </strong>
                      {pickText(preset.accessibilityNote, language)}
                    </p>
                  )}
                </div>
              )}

              {/* Routing Action Buttons */}
              {(bookingHref || preset.emergencyUrl) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {bookingHref && (
                    <a
                      href={bookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                        isHarley
                          ? 'border-[#B5904B] bg-[#0F172A] text-white hover:bg-[#1E293B]'
                          : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-400 hover:text-[#060709]'
                      }`}
                    >
                      <CalendarCheck2 className="h-3.5 w-3.5" />
                      <span>
                        {preset.bookingUrl
                          ? pickText(preset.bookingUrl.label, language)
                          : 'Book'}
                      </span>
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
                      <span>{pickText(preset.emergencyUrl.label, language)}</span>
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
                      <span>{pickText(item, language)}</span>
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

            {/* Shahin Dual Pathway Selector (Academy vs Clinic Treatments) */}
            {activePreset === 'shahin' && preset.pricingOrRoutes && (
              <div
                dir={isFa ? 'rtl' : 'ltr'}
                className="rounded-3xl border border-[#111827]/12 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.05)]"
              >
                <p className="flex items-center gap-2 font-mono text-xs font-semibold text-[#8C6D32] uppercase">
                  <Sparkles className="h-4 w-4 text-[#B5904B]" />
                  <span>
                    {isFa ? 'مسیرهای آکادمی و کلینیک هارلی استریت' : 'Academy & Clinic Pathways'}
                  </span>
                </p>
                <div className="mt-3 space-y-2">
                  {preset.pricingOrRoutes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        triggerChatAction(
                          `${pickText(item.label, language)} — ${pickText(item.detail, language)}`,
                          true,
                          `${item.label.en} (${item.price})`
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#111827]/10 bg-[#FAF8F4] p-3 text-left transition-colors hover:border-[#B5904B]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">
                          {pickText(item.label, language)}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#475569]">
                          {item.durationOrCapacity}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#B5904B]/40 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold text-[#8C6D32]">
                        {item.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* US Home Services / Contractor Dispatch Rate Helper */}
            {activePreset === 'contractor' && preset.pricingOrRoutes && (
              <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                <p className="flex items-center gap-2 font-mono text-xs font-semibold text-amber-300 uppercase">
                  <Wrench className="h-4 w-4" />
                  <span>24/7 Trade Rates &amp; Arrival Dispatch</span>
                </p>
                <div className="mt-3 space-y-2">
                  {preset.pricingOrRoutes.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() =>
                        triggerChatAction(
                          `Dispatch ${svc.label.en} (${svc.price})`,
                          true,
                          `${svc.label.en} (${svc.durationOrCapacity}) — ${svc.price}`
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] p-3 text-left transition-colors hover:border-amber-400/40"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#F5F3EE]">
                          {svc.label.en}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#98A0AD]">
                          {svc.durationOrCapacity}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-amber-300">
                        {svc.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Owner Architecture Note vs Client-Facing Value Summary */}
            {isOwner ? (
              <div
                className={`rounded-3xl border p-5 ${
                  isHarley
                    ? 'border-[#111827]/12 bg-white'
                    : 'border-[#F5F3EE]/10 bg-[#0B0D11]/80'
                }`}
              >
                <p className="flex items-center gap-2 font-mono text-[11px] text-emerald-500 uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Owner Architecture Reference</span>
                </p>
                <p className={`mt-2 text-xs leading-relaxed ${isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'}`}>
                  1 single config engine (<code className={isHarley ? 'text-[#0F172A]' : 'text-[#CBD2DC]'}>chatbotPresets.ts</code>) powers
                  every client vertical — backed by Gemini 2.5 Flash (<code className={isHarley ? 'text-[#0F172A]' : 'text-[#CBD2DC]'}>/api/chat</code>),
                  deterministic EN/DE/FA fallback, and live Staff Morning Digest lead capture.
                </p>
              </div>
            ) : (
              <div
                dir={isFa ? 'rtl' : 'ltr'}
                className={`rounded-3xl border p-5 ${
                  isHarley
                    ? 'border-[#111827]/12 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.05)]'
                    : 'border-[#F5F3EE]/10 bg-[#0B0D11]/80'
                }`}
              >
                <p
                  className={`flex items-center gap-2 font-mono text-[11px] uppercase ${
                    isHarley ? 'text-[#8C6D32]' : 'text-emerald-300'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {isDe
                      ? '24/7 Digitaler Empfang'
                      : isFa
                        ? 'پذیرش دیجیتال ۲۴ ساعته'
                        : '24/7 Automated Reception'}
                  </span>
                </p>
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                  }`}
                >
                  {isDe
                    ? `Sofortige Antworten für Patienten & Kunden, 30-Sekunden-Rückruferfassung nach Ordinationsschluss und automatische Morgen-Zusammenfassung für ${preset.businessName}.`
                    : isFa
                      ? `پاسخگویی فوری به متقاضیان آکادمی و بیماران کلینیک، ثبت درخواست تماس ۳۰ ثانیه‌ای و خلاصه صبحگاهی خودکار برای ${preset.businessName}.`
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
        )}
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
            expiringTokens={sessionAuth?.expiringTokens}
            onClose={() => setOwnerInviteModalOpen(false)}
          />
        </>
      )}
    </div>
  );
};
