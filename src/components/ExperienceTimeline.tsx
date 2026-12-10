import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, GraduationCap, MapPin } from 'lucide-react';
import { TIMELINE } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const ExperienceTimeline: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.timeline-track',
              start: 'top 75%',
              end: 'bottom 75%',
              scrub: 0.6,
            },
          }
        );
      }

      gsap.fromTo(
        '.timeline-item',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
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
      id="experience"
      ref={sectionRef}
      className="relative border-t border-[#F5F3EE]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14">
          <p className="font-mono text-xs tracking-[0.2em] text-emerald-300 uppercase">
            [ 04 ] · Career &amp; Academic Foundation
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F3EE] sm:text-4xl lg:text-5xl">
            Verified trajectory{' '}
            <span className="font-serif font-normal italic text-[#D6C3A5]">since 2016.</span>
          </h2>
        </div>

        {/* Vertical Timeline Track */}
        <div className="timeline-track relative pl-8 sm:pl-12">
          {/* Base rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-3 w-px bg-[#F5F3EE]/12 sm:left-4"
          />
          {/* Scroll-animated Emerald Beam */}
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-3 w-px origin-top bg-gradient-to-b from-emerald-400 via-emerald-300 to-[#D6C3A5] sm:left-4"
          />

          <div className="space-y-8">
            {TIMELINE.map((entry) => {
              const isWork = entry.type === 'work';
              return (
                <div
                  key={entry.id}
                  className="timeline-item relative rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5 transition-colors hover:border-[#F5F3EE]/25 sm:p-7"
                >
                  {/* Node marker */}
                  <span
                    className={`absolute top-6 -left-[29px] flex h-6 w-6 items-center justify-center rounded-full border sm:-left-[44px] ${
                      isWork
                        ? 'border-emerald-400 bg-[#060709] text-emerald-300'
                        : 'border-[#D6C3A5]/60 bg-[#060709] text-[#D6C3A5]'
                    }`}
                  >
                    {isWork ? (
                      <Briefcase className="h-3 w-3" />
                    ) : (
                      <GraduationCap className="h-3 w-3" />
                    )}
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-emerald-300">
                      {entry.period}
                    </span>
                    {entry.badge && (
                      <span className="rounded-full border border-[#D6C3A5]/30 bg-[#D6C3A5]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#D6C3A5]">
                        {entry.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-xl font-bold text-[#F5F3EE]">{entry.roleOrDegree}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[#B8C0CC]">
                    <span className="font-medium text-[#F5F3EE]">{entry.organization}</span>
                    <span className="flex items-center gap-1 text-xs text-[#98A0AD]">
                      <MapPin className="h-3 w-3 text-[#D6C3A5]" />
                      {entry.location}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {entry.highlights.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A7B0BD]"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
