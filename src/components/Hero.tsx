import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, ArrowUpRight, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { HeroCanvas } from './HeroCanvas';
import { Magnetic } from './Magnetic';

interface HeroProps {
  onNavigate: (sectionId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal-item',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      gsap.fromTo(
        '.hero-portrait-frame',
        { y: 28, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 1.0,
          delay: 0.15,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32"
    >
      {/* Background canvas + architectural grid */}
      <div className="bg-architect-grid pointer-events-none absolute inset-0 opacity-75" />
      <HeroCanvas />

      {/* Radial spotlight under hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-emerald-500/[0.06] blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            {/* Availability Telemetry Pill */}
            <div className="hero-reveal-item mb-6 inline-flex flex-col gap-1.5 rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11]/90 px-3.5 py-2 backdrop-blur-md sm:flex-row sm:items-center sm:gap-2.5 sm:rounded-full sm:py-1.5">
              <span className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-emerald-300 uppercase">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                Available for International Contracts
              </span>
              <span className="hidden text-[#F5F3EE]/20 sm:inline">|</span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#98A0AD]">
                <Globe2 className="h-3 w-3 shrink-0 text-[#D6C3A5]" />
                {PROFILE.globalMarkets}
              </span>
            </div>

            {/* Kinetic Editorial Headline */}
            <h1 className="hero-reveal-item text-[2.45rem] leading-[1.04] font-bold tracking-[-0.035em] text-[#F5F3EE] sm:text-6xl lg:text-[4.25rem]">
              Senior Frontend{' '}
              <span className="font-serif font-normal italic text-[#D6C3A5]">
                Architect
              </span>
              <span className="block text-[#F5F3EE]">
                engineering SaaS UIs that{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-[#D6C3A5] bg-clip-text text-transparent">
                  convert &amp; scale.
                </span>
              </span>
            </h1>

            {/* Subtitle grounded strictly in resume facts */}
            <p className="hero-reveal-item mt-6 max-w-2xl text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
              I&apos;m <strong className="font-semibold text-[#F5F3EE]">{PROFILE.fullName}</strong>{' '}
              — building deterministic enterprise scheduling engines, schema-driven financial SaaS,
              and high-velocity React, Next.js &amp; Vue systems with{' '}
              <span className="font-mono text-emerald-300">4+ years</span> of production delivery
              and verified <span className="font-mono text-emerald-300">30% faster</span> page loads.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-reveal-item mt-8 flex flex-wrap items-center gap-4">
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={() => onNavigate('work')}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#F5F3EE] px-6 py-3.5 text-sm font-semibold text-[#060709] shadow-[0_0_40px_rgba(245,243,238,0.12)] transition-all hover:bg-emerald-300"
                >
                  <span>Explore Case Studies</span>
                  <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>
              </Magnetic>

              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={() => onNavigate('lab')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F5F3EE]/15 bg-[#0B0D11]/90 px-6 py-3.5 text-sm font-medium text-[#F5F3EE] backdrop-blur-md transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
                >
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  <span>Try Live Scheduling Guard</span>
                </button>
              </Magnetic>
            </div>

            {/* Verified Engineering Proof Strip */}
            <div className="hero-reveal-item mt-10 grid grid-cols-3 gap-4 border-t border-[#F5F3EE]/10 pt-7 sm:max-w-xl sm:gap-8">
              <div>
                <p className="font-mono text-2xl font-bold tracking-tight text-[#F5F3EE] sm:text-3xl">
                  4+ <span className="text-emerald-400">Yrs</span>
                </p>
                <p className="mt-1 text-xs text-[#98A0AD]">May 2022 – Present</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold tracking-tight text-[#F5F3EE] sm:text-3xl">
                  30<span className="text-emerald-400">%</span>
                </p>
                <p className="mt-1 text-xs text-[#98A0AD]">Faster Load Speed</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold tracking-tight text-[#F5F3EE] sm:text-3xl">
                  3 <span className="text-[#D6C3A5]">Core</span>
                </p>
                <p className="mt-1 text-xs text-[#98A0AD]">Enterprise Systems</p>
              </div>
            </div>
          </div>

          {/* Right Framed Studio Portrait Column */}
          <div className="hero-portrait-frame lg:col-span-5">
            <div className="relative mx-auto max-w-sm lg:ml-auto lg:max-w-[410px]">
              {/* Subtle outer emerald/champagne halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[28px] bg-gradient-to-br from-emerald-500/20 via-transparent to-[#D6C3A5]/15 blur-xl"
              />

              {/* Architectural Bezel */}
              <div className="relative overflow-hidden rounded-3xl border border-[#F5F3EE]/15 bg-[#0B0D11] p-2.5 shadow-2xl">
                {/* Corner Precision Calibration Marks */}
                <span className="pointer-events-none absolute top-3.5 left-3.5 z-20 h-3 w-3 border-t border-l border-emerald-400/70" />
                <span className="pointer-events-none absolute top-3.5 right-3.5 z-20 h-3 w-3 border-t border-r border-emerald-400/70" />
                <span className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 h-3 w-3 border-b border-l border-[#D6C3A5]/70" />
                <span className="pointer-events-none absolute right-3.5 bottom-3.5 z-20 h-3 w-3 border-r border-b border-[#D6C3A5]/70" />

                {/* Top Technical Telemetry Bar */}
                <div className="mb-2 flex items-center justify-between px-2 pt-1 font-mono text-[10px] tracking-widest text-[#98A0AD] uppercase">
                  <span>ID // BL-SENIOR-FE</span>
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    VERIFIED PROFILE
                  </span>
                </div>

                {/* Headshot Container */}
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#161A22]">
                  <img
                    src={PROFILE.headshotPath}
                    alt="Bhardwaj Lokesh — Senior Frontend Developer corporate portrait"
                    className="h-full w-full object-cover object-top brightness-[0.94] contrast-[1.06] saturate-[0.92] transition-transform duration-700 hover:scale-[1.02]"
                    loading="eager"
                  />
                  {/* Studio edge vignette blending bright backdrop into obsidian bezel */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,transparent_48%,rgba(6,7,9,0.58)_100%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#060709] via-[#060709]/60 to-transparent"
                  />

                  {/* Bottom Identity Overlay */}
                  <div className="absolute right-3.5 bottom-3.5 left-3.5 rounded-xl border border-[#F5F3EE]/12 bg-[#060709]/82 p-3.5 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold tracking-tight text-[#F5F3EE]">
                          {PROFILE.fullName}
                        </p>
                        <p className="font-mono text-[11px] text-[#A7B0BD]">
                          {PROFILE.location} · EN / HI / GU
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('contact')}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 transition-colors hover:bg-emerald-400 hover:text-[#060709]"
                        aria-label="Contact Lokesh"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
