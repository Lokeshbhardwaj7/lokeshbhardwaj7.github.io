import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  GitBranch,
  Layers,
  Shield,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { Magnetic } from './Magnetic';

gsap.registerPlugin(ScrollTrigger);

interface CaseStudiesProps {
  onModalToggle?: (open: boolean) => void;
}

const ProjectBlueprintPreview: React.FC<{ project: ProjectItem }> = ({ project }) => {
  if (project.id === 'harlem-wizards') {
    return (
      <div className="rounded-xl border border-[#F5F3EE]/10 bg-[#07090C] p-4 font-mono text-[11px]">
        <div className="mb-3 flex items-center justify-between text-[#98A0AD]">
          <span>FULLCALENDAR // ASSEMBLY_FLOW</span>
          <span className="text-emerald-300">VUEX_SYNCED</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2.5">
            <p className="text-[10px] text-emerald-300">STEP 01</p>
            <p className="mt-1 font-sans text-xs font-medium text-[#F5F3EE]">Date Confirm</p>
          </div>
          <div className="rounded-lg border border-[#F5F3EE]/12 bg-[#10141C] p-2.5">
            <p className="text-[10px] text-[#D6C3A5]">STEP 02</p>
            <p className="mt-1 font-sans text-xs font-medium text-[#F5F3EE]">Group &amp; Player</p>
          </div>
          <div className="rounded-lg border border-[#F5F3EE]/12 bg-[#10141C] p-2.5">
            <p className="text-[10px] text-[#98A0AD]">STEP 03</p>
            <p className="mt-1 font-sans text-xs font-medium text-[#F5F3EE]">School &amp; Driver</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-[#F5F3EE]/8 bg-[#0D1016] px-3 py-2 text-[10px]">
          <span className="text-[#98A0AD]">GUARD_RULE: reserved &lt;= capacity</span>
          <span className="text-emerald-400">ACTIVE</span>
        </div>
      </div>
    );
  }

  if (project.id === 'envesthub') {
    return (
      <div className="rounded-xl border border-[#F5F3EE]/10 bg-[#07090C] p-4 font-mono text-[11px]">
        <div className="mb-3 flex items-center justify-between gap-2 text-[#98A0AD]">
          <span className="truncate">SCHEMA // AI_DOC_BOT</span>
          <span className="shrink-0 text-[#D6C3A5]">JSON + CHATBOT</span>
        </div>
        <div className="space-y-1.5 rounded-lg border border-[#F5F3EE]/8 bg-[#0D1016] p-3 text-[11px] leading-relaxed">
          <p className="text-[#98A0AD]">
            {'{ '}
            <span className="text-[#D6C3A5]">&quot;doc_store&quot;</span>:{' '}
            <span className="text-emerald-300">&quot;json_schema_db&quot;</span>,
          </p>
          <p className="pl-3 text-[#98A0AD]">
            <span className="text-[#D6C3A5]">&quot;ai_chat&quot;</span>:{' '}
            <span className="text-[#F5F3EE]">&quot;Q&amp;A · Upload · Update&quot;</span>,
          </p>
          <p className="pl-3 text-[#98A0AD]">
            <span className="text-[#D6C3A5]">&quot;api&quot;</span>:{' '}
            <span className="text-emerald-300">&quot;REST / Node.js&quot;</span>
          </p>
          <p className="text-[#98A0AD]">{'}'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#F5F3EE]/10 bg-[#07090C] p-4 font-mono text-[11px]">
      <div className="mb-3 flex items-center justify-between text-[#98A0AD]">
        <span>WALMART_TELEMETRY // APEXCHARTS</span>
        <span className="text-cyan-300">SSO + STRIPE</span>
      </div>
      <div className="flex h-20 items-end gap-2 rounded-lg border border-[#F5F3EE]/8 bg-[#0D1016] px-3 pt-3 pb-2">
        {[38, 56, 48, 72, 65, 88, 78, 94].map((height, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-gradient-to-t from-emerald-500/40 to-cyan-300/80"
              style={{ height: `${height}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#98A0AD]">
        <span>Auth: Google SSO Verified</span>
        <span>Billing: Stripe Subscription</span>
      </div>
    </div>
  );
};

export const CaseStudies: React.FC<CaseStudiesProps> = ({ onModalToggle }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const isOpen = Boolean(selectedProject);
    onModalToggle?.(isOpen);

    if (isOpen) {
      const prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevBodyOverflow;
      };
    }
  }, [selectedProject, onModalToggle]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.case-study-card',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative border-t border-[#F5F3EE]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald-300 uppercase">
              [ 02 ] · Production Case Studies
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-5xl">
              Shipped systems.{' '}
              <span className="font-serif font-normal italic text-[#D6C3A5]">
                Verified engineering.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#98A0AD]">
            Real enterprise platforms built across scheduling operations, fund document SaaS, and
            e-commerce analytics — presented with pure architectural proof.
          </p>
        </div>

        {/* Case Study Stack */}
        <div className="space-y-8">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="case-study-card group relative overflow-hidden rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-6 transition-colors duration-300 hover:border-emerald-400/35 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                {/* Left Details */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                    <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                      CASE {project.index}
                    </span>
                    <span className="text-[#D6C3A5]">{project.period}</span>
                    <span className="text-[#666F7D]">•</span>
                    <span className="text-[#98A0AD]">{project.companyContext}</span>
                  </div>

                  <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#F5F3EE] sm:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-base font-medium text-[#D6C3A5]">{project.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7B0BD] sm:text-base">
                    {project.summary}
                  </p>

                  {/* Bullet Proof */}
                  <ul className="mt-5 space-y-2">
                    {project.engineeringHighlights.slice(0, 3).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#CBD2DC]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Stack Pills */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[#F5F3EE]/10 bg-[#12161E] px-2.5 py-1 font-mono text-xs text-[#CBD2DC]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Blueprint & Architecture Drawer CTA */}
                <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                  <ProjectBlueprintPreview project={project} />

                  {/* Spec Trio */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {project.verifiedSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-[#F5F3EE]/8 bg-[#07090C] p-3"
                      >
                        <p className="font-mono text-[10px] tracking-wider text-[#98A0AD] uppercase">
                          {spec.label}
                        </p>
                        <p className="mt-1 break-words text-xs font-semibold text-[#F5F3EE]">
                          {spec.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Magnetic strength={0.18}>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5F3EE]/15 bg-[#12161E] px-5 py-3 text-sm font-semibold text-[#F5F3EE] transition-all hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200"
                    >
                      <Layers className="h-4 w-4 text-emerald-400" />
                      <span>Inspect System Architecture</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </Magnetic>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Architecture Modal rendered via Portal above Navbar & Lenis scroll capture */}
      {selectedProject &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
            data-lenis-prevent="true"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#040507]/90 p-3 backdrop-blur-xl sm:p-6"
            onClick={() => setSelectedProject(null)}
          >
            <div
              data-lenis-prevent="true"
              className="flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#F5F3EE]/15 bg-[#0B0D11] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fixed Modal Header */}
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#F5F3EE]/10 px-5 py-4 sm:px-8 sm:py-5">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-emerald-300">
                    ARCHITECTURE SPEC // CASE {selectedProject.index}
                  </p>
                  <h3
                    id="modal-project-title"
                    className="mt-1 text-xl font-bold text-[#F5F3EE] sm:text-2xl"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#98A0AD]">
                    {selectedProject.period} · {selectedProject.companyContext}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F5F3EE]/15 bg-[#12161E] text-[#F5F3EE] hover:border-emerald-400/50"
                  aria-label="Close architecture modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Dedicated Touch & Wheel Scrollable Body */}
              <div
                data-lenis-prevent="true"
                className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain touch-pan-y px-5 py-5 sm:px-8 sm:py-6"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                <div>
                  <h4 className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#D6C3A5] uppercase">
                    <GitBranch className="h-3.5 w-3.5" />
                    Core Architectural Layers
                  </h4>
                  <div className="mt-3 space-y-3">
                    {selectedProject.architectureModules.map((mod) => (
                      <div
                        key={mod.layer}
                        className="rounded-xl border border-[#F5F3EE]/10 bg-[#07090C] p-4"
                      >
                        <p className="text-sm font-semibold text-[#F5F3EE]">{mod.layer}</p>
                        <p className="mt-1 text-sm leading-relaxed text-[#A7B0BD]">{mod.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-mono text-xs tracking-wider text-emerald-300 uppercase">
                    <Shield className="h-3.5 w-3.5" />
                    Verified Engineering Deliverables
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {selectedProject.engineeringHighlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#CBD2DC]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#98A0AD] uppercase">
                    <Database className="h-3.5 w-3.5" />
                    Production Stack
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
