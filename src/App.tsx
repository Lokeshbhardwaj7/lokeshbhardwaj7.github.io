import React, { useCallback, useEffect, useRef, useState } from 'react';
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

gsap.registerPlugin(ScrollTrigger);

export const App: React.FC = () => {
  const lenisRef = useRef<Lenis | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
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
  }, []);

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

      {/* Clean modular mount point ready for interactive AI Chatbot integration */}
      <AIChatSlot />
    </div>
  );
};

export default App;
