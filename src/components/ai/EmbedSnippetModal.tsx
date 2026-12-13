import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy, Globe, X } from 'lucide-react';
import { CHATBOT_PRESETS, ChatLanguage, PresetId } from '../../data/chatbotPresets';

interface EmbedSnippetModalProps {
  open: boolean;
  presetId: PresetId;
  language: ChatLanguage;
  onClose: () => void;
}

type PlatformTab = 'webflow' | 'wordpress' | 'html';

const PLATFORM_TIPS: Record<PlatformTab, { title: string; steps: string[] }> = {
  webflow: {
    title: 'Webflow (30 Seconds)',
    steps: [
      'Open Project Settings -> Custom Code -> Footer Code.',
      'Paste the 1-line script below before </body>.',
      'Click Save Changes & Publish — widget floats cleanly with zero layout shift.',
    ],
  },
  wordpress: {
    title: 'WordPress (Zero Plugin Bloat)',
    steps: [
      'Open Appearance -> Theme File Editor (footer.php) or WPCode Footer snippet.',
      'Paste the 1-line script below right above </body>.',
      'Save & clear cache — works on Elementor, Divi, Astra, and custom themes.',
    ],
  },
  html: {
    title: 'Static HTML / React / Next.js',
    steps: [
      'Drop the 1-line <script> tag into index.html before </body>.',
      'Optional attributes: data-preset, data-lang ("en" | "de"), and data-label.',
      'Runs at ₹0 fixed server cost with automatic bilingual & fallback resilience.',
    ],
  },
};

export const EmbedSnippetModal: React.FC<EmbedSnippetModalProps> = ({
  open,
  presetId,
  language,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState<PlatformTab>('webflow');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const preset = CHATBOT_PRESETS[presetId];
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://lokeshbhardwaj7.github.io';

  const snippet = `<script src="${origin}/embed.js" data-preset="${preset.id}" data-lang="${language}" data-label="${preset.assistantName}" defer></script>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="1-Line Website Embed Snippet"
      onClick={onClose}
    >
      <div
        data-lenis-prevent="true"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#F5F3EE]/15 bg-[#0B0D11] p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F5F3EE]/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
              <Code2 className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                1-Line Production Deployment
              </p>
              <h3 className="text-lg font-semibold text-[#F5F3EE]">
                Embed {preset.shortLabel} AI on Any Website
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:text-[#F5F3EE]"
            aria-label="Close embed modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-[#98A0AD]">
              Preset: <strong className="text-[#F5F3EE]">{preset.id}</strong> · Lang:{' '}
              <strong className="text-emerald-300 uppercase">{language}</strong>
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F3EE] px-3 py-1.5 font-mono text-xs font-semibold text-[#060709] transition-colors hover:bg-emerald-300"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-800" />
                  <span>Copied Snippet</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy 1-Line Code</span>
                </>
              )}
            </button>
          </div>

          <pre className="mt-3 overflow-x-auto rounded-2xl border border-emerald-400/25 bg-[#060709] p-4 font-mono text-xs leading-relaxed text-emerald-200">
            <code>{snippet}</code>
          </pre>
        </div>

        {/* Platform Switcher */}
        <div className="mt-6">
          <div className="flex flex-wrap gap-2">
            {(['webflow', 'wordpress', 'html'] as PlatformTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPlatform(tab)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs capitalize transition-colors ${
                  platform === tab
                    ? 'bg-emerald-400 font-semibold text-[#060709]'
                    : 'border border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:text-[#F5F3EE]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
              <Globe className="h-4 w-4 text-[#D6C3A5]" />
              <span>{PLATFORM_TIPS[platform].title}</span>
            </p>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#A7B0BD]">
              {PLATFORM_TIPS[platform].steps.map((step, i) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="font-mono text-emerald-300">0{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
