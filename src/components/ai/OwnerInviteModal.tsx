import React, { useEffect, useState } from 'react';
import { Check, Clock, Copy, KeyRound, ShieldCheck, X } from 'lucide-react';
import {
  CHATBOT_PRESETS,
  PRESET_ORDER,
  PresetId,
} from '../../data/chatbotPresets';

interface OwnerInviteModalProps {
  open: boolean;
  clientTokens?: Partial<Record<PresetId, string>>;
  expiringTokens?: Partial<Record<PresetId, { token: string; expiresAt: number }>>;
  onClose: () => void;
}

export const OwnerInviteModal: React.FC<OwnerInviteModalProps> = ({
  open,
  clientTokens,
  expiringTokens,
  onClose,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState<'expiring' | 'permanent'>('expiring');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://bhardwaj-lokesh.vercel.app';

  const privatePresets = PRESET_ORDER.filter((id) => id !== 'portfolio');

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Vault Client Invite Links"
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
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                Owner-Only Isolated Access
              </p>
              <h3 className="text-lg font-semibold text-[#F5F3EE]">
                Scoped Client Invite Links
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:text-[#F5F3EE]"
            aria-label="Close invite links modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.07] p-3 text-xs leading-relaxed text-emerald-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Each link below uses a cryptographically scoped HMAC token. A client
            using their own link can <strong>only</strong> view their own demo
            and cannot see Owner Vault or any other client.
          </span>
        </div>

        {/* Link Expiry Mode Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] p-2.5">
          <span className="flex items-center gap-1.5 px-1 font-mono text-[11px] text-[#98A0AD]">
            <Clock className="h-3.5 w-3.5 text-emerald-400" />
            <span>Outreach Access Mode:</span>
          </span>
          <div className="inline-flex rounded-xl border border-[#F5F3EE]/12 bg-[#060709] p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setLinkMode('expiring')}
              className={`rounded-lg px-3 py-1 transition-colors ${
                linkMode === 'expiring'
                  ? 'bg-emerald-400 font-semibold text-[#060709]'
                  : 'text-[#98A0AD] hover:text-[#F5F3EE]'
              }`}
            >
              7-Day Expiring
            </button>
            <button
              type="button"
              onClick={() => setLinkMode('permanent')}
              className={`rounded-lg px-3 py-1 transition-colors ${
                linkMode === 'permanent'
                  ? 'bg-[#F5F3EE] font-semibold text-[#060709]'
                  : 'text-[#98A0AD] hover:text-[#F5F3EE]'
              }`}
            >
              Permanent Link
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {privatePresets.map((id) => {
            const item = CHATBOT_PRESETS[id];
            const expEntry = expiringTokens?.[id];
            const permanentToken = clientTokens?.[id] || '';
            const token =
              linkMode === 'expiring' && expEntry?.token
                ? expEntry.token
                : permanentToken;
            const expiryDateLabel =
              linkMode === 'expiring' && expEntry?.expiresAt
                ? new Date(expEntry.expiresAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : null;
            const inviteUrl = token
              ? `${origin}/?demo=${id}&key=${encodeURIComponent(token)}`
              : `${origin}/?demo=${id}`;

            return (
              <div
                key={id}
                className="rounded-2xl border border-[#F5F3EE]/12 bg-[#080A0E] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#F5F3EE]">
                      {item.businessName}
                    </p>
                    <p className="font-mono text-[10px] text-[#98A0AD]">
                      Code: <span className="text-emerald-300">{token || 'Pending'}</span>
                      {expiryDateLabel && (
                        <span className="ml-2 text-[#D6C3A5]">· Expires {expiryDateLabel}</span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {token && (
                      <button
                        type="button"
                        onClick={() => handleCopy(`code-${id}`, token)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#F5F3EE]/14 bg-[#12161E] px-2.5 py-1.5 font-mono text-[10px] text-[#CBD2DC] hover:border-emerald-400/40"
                      >
                        {copiedId === `code-${id}` ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span>Code Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(`url-${id}`, inviteUrl)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F5F3EE] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#060709] hover:bg-emerald-300"
                    >
                      {copiedId === `url-${id}` ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-800" />
                          <span>Link Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy Invite URL</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="mt-2 truncate rounded-lg border border-[#F5F3EE]/8 bg-[#060709] px-2.5 py-1.5 font-mono text-[10px] text-[#98A0AD]">
                  {inviteUrl}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
