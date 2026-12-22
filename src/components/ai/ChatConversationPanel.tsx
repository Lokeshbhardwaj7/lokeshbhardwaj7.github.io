import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Languages,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  pickText,
  PresetId,
  PresetQuickChip,
} from '../../data/chatbotPresets';
import {
  HistoryTurn,
  streamChatMessage,
  submitLeadCallback,
} from '../../utils/chatClient';
import { AssistantLink } from '../../utils/chatbotFallback';
import { getSmartFollowUpChips } from '../../utils/smartChips';
import { InteractiveQualifierCard } from './InteractiveQualifierCard';
import { LiveSlotPickerCard } from './LiveSlotPickerCard';

interface BrowserSpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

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

function renderFormattedText(text: string, isLight = false): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return (
              <strong
                key={segIdx}
                className={`font-semibold ${isLight ? 'text-[#0F172A]' : 'text-[#F5F3EE]'}`}
              >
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
  const secondaryLang = preset.secondaryLanguage ?? 'de';
  const isDe = preset.hasBilingual && language === 'de';
  const isFa = preset.hasBilingual && language === 'fa';
  const isHarley = preset.themeMode === 'harley-ivory';

  const [messages, setMessages] = useState<ChatUIEntry[]>(() => [
    {
      id: `greet-${presetId}-${language}`,
      role: 'assistant',
      content: pickText(preset.greeting, language),
      timestamp: formatNowTime(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [showQualifierCard, setShowQualifierCard] = useState(false);
  const [showSlotsCard, setShowSlotsCard] = useState(false);
  const [lastEngine, setLastEngine] = useState<'gemini' | 'fallback' | null>(null);
  const [suggestedChips, setSuggestedChips] = useState<PresetQuickChip[]>(
    () => preset.quickChips
  );

  // Voice Input (Web Speech API, ₹0 zero-cost browser native)
  const [speechSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // 30-Second Quick Callback Form state
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [cbName, setCbName] = useState('');
  const [cbPhone, setCbPhone] = useState('');
  const [cbInquiry, setCbInquiry] = useState('');
  const [cbSubmitting, setCbSubmitting] = useState(false);
  const [cbSubmittedNote, setCbSubmittedNote] = useState<string | null>(null);
  const [cbError, setCbError] = useState<string | null>(null);
  const [waCopied, setWaCopied] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset conversation cleanly when preset or language changes
  useEffect(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    const activePreset = CHATBOT_PRESETS[presetId];
    setMessages([
      {
        id: `greet-${presetId}-${language}-${Date.now()}`,
        role: 'assistant',
        content: pickText(activePreset.greeting, language),
        timestamp: formatNowTime(),
      },
    ]);
    setShowCallbackForm(false);
    setShowQualifierCard(false);
    setShowSlotsCard(false);
    setStreamingMsgId(null);
    setCbSubmittedNote(null);
    setCbError(null);
    setLastEngine(null);
    setSuggestedChips(activePreset.quickChips);
  }, [presetId, language]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Auto-scroll chat feed to latest entry
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping, showCallbackForm, showQualifierCard, showSlotsCard]);

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const recognition = new Ctor();
      recognition.lang = isDe
        ? 'de-AT'
        : isFa
          ? 'fa-IR'
          : presetId === 'shahin' || presetId === 'chauffeur'
            ? 'en-GB'
            : 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: BrowserSpeechResultEvent) => {
        const transcriptParts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i]?.[0]?.transcript;
          if (item) transcriptParts.push(item);
        }
        const combined = transcriptParts.join(' ').trim();
        if (combined) {
          setInputValue(combined);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const dispatchMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping || streamingMsgId) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userEntry: ChatUIEntry = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatNowTime(),
    };

    const historyTurns: HistoryTurn[] = messages
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const botMsgId = `bot-${Date.now() + 1}`;
    let hasReceivedChunk = false;

    setMessages((prev) => [...prev, userEntry]);
    setInputValue('');
    setIsTyping(true);
    setStreamingMsgId(botMsgId);
    setShowQualifierCard(false);
    setShowSlotsCard(false);

    const reply = await streamChatMessage(
      {
        presetId,
        message: trimmed,
        language,
        history: historyTurns,
        accessKey,
      },
      (partialText) => {
        if (!partialText) return;
        if (!hasReceivedChunk) {
          hasReceivedChunk = true;
          setIsTyping(false);
        }
        setMessages((prev) => {
          const idx = prev.findIndex((m) => m.id === botMsgId);
          if (idx === -1) {
            return [
              ...prev,
              {
                id: botMsgId,
                role: 'assistant',
                content: partialText,
                timestamp: formatNowTime(),
              },
            ];
          }
          const updated = [...prev];
          updated[idx] = { ...updated[idx], content: partialText };
          return updated;
        });
      }
    );

    setIsTyping(false);
    setStreamingMsgId(null);
    setLastEngine(reply.source);

    setMessages((prev) => {
      const idx = prev.findIndex((m) => m.id === botMsgId);
      const finalEntry: ChatUIEntry = {
        id: botMsgId,
        role: 'assistant',
        content: reply.text,
        timestamp: formatNowTime(),
        source: reply.source,
        links: reply.links,
      };
      if (idx === -1) {
        return [...prev, finalEntry];
      }
      const updated = [...prev];
      updated[idx] = finalEntry;
      return updated;
    });

    const askedTexts = [
      ...messages.filter((m) => m.role === 'user').map((m) => m.content),
      trimmed,
    ];
    if (reply.suggestions && reply.suggestions.length > 0) {
      setSuggestedChips(
        reply.suggestions.map((s, idx) => {
          const lower = `${s.label} ${s.prompt}`.toLowerCase();
          const isCallback =
            lower.includes('callback') ||
            lower.includes('rückruf') ||
            lower.includes('تماس') ||
            lower.includes('رزرو') ||
            lower.includes('book');
          return {
            id: `ai-chip-${Date.now()}-${idx}`,
            label: { en: s.label, de: s.label, fa: s.label },
            prompt: { en: s.prompt, de: s.prompt, fa: s.prompt },
            action: isCallback ? 'callback' : undefined,
          };
        })
      );
    } else {
      setSuggestedChips(
        getSmartFollowUpChips(presetId, trimmed, reply.text, language, askedTexts)
      );
    }

    if (reply.openCallbackForm) {
      setShowCallbackForm(true);
      if (!cbInquiry.trim()) {
        setCbInquiry(trimmed);
      }
    } else if (reply.showSlots) {
      setShowSlotsCard(true);
    } else if (reply.showQualifier) {
      setShowQualifierCard(true);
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
    void dispatchMessage(pickText(chip.prompt, language));
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCbError(null);

    if (!cbName.trim() || !cbPhone.trim() || !cbInquiry.trim()) {
      setCbError(
        isDe
          ? 'Bitte Name, Telefonnummer und kurzes Anliegen ausfüllen.'
          : isFa
            ? 'لطفاً نام، شماره تماس/واتساپ و موضوع درخواست را وارد کنید.'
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
      : isFa
        ? `درخواست تماس شما (${lead.timestamp}) برای **${lead.name}** (${lead.phone}) ثبت شد و هم‌اکنون در **Staff Morning Digest** قابل مشاهده است${webhookSent ? ' و به پذیرش ارسال شد' : ''}.`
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

  const buildWhatsAppHandoff = () => {
    const userTurns = messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.content);
    const summary =
      userTurns.length > 0
        ? `Hi ${preset.businessName}, I was just chatting with your AI Concierge (${language.toUpperCase()}) regarding: ${userTurns.join(' | ')}`
        : `Hi ${preset.businessName}, I would like to enquire via your Harley Street AI Concierge.`;
    return summary;
  };

  const handleWhatsAppHandoff = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!preset.whatsappUrl) return;
    const summary = buildWhatsAppHandoff();
    try {
      await navigator.clipboard.writeText(summary);
      setWaCopied(true);
      window.setTimeout(() => setWaCopied(false), 3000);
    } catch {
      // Ignore clipboard failure
    }
    // For numeric wa.me/<digits> URLs, ?text= pre-fills directly; wa.me/message/ links keep clean URL + clipboard copy
    if (/^https:\/\/wa\.me\/\d+/.test(preset.whatsappUrl)) {
      e.preventDefault();
      window.open(
        `${preset.whatsappUrl}?text=${encodeURIComponent(summary)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const bookingHref =
    preset.bookingUrl && preset.bookingUrl.en !== '#quick-callback'
      ? (isDe ? preset.bookingUrl.de : isFa ? preset.bookingUrl.fa : preset.bookingUrl.en) ||
        preset.bookingUrl.en
      : null;

  return (
    <div
      data-lenis-prevent="true"
      className={`flex flex-col overflow-hidden rounded-3xl border ${
        isHarley
          ? 'border-[#111827]/12 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.08)]'
          : 'border-[#F5F3EE]/14 bg-[#0B0D11] shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
      } ${
        compact
          ? 'h-[min(590px,calc(100dvh-110px))]'
          : 'h-[530px] sm:h-[580px] lg:h-[min(680px,calc(100vh-170px))] lg:min-h-[520px]'
      }`}
    >
      {/* Header */}
      <div
        className={`shrink-0 border-b px-4 py-3.5 sm:px-5 ${
          isHarley
            ? 'border-[#111827]/10 bg-[#FAF8F4]'
            : 'border-[#F5F3EE]/10 bg-[#080A0E]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isHarley
                  ? 'border-[#B5904B]/35 bg-white text-[#0F172A]'
                  : 'border-[#F5F3EE]/15 bg-[#12161E]'
              }`}
              style={isHarley ? undefined : { color: preset.accentHex }}
            >
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3
                  className={`truncate text-sm font-semibold ${
                    isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
                  }`}
                >
                  {preset.assistantName}
                </h3>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    isHarley
                      ? 'border-[#B5904B]/40 bg-[#B5904B]/12 text-[#8C6D32]'
                      : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                    }`}
                  />
                  {showEngineBadge && lastEngine === 'gemini' ? 'Gemini 2.5' : 'Online'}
                </span>
              </div>
              <p
                className={`mt-0.5 truncate font-mono text-[11px] ${
                  isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                }`}
              >
                {preset.businessName} · {preset.location}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {preset.hasBilingual && onLanguageChange && (
              <div
                className={`inline-flex items-center rounded-lg border p-0.5 font-mono text-[11px] ${
                  isHarley
                    ? 'border-[#111827]/15 bg-white'
                    : 'border-[#F5F3EE]/12 bg-[#12161E]'
                }`}
                role="group"
                aria-label="Toggle language"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`rounded-md px-2 py-1 transition-colors ${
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
                  onClick={() => onLanguageChange(secondaryLang)}
                  className={`rounded-md px-2 py-1 uppercase transition-colors ${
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

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  isHarley
                    ? 'border-[#111827]/15 bg-white text-[#64748B] hover:border-[#B5904B] hover:text-[#0F172A]'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]'
                }`}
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
                  ? isHarley
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : isHarley
                    ? 'border-[#111827]/15 bg-white text-[#1E293B] hover:border-[#B5904B]'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              <PhoneCall className={`h-3 w-3 ${isHarley ? 'text-[#B5904B]' : 'text-emerald-400'}`} />
              <span>{isDe ? '30s Rückruf' : isFa ? 'تماس ۳۰ ثانیه‌ای' : '30s Callback'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowSlotsCard(false);
                setShowQualifierCard((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                showQualifierCard
                  ? isHarley
                    ? 'border-[#B5904B] bg-[#B5904B] text-white'
                    : 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : isHarley
                    ? 'border-[#111827]/15 bg-white text-[#1E293B] hover:border-[#B5904B]'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              <SlidersHorizontal
                className={`h-3 w-3 ${
                  showQualifierCard && isHarley
                    ? 'text-white'
                    : isHarley
                      ? 'text-[#B5904B]'
                      : 'text-emerald-400'
                }`}
              />
              <span>{isDe ? 'Schnell-Check' : isFa ? 'بررسی سریع' : 'Quick Check'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowQualifierCard(false);
                setShowSlotsCard((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                showSlotsCard
                  ? isHarley
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : isHarley
                    ? 'border-[#111827]/15 bg-white text-[#1E293B] hover:border-[#B5904B]'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              <CalendarClock
                className={`h-3 w-3 ${
                  showSlotsCard && isHarley
                    ? 'text-[#D6C3A5]'
                    : isHarley
                      ? 'text-[#B5904B]'
                      : 'text-emerald-400'
                }`}
              />
              <span>{isDe ? 'Freie Termine' : isFa ? 'نوبت‌های آزاد' : 'Live Slots'}</span>
            </button>

            {bookingHref && (
              <a
                href={bookingHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={preset.whatsappUrl ? handleWhatsAppHandoff : undefined}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                  isHarley
                    ? 'border-[#B5904B]/40 bg-[#B5904B]/10 text-[#7A5E28] hover:bg-[#B5904B] hover:text-white'
                    : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#D6C3A5] hover:border-[#D6C3A5]/45'
                }`}
              >
                <CalendarCheck2 className="h-3 w-3" />
                <span>
                  {waCopied
                    ? 'Summary Copied → WhatsApp'
                    : preset.bookingUrl?.platform}
                </span>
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
        dir={isFa ? 'rtl' : 'ltr'}
        className={`flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 ${
          isHarley ? 'bg-white' : ''
        }`}
      >
        {/* Clinical Guardrail Notice */}
        {preset.guardrailsNote && (
          <div
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
              isHarley
                ? 'border-[#B5904B]/35 bg-[#FAF8F4] text-[#475569]'
                : 'border-amber-400/20 bg-amber-500/[0.06] text-amber-200/90'
            }`}
          >
            <AlertTriangle
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                isHarley ? 'text-[#B5904B]' : 'text-amber-300'
              }`}
            />
            <span>{pickText(preset.guardrailsNote, language)}</span>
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
                    ? isHarley
                      ? 'border-[#0F172A]/20 bg-[#0F172A] text-white'
                      : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                    : isHarley
                      ? 'border-[#B5904B]/35 bg-[#FAF8F4] text-[#8C6D32]'
                      : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#D6C3A5]'
                }`}
              >
                {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </span>

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  isUser
                    ? isHarley
                      ? 'rounded-tr-sm bg-[#0F172A] font-medium text-white'
                      : 'rounded-tr-sm bg-[#F5F3EE] font-medium text-[#060709]'
                    : isHarley
                      ? 'rounded-tl-sm border border-[#111827]/10 bg-[#FAF8F4] text-[#1E293B]'
                      : 'rounded-tl-sm border border-[#F5F3EE]/10 bg-[#12161E] text-[#D1D7E0]'
                }`}
              >
                <div>
                  {renderFormattedText(msg.content, isHarley && !isUser)}
                  {streamingMsgId === msg.id && (
                    <span
                      aria-hidden="true"
                      className={`ml-1 inline-block h-3.5 w-1.5 animate-pulse align-middle ${
                        isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                      }`}
                    />
                  )}
                </div>

                {msg.links && msg.links.length > 0 && (
                  <div
                    className={`mt-2.5 flex flex-wrap gap-1.5 border-t pt-2 ${
                      isHarley ? 'border-[#111827]/10' : 'border-[#F5F3EE]/10'
                    }`}
                  >
                    {msg.links.map((link) => (
                      <a
                        key={link.url + link.label}
                        href={link.url}
                        target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                        rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                          isHarley
                            ? 'border-[#B5904B]/45 bg-white text-[#7A5E28] hover:bg-[#0F172A] hover:text-white'
                            : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-400 hover:text-[#060709]'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}

                <div
                  className={`mt-1.5 flex items-center gap-1.5 font-mono text-[10px] ${
                    isUser
                      ? isHarley
                        ? 'text-white/65'
                        : 'text-[#060709]/60'
                      : isHarley
                        ? 'text-[#64748B]'
                        : 'text-[#666F7D]'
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
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                isHarley
                  ? 'border-[#B5904B]/35 bg-[#FAF8F4] text-[#8C6D32]'
                  : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#D6C3A5]'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
            </span>
            <div
              className={`inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border px-4 py-2.5 ${
                isHarley
                  ? 'border-[#111827]/10 bg-[#FAF8F4]'
                  : 'border-[#F5F3EE]/10 bg-[#12161E]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:-0.2s] ${
                  isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                }`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:-0.1s] ${
                  isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                }`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full ${
                  isHarley ? 'bg-[#B5904B]' : 'bg-emerald-400'
                }`}
              />
            </div>
          </div>
        )}

        {/* Interactive Pre-Qualification Card inside Chat */}
        {showQualifierCard && (
          <InteractiveQualifierCard
            presetId={presetId}
            language={language}
            isHarley={isHarley}
            onClose={() => setShowQualifierCard(false)}
            onSelectForCallback={(prefillText) => {
              setCbInquiry(prefillText);
              setShowCallbackForm(true);
              setShowQualifierCard(false);
            }}
          />
        )}

        {/* Real-Time Open Slots Picker inside Chat */}
        {showSlotsCard && (
          <LiveSlotPickerCard
            presetId={presetId}
            language={language}
            accessKey={accessKey}
            isHarley={isHarley}
            onClose={() => setShowSlotsCard(false)}
            onSelectSlot={(prefillText) => {
              setCbInquiry(prefillText);
              setShowCallbackForm(true);
              setShowSlotsCard(false);
            }}
          />
        )}

        {/* Inline 30-Second Quick Callback Capture Card */}
        {showCallbackForm && (
          <form
            onSubmit={handleCallbackSubmit}
            className={`rounded-2xl border p-3.5 shadow-lg ${
              isHarley
                ? 'border-[#B5904B]/45 bg-[#FAF8F4]'
                : 'border-emerald-400/30 bg-[#0D1218]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p
                  className={`font-mono text-[10px] tracking-wider uppercase ${
                    isHarley ? 'text-[#8C6D32]' : 'text-emerald-300'
                  }`}
                >
                  {pickText(preset.callbackTitle, language)}
                </p>
                <p
                  className={`mt-0.5 text-xs ${
                    isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                  }`}
                >
                  {pickText(preset.callbackSubtitle, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCallbackForm(false)}
                className={`rounded-md p-1 ${
                  isHarley
                    ? 'text-[#64748B] hover:text-[#0F172A]'
                    : 'text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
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
                  placeholder={isDe ? 'Ihr Name *' : isFa ? 'نام و نام خانوادگی *' : 'Your Name *'}
                  aria-label="Your Name"
                  className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                    isHarley
                      ? 'border-[#111827]/15 bg-white text-[#0F172A] placeholder-[#94A3B8] focus:border-[#B5904B]'
                      : 'border-[#F5F3EE]/12 bg-[#060709] text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60'
                  }`}
                />
                <input
                  type="tel"
                  value={cbPhone}
                  onChange={(e) => setCbPhone(e.target.value)}
                  placeholder={isDe ? 'Telefon / WhatsApp *' : isFa ? 'شماره تماس / واتساپ *' : 'Phone / WhatsApp *'}
                  aria-label="Phone or WhatsApp"
                  className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                    isHarley
                      ? 'border-[#111827]/15 bg-white text-[#0F172A] placeholder-[#94A3B8] focus:border-[#B5904B]'
                      : 'border-[#F5F3EE]/12 bg-[#060709] text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60'
                  }`}
                />
              </div>
              <textarea
                rows={2}
                value={cbInquiry}
                onChange={(e) => setCbInquiry(e.target.value)}
                placeholder={pickText(preset.callbackPlaceholder, language)}
                aria-label="Inquiry details"
                className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${
                  isHarley
                    ? 'border-[#111827]/15 bg-white text-[#0F172A] placeholder-[#94A3B8] focus:border-[#B5904B]'
                    : 'border-[#F5F3EE]/12 bg-[#060709] text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60'
                }`}
              />

              {cbError && <p className="text-[11px] text-rose-500">{cbError}</p>}

              <button
                type="submit"
                disabled={cbSubmitting}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                  isHarley
                    ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                    : 'bg-emerald-400 text-[#060709] hover:bg-emerald-300'
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>
                  {cbSubmitting
                    ? isDe
                      ? 'Wird gespeichert...'
                      : isFa
                        ? 'در حال ثبت...'
                        : 'Capturing Lead...'
                    : isDe
                      ? 'Rückruf jetzt anfordern'
                      : isFa
                        ? 'ثبت درخواست تماس ۳۰ ثانیه‌ای'
                        : 'Send 30-Second Callback Request'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Quick link to inspect newly logged lead in Staff Morning Digest */}
        {cbSubmittedNote && onOpenStaffDigest && (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
              isHarley
                ? 'border-[#B5904B]/45 bg-[#FAF8F4]'
                : 'border-emerald-400/30 bg-emerald-500/10'
            }`}
          >
            <span
              className={`flex items-center gap-1.5 text-xs ${
                isHarley ? 'text-[#0F172A]' : 'text-emerald-200'
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isHarley ? 'text-[#B5904B]' : 'text-emerald-400'
                }`}
              />
              <span>
                {isDe
                  ? 'Im Morgen-Briefing für das Team sichtbar!'
                  : isFa
                    ? 'در گزارش صبحگاهی تیم ثبت شد!'
                    : 'Logged live in Morning Digest!'}
              </span>
            </span>
            <button
              type="button"
              onClick={onOpenStaffDigest}
              className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold ${
                isHarley
                  ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  : 'bg-[#F5F3EE] text-[#060709] hover:bg-emerald-300'
              }`}
            >
              {isDe ? 'Team-Ansicht öffnen →' : isFa ? 'مشاهده گزارش تیم' : 'View Staff Digest →'}
            </button>
          </div>
        )}
      </div>

      {/* Quick Chips + Input Bar */}
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        className={`shrink-0 border-t px-4 pt-2.5 pb-3.5 sm:px-5 ${
          isHarley
            ? 'border-[#111827]/10 bg-[#FAF8F4]'
            : 'border-[#F5F3EE]/10 bg-[#080A0E]'
        }`}
      >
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
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                isHarley
                  ? 'border-[#111827]/15 bg-white text-[#1E293B] hover:border-[#B5904B] hover:text-[#7A5E28]'
                  : 'border-[#F5F3EE]/14 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/45 hover:text-emerald-300'
              }`}
            >
              {pickText(chip.label, language)}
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
                  : isFa
                    ? 'سؤال خود را بپرسید (آکادمی VTCT، درمان یا رزرو)...'
                    : `Ask ${preset.shortLabel} anything...`
              }
              aria-label="Chat message input"
              className={`w-full rounded-xl border py-2.5 pr-9 pl-3.5 text-xs transition-colors focus:outline-none sm:text-[13px] ${
                isHarley
                  ? 'border-[#111827]/15 bg-white text-[#0F172A] placeholder-[#94A3B8] focus:border-[#B5904B]'
                  : 'border-[#F5F3EE]/14 bg-[#060709] text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/55'
              }`}
            />
            {preset.hasBilingual && (
              <Languages
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 ${
                  isHarley ? 'text-[#94A3B8]' : 'text-[#666F7D]'
                }`}
              />
            )}
          </div>
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={isTyping || Boolean(streamingMsgId)}
              title={
                isListening
                  ? isDe
                    ? 'Aufnahme stoppen'
                    : isFa
                      ? 'توقف ضبط صدا'
                      : 'Stop listening'
                  : isDe
                    ? 'Per Sprache fragen'
                    : isFa
                      ? 'پرسش صوتی'
                      : 'Voice input'
              }
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:opacity-40 ${
                isListening
                  ? 'animate-pulse border-rose-500/60 bg-rose-500/15 text-rose-400'
                  : isHarley
                    ? 'border-[#111827]/15 bg-white text-[#475569] hover:border-[#B5904B] hover:text-[#0F172A]'
                    : 'border-[#F5F3EE]/14 bg-[#12161E] text-[#CBD2DC] hover:border-emerald-400/50 hover:text-emerald-300'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
          <button
            type="submit"
            disabled={!inputValue.trim() || isTyping || Boolean(streamingMsgId)}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40 ${
              isHarley
                ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                : 'bg-[#F5F3EE] text-[#060709] hover:bg-emerald-300'
            }`}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
