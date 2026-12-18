import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BentoSection } from './components/BentoSection';
import { CaseStudies } from './components/CaseStudies';
import { ServicesSection } from './components/ServicesSection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MagneticCursor } from './components/Magnetic';
import { AIChatSlot } from './components/ai/AIChatSlot';
import {
  ChatLanguage,
  PresetId,
  resolveDemoPresetFromSearch,
} from './data/chatbotPresets';

const DemoStudio = React.lazy(() =>
  import('./components/ai/DemoStudio').then((m) => ({ default: m.DemoStudio }))
);

gsap.registerPlugin(ScrollTrigger);

function readStudioRouteState(): {
  preset: PresetId | null;
  lang?: ChatLanguage;
  embed: boolean;
  urlKey?: string;
  studioMode: boolean;
} {
  if (typeof window === 'undefined') {
    return { preset: null, embed: false, studioMode: false };
  }
  const params = new URLSearchParams(window.location.search);
  const preset = resolveDemoPresetFromSearch(window.location.search);
  const rawLang = params.get('lang')?.trim().toLowerCase();
  const lang: ChatLanguage | undefined =
    rawLang === 'de' ? 'de' : rawLang === 'fa' ? 'fa' : rawLang === 'en' ? 'en' : undefined;
  const embed = params.get('embed') === '1';
  const urlKey = params.get('key')?.trim() || undefined;
  const studioMode = params.get('studio') === '1';
  return { preset, lang, embed, urlKey, studioMode };
}

export const App: React.FC = () => {
  const lenisRef = useRef<Lenis | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [routeState, setRouteState] = useState(readStudioRouteState);

  useEffect(() => {
    const handlePopState = () => {
      setRouteState(readStudioRouteState());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (routeState.preset) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: prefersReduced ? 0.1 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Ensure ScrollTrigger positions recalculate cleanly after fonts & images load
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [routeState.preset]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (modalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [modalOpen]);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const openDemoStudio = useCallback((presetId: PresetId = 'bitriol') => {
    const url = new URL(window.location.href);
    url.searchParams.set('demo', presetId);
    url.searchParams.delete('embed');
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setRouteState((prev) => ({
      preset: presetId,
      embed: false,
      studioMode: prev.studioMode,
      urlKey: prev.urlKey,
    }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const exitDemoStudio = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('demo');
    url.searchParams.delete('lang');
    url.searchParams.delete('embed');
    url.searchParams.delete('key');
    url.searchParams.delete('studio');
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setRouteState({ preset: null, embed: false, studioMode: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (routeState.preset) {
    return (
      <div className="relative min-h-screen bg-[#060709] text-[#F5F3EE] selection:bg-emerald-500/30 selection:text-emerald-200">
        {!routeState.embed && <MagneticCursor />}
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#060709] font-mono text-xs text-emerald-300">
              Loading AI Studio...
            </div>
          }
        >
          <DemoStudio
            activePreset={routeState.preset}
            initialLang={routeState.lang}
            embedMode={routeState.embed}
            urlKey={routeState.urlKey}
            initialStudioMode={routeState.studioMode}
            onSelectPreset={openDemoStudio}
            onExitStudio={exitDemoStudio}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#060709] text-[#F5F3EE] selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Subtle architectural film grain */}
      <div aria-hidden="true" className="grain-overlay pointer-events-none fixed inset-0 z-0" />

      {/* Desktop custom magnetic pointer */}
      <MagneticCursor />

      <Navbar onNavigate={handleNavigate} />

      <main className="relative z-10">
        <Hero onNavigate={handleNavigate} />
        <BentoSection />
        <CaseStudies onModalToggle={setModalOpen} />
        <ServicesSection onNavigate={handleNavigate} />
        <ExperienceTimeline />
        <ContactSection />
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Floating Portfolio AI Assistant (Public) */}
      <AIChatSlot />
    </div>
  );
};

export default App;
