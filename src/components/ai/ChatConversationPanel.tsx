import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Languages,
  PhoneCall,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  PresetId,
  PresetQuickChip,
} from '../../data/chatbotPresets';
import {
  HistoryTurn,
  sendChatMessage,
  submitLeadCallback,
} from '../../utils/chatClient';
import { AssistantLink } from '../../utils/chatbotFallback';
import { getSmartFollowUpChips } from '../../utils/smartChips';

export interface ChatUIEntry {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: 'gemini' | 'fallback';
  links?: AssistantLink[];
}

interface ChatConversationPanelProps {
  presetId: PresetId;
  language: ChatLanguage;
  accessKey?: string;
  showEngineBadge?: boolean;
  onLanguageChange?: (lang: ChatLanguage) => void;
  onSwitchToDemos?: () => void;
  onOpenStaffDigest?: () => void;
  onClose?: () => void;
  compact?: boolean;
  externalPromptTrigger?: { id: number; text: string; openCallback?: boolean; prefillInquiry?: string } | null;
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return (
              <strong key={segIdx} className="font-semibold text-[#F5F3EE]">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ChatConversationPanel: React.FC<ChatConversationPanelProps> = ({
  presetId,
  language,
  accessKey,
  showEngineBadge = false,
  onLanguageChange,
  onSwitchToDemos,
  onOpenStaffDigest,
  onClose,
  compact = false,
  externalPromptTrigger,
}) => {
  const preset = CHATBOT_PRESETS[presetId];
  const isDe = preset.hasBilingual && language === 'de';

  const [messages, setMessages] = useState<ChatUIEntry[]>(() => [
    {
      id: `greet-${presetId}-${language}`,
      role: 'assistant',
      content: preset.greeting[language],
      timestamp: formatNowTime(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lastEngine, setLastEngine] = useState<'gemini' | 'fallback' | null>(null);
  const [suggestedChips, setSuggestedChips] = useState<PresetQuickChip[]>(
    () => preset.quickChips
  );

  // 30-Second Quick Callback Form state
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [cbName, setCbName] = useState('');
  const [cbPhone, setCbPhone] = useState('');
  const [cbInquiry, setCbInquiry] = useState('');
  const [cbSubmitting, setCbSubmitting] = useState(false);
  const [cbSubmittedNote, setCbSubmittedNote] = useState<string | null>(null);
  const [cbError, setCbError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset conversation cleanly when preset or language changes
  useEffect(() => {
    const activePreset = CHATBOT_PRESETS[presetId];
    setMessages([
      {
        id: `greet-${presetId}-${language}-${Date.now()}`,
        role: 'assistant',
        content: activePreset.greeting[language],
        timestamp: formatNowTime(),
      },
    ]);
    setShowCallbackForm(false);
    setCbSubmittedNote(null);
    setCbError(null);
    setLastEngine(null);
    setSuggestedChips(activePreset.quickChips);
  }, [presetId, language]);

  // Auto-scroll chat feed to latest entry
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping, showCallbackForm]);

  const dispatchMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userEntry: ChatUIEntry = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatNowTime(),
    };

    const historyTurns: HistoryTurn[] = messages
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userEntry]);
    setInputValue('');
    setIsTyping(true);

    const reply = await sendChatMessage({
      presetId,
      message: trimmed,
      language,
      history: historyTurns,
      accessKey,
    });

    setLastEngine(reply.source);
    setMessages((prev) => [
      ...prev,
      {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: reply.text,
        timestamp: formatNowTime(),
        source: reply.source,
        links: reply.links,
      },
    ]);
    setIsTyping(false);

    const askedTexts = [
      ...messages.filter((m) => m.role === 'user').map((m) => m.content),
      trimmed,
    ];
    setSuggestedChips(
      getSmartFollowUpChips(presetId, trimmed, reply.text, language, askedTexts)
    );

    if (reply.openCallbackForm) {
      setShowCallbackForm(true);
      if (!cbInquiry.trim()) {
        setCbInquiry(trimmed);
      }
    }
  };

  // Handle external triggers (e.g., clicking a route/service card in Demo Studio)
  useEffect(() => {
    if (!externalPromptTrigger) return;
    if (externalPromptTrigger.openCallback) {
      setShowCallbackForm(true);
      if (externalPromptTrigger.prefillInquiry) {
        setCbInquiry(externalPromptTrigger.prefillInquiry);
      }
      return;
    }
    if (externalPromptTrigger.text) {
      void dispatchMessage(externalPromptTrigger.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPromptTrigger?.id]);

  const handleChipClick = (chip: PresetQuickChip) => {
    if (chip.action === 'callback') {
      setShowCallbackForm(true);
    }
    void dispatchMessage(chip.prompt[language]);
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCbError(null);

    if (!cbName.trim() || !cbPhone.trim() || !cbInquiry.trim()) {
      setCbError(
        isDe
          ? 'Bitte Name, Telefonnummer und kurzes Anliegen ausfüllen.'
          : 'Please complete your name, phone/WhatsApp, and short inquiry.'
      );
      return;
    }

    setCbSubmitting(true);
    const { lead, webhookSent } = await submitLeadCallback({
      presetId,
      name: cbName,
      phone: cbPhone,
      inquiry: cbInquiry,
      preferredLang: language,
    });
    setCbSubmitting(false);
    setShowCallbackForm(false);
    setCbName('');
    setCbPhone('');
    setCbInquiry('');

    const confirmSummary = isDe
      ? `Rückrufanfrage erfasst (${lead.timestamp}) für **${lead.name}** (${lead.phone}). Unser Team sieht Ihre Anfrage sofort im **Staff Morning Digest**${webhookSent ? ' und per E-Mail-Benachrichtigung' : ''}.`
      : `Callback captured (${lead.timestamp}) for **${lead.name}** (${lead.phone}). This lead is now live inside the **Staff Morning Digest**${webhookSent ? ' and synced to reception' : ''}.`;

    setCbSubmittedNote(lead.id);
    setMessages((prev) => [
      ...prev,
      {
        id: `cb-confirm-${Date.now()}`,
        role: 'assistant',
        content: confirmSummary,
        timestamp: formatNowTime(),
      },
    ]);
  };

  const bookingHref =
    preset.bookingUrl && preset.bookingUrl.en !== '#quick-callback'
      ? isDe
        ? preset.bookingUrl.de
        : preset.bookingUrl.en
      : null;

  return (
    <div
      data-lenis-prevent="true"
      className={`flex flex-col overflow-hidden rounded-3xl border border-[#F5F3EE]/14 bg-[#0B0D11] shadow-[0_24px_80px_rgba(0,0,0,0.65)] ${
        compact
          ? 'h-[min(590px,calc(100dvh-110px))]'
          : 'h-[min(640px,calc(100dvh-235px))] min-h-[440px] lg:h-[min(680px,calc(100vh-170px))] lg:min-h-[520px]'
      }`}
    >
      {/* Header */}
      <div className="shrink-0 border-b border-[#F5F3EE]/10 bg-[#080A0E] px-4 py-3.5 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F5F3EE]/15 bg-[#12161E]"
              style={{ color: preset.accentHex }}
            >
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-[#F5F3EE]">
                  {preset.assistantName}
                </h3>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {showEngineBadge && lastEngine === 'gemini' ? 'Gemini 2.5' : 'Online'}
                </span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[#98A0AD]">
                {preset.businessName} · {preset.location}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {preset.hasBilingual && onLanguageChange && (
              <div
                className="inline-flex items-center rounded-lg border border-[#F5F3EE]/12 bg-[#12161E] p-0.5 font-mono text-[11px]"
                role="group"
                aria-label="Toggle language"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`rounded-md px-2 py-1 transition-colors ${
                    language === 'en'
                      ? 'bg-emerald-400 font-semibold text-[#060709]'
                      : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('de')}
                  className={`rounded-md px-2 py-1 transition-colors ${
                    language === 'de'
                      ? 'bg-emerald-400 font-semibold text-[#060709]'
                      : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                  }`}
                >
                  DE
                </button>
              </div>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] transition-colors hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]"
                aria-label="Close AI Assistant"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-bar actions: 30s Callback + Direct Booking / Demo Switcher */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowCallbackForm((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                showCallbackForm
                  ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              <PhoneCall className="h-3 w-3 text-emerald-400" />
              <span>{isDe ? '30s Rückruf' : '30s Callback'}</span>
            </button>

            {bookingHref && (
              <a
                href={bookingHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#F5F3EE]/12 bg-[#12161E] px-2.5 py-1 font-mono text-[10px] text-[#D6C3A5] transition-colors hover:border-[#D6C3A5]/45"
              >
                <CalendarCheck2 className="h-3 w-3" />
                <span>{preset.bookingUrl?.platform}</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </div>

          {onSwitchToDemos && (
            <button
              type="button"
              onClick={onSwitchToDemos}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-300 transition-colors hover:bg-emerald-400 hover:text-[#060709]"
            >
              <Sparkles className="h-3 w-3" />
              <span>Test Live Client Demos</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Message Stream (Lenis prevented) */}
      <div
        ref={scrollRef}
        data-lenis-prevent="true"
        className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
      >
        {/* Clinical Guardrail Notice for Dental Clinics */}
        {preset.guardrailsNote && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-3 py-2 text-[11px] leading-relaxed text-amber-200/90">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>{preset.guardrailsNote[language]}</span>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                  isUser
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#D6C3A5]'
                }`}
              >
                {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </span>

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  isUser
                    ? 'rounded-tr-sm bg-[#F5F3EE] font-medium text-[#060709]'
                    : 'rounded-tl-sm border border-[#F5F3EE]/10 bg-[#12161E] text-[#D1D7E0]'
                }`}
              >
                <div>{renderFormattedText(msg.content)}</div>

                {msg.links && msg.links.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#F5F3EE]/10 pt-2">
                    {msg.links.map((link) => (
                      <a
                        key={link.url + link.label}
                        href={link.url}
                        target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                        rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300 transition-colors hover:bg-emerald-400 hover:text-[#060709]"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                )}

                <div
                  className={`mt-1.5 flex items-center gap-1.5 font-mono text-[10px] ${
                    isUser ? 'text-[#060709]/60' : 'text-[#666F7D]'
                  }`}
                >
                  <Clock className="h-2.5 w-2.5" />
                  <span>{msg.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#F5F3EE]/12 bg-[#12161E] text-[#D6C3A5]">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#F5F3EE]/10 bg-[#12161E] px-4 py-2.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400" />
            </div>
          </div>
        )}

        {/* Inline 30-Second Quick Callback Capture Card */}
        {showCallbackForm && (
          <form
            onSubmit={handleCallbackSubmit}
            className="rounded-2xl border border-emerald-400/30 bg-[#0D1218] p-3.5 shadow-lg"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                  {preset.callbackTitle[language]}
                </p>
                <p className="mt-0.5 text-xs text-[#98A0AD]">
                  {preset.callbackSubtitle[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCallbackForm(false)}
                className="rounded-md p-1 text-[#98A0AD] hover:text-[#F5F3EE]"
                aria-label="Hide callback form"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={cbName}
                  onChange={(e) => setCbName(e.target.value)}
                  placeholder={isDe ? 'Ihr Name *' : 'Your Name *'}
                  aria-label="Your Name"
                  className="w-full rounded-xl border border-[#F5F3EE]/12 bg-[#060709] px-3 py-2 text-xs text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60 focus:outline-none"
                />
                <input
                  type="tel"
                  value={cbPhone}
                  onChange={(e) => setCbPhone(e.target.value)}
                  placeholder={isDe ? 'Telefon / WhatsApp *' : 'Phone / WhatsApp *'}
                  aria-label="Phone or WhatsApp"
                  className="w-full rounded-xl border border-[#F5F3EE]/12 bg-[#060709] px-3 py-2 text-xs text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60 focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={cbInquiry}
                onChange={(e) => setCbInquiry(e.target.value)}
                placeholder={preset.callbackPlaceholder[language]}
                aria-label="Inquiry details"
                className="w-full rounded-xl border border-[#F5F3EE]/12 bg-[#060709] px-3 py-2 text-xs text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60 focus:outline-none"
              />

              {cbError && <p className="text-[11px] text-rose-300">{cbError}</p>}

              <button
                type="submit"
                disabled={cbSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-semibold text-[#060709] transition-colors hover:bg-emerald-300 disabled:opacity-60"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>
                  {cbSubmitting
                    ? isDe
                      ? 'Wird gespeichert...'
                      : 'Capturing Lead...'
                    : isDe
                      ? 'Rückruf jetzt anfordern'
                      : 'Send 30-Second Callback Request'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Quick link to inspect newly logged lead in Staff Morning Digest */}
        {cbSubmittedNote && onOpenStaffDigest && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                {isDe ? 'Im Morgen-Briefing für das Team sichtbar!' : 'Logged live in Morning Digest!'}
              </span>
            </span>
            <button
              type="button"
              onClick={onOpenStaffDigest}
              className="shrink-0 rounded-lg bg-[#F5F3EE] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#060709] hover:bg-emerald-300"
            >
              {isDe ? 'Team-Ansicht öffnen →' : 'View Staff Digest →'}
            </button>
          </div>
        )}
      </div>

      {/* Quick Chips + Input Bar */}
      <div className="shrink-0 border-t border-[#F5F3EE]/10 bg-[#080A0E] px-4 pt-2.5 pb-3.5 sm:px-5">
        <div
          data-lenis-prevent="true"
          className="no-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5"
        >
          {suggestedChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleChipClick(chip)}
              disabled={isTyping}
              className="shrink-0 rounded-full border border-[#F5F3EE]/14 bg-[#12161E] px-3 py-1 text-[11px] font-medium text-[#CBD2DC] transition-colors hover:border-emerald-400/45 hover:text-emerald-300 disabled:opacity-50"
            >
              {chip.label[language]}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void dispatchMessage(inputValue);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isDe
                  ? 'Frage stellen (Kassen, Zeiten, Termin)...'
                  : `Ask ${preset.shortLabel} anything...`
              }
              aria-label="Chat message input"
              className="w-full rounded-xl border border-[#F5F3EE]/14 bg-[#060709] py-2.5 pr-9 pl-3.5 text-xs text-[#F5F3EE] placeholder-[#666F7D] transition-colors focus:border-emerald-400/55 focus:outline-none sm:text-[13px]"
            />
            {preset.hasBilingual && (
              <Languages
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#666F7D]"
              />
            )}
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3EE] text-[#060709] transition-colors hover:bg-emerald-300 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
