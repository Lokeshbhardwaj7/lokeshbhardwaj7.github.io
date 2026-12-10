import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe2,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { Magnetic } from './Magnetic';

const SCOPE_OPTIONS = [
  'SaaS UI Modernization',
  'Booking / Scheduling System',
  'AI Receptionist & Chat UI',
  'Core Web Vitals Optimization',
];

const TIMELINE_OPTIONS = ['Immediate (1–2 Weeks)', 'This Month', 'Quarterly Retainer'];

export const ContactSection: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [selectedScope, setSelectedScope] = useState<string>(SCOPE_OPTIONS[0]);
  const [selectedTimeline, setSelectedTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [clientName, setClientName] = useState('');
  const [briefNote, setBriefNote] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const buildMessageBody = () => {
    const sender = clientName.trim() ? `From: ${clientName.trim()}\n` : '';
    const details = briefNote.trim()
      ? `\nProject Context:\n${briefNote.trim()}`
      : '\nLooking to discuss architecture, timeline, and availability.';
    return `Hi Lokesh,\n\n${sender}Scope: ${selectedScope}\nTimeline: ${selectedTimeline}${details}`;
  };

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `[Project Inquiry] ${selectedScope}`
  )}&body=${encodeURIComponent(buildMessageBody())}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildMessageBody());
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-[#F5F3EE]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Direct Channels */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs tracking-[0.2em] text-emerald-300 uppercase">
              [ 05 ] · Direct Contact
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-5xl">
              Let&apos;s architect your{' '}
              <span className="font-serif font-normal italic text-[#D6C3A5]">next release.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A7B0BD] sm:text-base">
              Based in {PROFILE.location} — collaborating seamlessly with teams in{' '}
              {PROFILE.globalMarkets}. Reach out directly via email or LinkedIn; direct call links
              are shared once we connect.
            </p>

            <div className="mt-8 space-y-3.5">
              {/* Email Card */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-4 transition-colors hover:border-emerald-400/35">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex min-w-0 items-center gap-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-wider text-[#98A0AD] uppercase">
                      Email
                    </p>
                    <p className="truncate text-sm font-semibold text-[#F5F3EE]">
                      {PROFILE.email}
                    </p>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#F5F3EE]/12 bg-[#12161E] px-3 py-1.5 font-mono text-[11px] text-[#CBD2DC] transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* LinkedIn Card */}
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-4 transition-colors hover:border-emerald-400/35"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D6C3A5]/25 bg-[#D6C3A5]/10 text-[#D6C3A5]">
                    <Linkedin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[#98A0AD] uppercase">
                      LinkedIn
                    </p>
                    <p className="text-sm font-semibold text-[#F5F3EE]">
                      in/bhardwaj-lokesh-5a412011b
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#98A0AD]" />
              </a>

              {/* Remote Collaboration & Timezone Card */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                    <Globe2 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[#98A0AD] uppercase">
                      Global Timezone Overlap
                    </p>
                    <p className="text-sm font-semibold text-[#F5F3EE]">
                      {PROFILE.location} · {PROFILE.globalMarkets}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Brief Composer */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#F5F3EE]/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-wider text-emerald-300 uppercase">
                    Project Inquiry Composer
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[#F5F3EE]">
                    Configure scope &amp; dispatch directly
                  </h3>
                </div>
                <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300 sm:inline-block">
                  Direct Response
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {/* Scope Selector */}
                <div>
                  <label className="block font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase">
                    01 · Primary Focus
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SCOPE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedScope(opt)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          selectedScope === opt
                            ? 'bg-emerald-400 text-[#060709] font-semibold'
                            : 'border border-[#F5F3EE]/12 bg-[#12161E] text-[#CBD2DC] hover:border-[#F5F3EE]/30'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timeline Selector */}
                <div>
                  <label className="block font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase">
                    02 · Target Timeline
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {TIMELINE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedTimeline(opt)}
                        className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                          selectedTimeline === opt
                            ? 'border border-[#D6C3A5]/60 bg-[#D6C3A5]/15 text-[#D6C3A5]'
                            : 'border border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:text-[#F5F3EE]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name + Brief Input */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase"
                    >
                      03 · Your Name / Company (Optional)
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Alex Mercer, Acme SaaS"
                      className="mt-2 w-full rounded-xl border border-[#F5F3EE]/12 bg-[#07090C] px-4 py-2.5 text-sm text-[#F5F3EE] placeholder-[#666F7D] transition-colors focus:border-emerald-400/55 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="project-brief"
                      className="block font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase"
                    >
                      04 · Project Context
                    </label>
                    <textarea
                      id="project-brief"
                      rows={3}
                      value={briefNote}
                      onChange={(e) => setBriefNote(e.target.value)}
                      placeholder="Briefly describe your product, tech stack, or conversion goals..."
                      className="mt-2 w-full rounded-xl border border-[#F5F3EE]/12 bg-[#07090C] px-4 py-2.5 text-sm text-[#F5F3EE] placeholder-[#666F7D] transition-colors focus:border-emerald-400/55 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Direct Dispatch CTAs */}
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <Magnetic strength={0.18} className="flex-1">
                    <a
                      href={mailtoHref}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5F3EE] px-5 py-3 text-sm font-semibold text-[#060709] transition-colors hover:bg-emerald-300"
                    >
                      <Send className="h-4 w-4" />
                      <span>Dispatch Email Brief</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </Magnetic>
                  <Magnetic strength={0.18} className="flex-1">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5F3EE]/15 bg-[#12161E] px-5 py-3 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400" />
                          <span className="text-emerald-300">Copied Brief</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-emerald-400" />
                          <span>Copy Formatted Brief</span>
                        </>
                      )}
                    </button>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
