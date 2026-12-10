import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { useAhmedabadTime } from '../hooks/useAhmedabadTime';
import { Magnetic } from './Magnetic';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'lab', label: 'Architecture Lab' },
  { id: 'work', label: 'Case Studies' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Timeline' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const istTime = useAhmedabadTime();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#F5F3EE]/10 bg-[#060709]/85 backdrop-blur-xl py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Monogram & Role */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero')}
          className="group flex items-center gap-3 text-left focus:outline-none"
          aria-label="Scroll to top"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5F3EE]/15 bg-[#0D1014] font-mono text-sm font-semibold tracking-tight text-[#F5F3EE] transition-colors group-hover:border-emerald-400/50 group-hover:text-emerald-300">
            {PROFILE.monogram}
          </span>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold tracking-wide text-[#F5F3EE]">
              {PROFILE.fullName}
            </p>
            <p className="font-mono text-[11px] text-[#98A0AD]">
              Senior Frontend Architect
            </p>
          </div>
        </button>

        {/* Center Nav */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#F5F3EE]/10 bg-[#0B0D11]/80 px-2 py-1 backdrop-blur-md md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#B8C0CC] transition-colors hover:bg-[#F5F3EE]/[0.07] hover:text-[#F5F3EE]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Telemetry + CTA */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#F5F3EE]/10 bg-[#0B0D11]/85 px-3 py-1.5 font-mono text-[11px] text-[#B8C0CC] lg:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-[#98A0AD]">AMD · IST</span>
            <span className="text-[#F5F3EE]">{istTime}</span>
          </div>

          <Magnetic strength={0.22}>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="hidden items-center gap-1.5 rounded-full bg-[#F5F3EE] px-4 py-2 text-xs font-semibold text-[#060709] transition-all hover:bg-emerald-300 sm:inline-flex"
            >
              <span>Start Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </Magnetic>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5F3EE]/15 bg-[#0B0D11] text-[#F5F3EE] md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#F5F3EE]/10 bg-[#080A0D]/98 px-4 pt-3 pb-6 backdrop-blur-2xl md:hidden">
          <div className="mb-4 flex items-center justify-between rounded-lg border border-[#F5F3EE]/10 bg-[#0D1014] px-3 py-2 font-mono text-xs text-[#B8C0CC]">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Ahmedabad, IN · Global Remote
            </span>
            <span className="text-[#F5F3EE]">{istTime} IST</span>
          </div>
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#E5E7EB] hover:bg-[#F5F3EE]/5"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-4 w-4 text-[#98A0AD]" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F3EE] px-4 py-2.5 text-sm font-semibold text-[#060709]"
            >
              <span>Discuss a Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
