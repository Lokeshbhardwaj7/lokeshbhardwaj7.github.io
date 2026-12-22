import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { PresetId } from '../../data/chatbotPresets';
import { PROFILE } from '../../data/portfolioData';
import { DemoSessionAuth, verifyDemoAccessKey } from '../../utils/chatClient';

interface DemoAccessGateProps {
  presetId: PresetId;
  onUnlocked: (auth: DemoSessionAuth) => void;
  onExitStudio: () => void;
  checkingInitial?: boolean;
  expiredNotice?: boolean;
}

export const DemoAccessGate: React.FC<DemoAccessGateProps> = ({
  presetId,
  onUnlocked,
  onExitStudio,
  checkingInitial = false,
  expiredNotice = false,
}) => {
  const [passcode, setPasscode] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passcode.trim();
    if (!trimmed) {
      setError('Please enter your private demo access key.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const auth = await verifyDemoAccessKey(trimmed, presetId);
    setSubmitting(false);

    if (auth) {
      onUnlocked(auth);
    } else {
      setError(
        'Invalid or unauthorized access code for this preview. Please use your client invite link or master owner key.'
      );
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060709] px-4 py-12 text-[#F5F3EE]">
      <div className="bg-architect-grid pointer-events-none fixed inset-0 opacity-50" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 left-1/2 h-[420px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/[0.06] blur-[140px]"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#F5F3EE]/14 bg-[#0B0D11]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onExitStudio}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/14 bg-[#12161E] px-3 py-1.5 font-mono text-xs text-[#CBD2DC] transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300 uppercase">
            <ShieldCheck className="h-3 w-3" />
            <span>Protected</span>
          </span>
        </div>

        <div className="mt-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5F3EE]/14 bg-[#12161E] text-emerald-300 shadow-inner">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-[#F5F3EE] sm:text-2xl">
            {expiredNotice ? '7-Day Private Preview Expired' : 'Private Client Demo'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#98A0AD]">
            {expiredNotice
              ? 'This time-limited outreach preview link has expired for security and privacy. Request a fresh 7-day access link or enter a permanent invite code below.'
              : 'This AI receptionist preview is scoped and restricted to invited clients and authorized reviewers. Enter your access code or open your private invite link.'}
          </p>
          {expiredNotice && (
            <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 font-mono text-[11px] text-amber-200">
              Preview access window ended — email {PROFILE.email} for renewal.
            </div>
          )}
        </div>

        {checkingInitial ? (
          <div className="mt-7 rounded-2xl border border-[#F5F3EE]/10 bg-[#080A0E] py-6 text-center font-mono text-xs text-emerald-300">
            Verifying private access link...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="demo-access-key"
                className="block font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase"
              >
                Access Code
              </label>
              <div className="relative mt-2">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#666F7D]" />
                <input
                  id="demo-access-key"
                  type={showKey ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter client or owner access key"
                  autoComplete="off"
                  className="w-full rounded-xl border border-[#F5F3EE]/14 bg-[#060709] py-3 pr-11 pl-10 font-mono text-xs text-[#F5F3EE] placeholder-[#666F7D] focus:border-emerald-400/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#98A0AD] hover:text-[#F5F3EE]"
                  aria-label={showKey ? 'Hide access key' : 'Show access key'}
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[11px] leading-relaxed text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#F5F3EE] px-4 py-3 text-xs font-semibold text-[#060709] transition-colors hover:bg-emerald-300 disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Unlock Private Preview'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#F5F3EE]/10 pt-4 text-center">
          <a
            href={`mailto:${PROFILE.email}?subject=${encodeURIComponent('Request Private AI Demo Access')}`}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#98A0AD] transition-colors hover:text-emerald-300"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Need an invite link? Contact {PROFILE.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
