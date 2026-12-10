import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Code2, Cpu, Gauge, Layers3, Terminal } from 'lucide-react';
import { PROFILE, TECH_STACK, TechSkill } from '../data/portfolioData';
import { SchedulingSandbox } from './SchedulingSandbox';

gsap.registerPlugin(ScrollTrigger);

type FilterTab = 'All' | TechSkill['category'];
const FILTER_TABS: FilterTab[] = ['All', 'Frontend', 'UI & Perf', 'Backend & APIs', 'Process'];

export const BentoSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const yearsRef = useRef<HTMLSpanElement>(null);
  const perfRef = useRef<HTMLSpanElement>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.bento-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );

      // Animate verified numeric counters cleanly and quickly
      const yearsObj = { val: 2 };
      gsap.to(yearsObj, {
        val: 4,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: yearsRef.current,
          start: 'top 92%',
          once: true,
        },
        onUpdate: () => {
          if (yearsRef.current) yearsRef.current.textContent = `${Math.round(yearsObj.val)}+`;
        },
      });

      const perfObj = { val: 18 };
      gsap.to(perfObj, {
        val: 30,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: perfRef.current,
          start: 'top 92%',
          once: true,
        },
        onUpdate: () => {
          if (perfRef.current) perfRef.current.textContent = `${Math.round(perfObj.val)}%`;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const filteredSkills =
    activeFilter === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((skill) => skill.category === activeFilter);

  return (
    <section
      id="lab"
      ref={sectionRef}
      className="relative border-t border-[#F5F3EE]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald-300 uppercase">
              [ 01 ] · Interactive Engineering Lab
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-5xl">
              Architecture you can{' '}
              <span className="font-serif font-normal italic text-[#D6C3A5]">interact with.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#98A0AD]">
            Test a live simulation of the capacity and overbooking guard logic engineered for
            enterprise scheduling, alongside my verified production stack.
          </p>
        </div>

        {/* Bento Grid 2.0 */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Interactive Scheduling & Overbooking Guard */}
          <div className="bento-card lg:col-span-7">
            <SchedulingSandbox />
          </div>

          {/* Card 2: Verified Production Impact Metrics */}
          <div className="bento-card flex flex-col justify-between gap-5 lg:col-span-5">
            {/* Metric Tile A */}
            <div className="rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase">
                  Performance Impact · Kanhasoft
                </span>
                <Gauge className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span
                  ref={perfRef}
                  className="font-mono text-5xl font-bold tracking-tight text-emerald-300 sm:text-6xl"
                >
                  30%
                </span>
                <span className="text-sm font-medium text-[#D6C3A5]">Faster Page Loads</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#A7B0BD]">
                Reduced page load latency by 30% and elevated Core Web Vitals across scalable
                React.js &amp; TypeScript applications with REST and GraphQL pipelines.
              </p>
            </div>

            {/* Metric Tile B + Global Readiness */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                <span className="font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase">
                  Tenure
                </span>
                <div className="mt-3 font-mono text-4xl font-bold text-[#F5F3EE]">
                  <span ref={yearsRef}>4+</span>
                </div>
                <p className="mt-1.5 text-xs text-[#A7B0BD]">
                  Years Production Engineering ({PROFILE.experienceSpan})
                </p>
              </div>

              <div className="rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5">
                <span className="font-mono text-[11px] tracking-wider text-[#98A0AD] uppercase">
                  Global Delivery
                </span>
                <div className="mt-3 font-mono text-lg font-semibold text-[#D6C3A5]">
                  US · UK · EU · UAE
                </div>
                <p className="mt-2 text-xs text-[#A7B0BD]">
                  Fluent in {PROFILE.languages.join(', ')}. Agile mentorship &amp; code reviews.
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Interactive Tech Stack Matrix */}
          <div className="bento-card rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <Code2 className="h-4 w-4 text-emerald-400" />
                <h3 className="text-base font-semibold text-[#F5F3EE]">
                  Production Stack Matrix
                </h3>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                      activeFilter === tab
                        ? 'bg-[#F5F3EE] font-semibold text-[#060709]'
                        : 'border border-[#F5F3EE]/10 bg-[#12161E] text-[#98A0AD] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {filteredSkills.map((skill) => (
                <span
                  key={skill.name}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                    skill.primary
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-[#F5F3EE]/10 bg-[#12161E] text-[#CBD2DC]'
                  }`}
                >
                  {skill.primary && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                  {skill.name}
                </span>
              ))}
            </div>
          </div>

          {/* Card 4: Architectural Principles */}
          <div className="bento-card flex flex-col justify-between rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5 sm:p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#D6C3A5] uppercase">
                <Terminal className="h-3.5 w-3.5" />
                <span>Engineering Standards</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-[#F5F3EE]">
                Built for maintainability under load
              </h3>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-[#F5F3EE]/8 bg-[#07090C] p-3">
                <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">
                    Reusable Component Systems &amp; Schema UIs
                  </p>
                  <p className="mt-0.5 text-xs text-[#98A0AD]">
                    Dynamic JSON-schema sections (EnvestHub) and modular Vuetify/React UI kits.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-[#F5F3EE]/8 bg-[#07090C] p-3">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[#D6C3A5]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">
                    Tested &amp; Reviewed Delivery
                  </p>
                  <p className="mt-0.5 text-xs text-[#98A0AD]">
                    Jest, React Testing Library, Webpack/Babel tuning, and active junior developer mentorship.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
