import React from 'react';
import { PROFILE } from '../data/portfolioData';
import { useAhmedabadTime } from '../hooks/useAhmedabadTime';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const istTime = useAhmedabadTime();

  return (
    <footer className="border-t border-[#F5F3EE]/10 bg-[#050608] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5F3EE]/15 bg-[#0D1014] font-mono text-sm font-semibold text-[#F5F3EE]">
                {PROFILE.monogram}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#F5F3EE]">{PROFILE.fullName}</p>
                <p className="font-mono text-xs text-[#98A0AD]">
                  {PROFILE.role} · {PROFILE.location}
                </p>
              </div>
            </div>
            <p className="mt-3 font-mono text-xs text-[#666F7D]">
              Local Time: {istTime} IST · Delivering for {PROFILE.globalMarkets}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-[#98A0AD]">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="transition-colors hover:text-[#F5F3EE]"
            >
              Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigate('work')}
              className="transition-colors hover:text-[#F5F3EE]"
            >
              Case Studies
            </button>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="transition-colors hover:text-[#F5F3EE]"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => onNavigate('experience')}
              className="transition-colors hover:text-[#F5F3EE]"
            >
              Timeline
            </button>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-emerald-300"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-emerald-300"
            >
              Email
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
