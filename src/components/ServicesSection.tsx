import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Bot, Cpu, FlaskConical, Gauge } from 'lucide-react';
import { SERVICES } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  onNavigate: (sectionId: string) => void;
  onOpenDemoStudio?: () => void;
}

const SERVICE_ICONS = [Cpu, Bot, Gauge];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onNavigate,
  onOpenDemoStudio,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.service-card',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative border-t border-[#F5F3EE]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald-300 uppercase">
              [ 03 ] · International Consulting &amp; Systems
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-5xl">
              High-leverage execution for{' '}
              <span className="font-serif font-normal italic text-[#D6C3A5]">global teams.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#98A0AD]">
            Partnering with founders and product teams across the US, UK, EU &amp; UAE to ship
            conversion-focused frontends, booking workflows, and speed optimizations.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const Icon = SERVICE_ICONS[idx] ?? Cpu;
            return (
              <div
                key={service.index}
                className="service-card flex flex-col justify-between rounded-3xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-6 transition-colors duration-300 hover:border-emerald-400/40 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#D6C3A5]">/{service.index}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold tracking-tight text-[#F5F3EE]">
                    {service.title}
                  </h3>
                  <p className="mt-2 font-mono text-[11px] text-emerald-300/90">
                    {service.audience}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7B0BD]">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#F5F3EE]/10 pt-5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#CBD2DC]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6C3A5]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-col gap-2.5">
                  {service.index === '02' && onOpenDemoStudio && (
                    <button
                      type="button"
                      onClick={onOpenDemoStudio}
                      className="inline-flex items-center justify-between rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400 hover:text-[#060709]"
                    >
                      <span className="flex items-center gap-2">
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>Test Live AI Demos</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="inline-flex items-center justify-between rounded-xl border border-[#F5F3EE]/12 bg-[#12161E] px-4 py-3 text-xs font-semibold text-[#F5F3EE] transition-colors hover:border-emerald-400/45 hover:text-emerald-300"
                  >
                    <span>Request Scope &amp; Availability</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
