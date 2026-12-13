import React, { useEffect, useState } from 'react';
import { Bot, MessageSquareText, Sparkles } from 'lucide-react';
import { PROFILE, PROJECTS, SERVICES, TECH_STACK, TIMELINE } from '../../data/portfolioData';
import { ChatConversationPanel } from './ChatConversationPanel';

/**
 * Clean modular AI Chatbot mount point & typed portfolio context registry.
 */
export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface AIChatContextPayload {
  profile: typeof PROFILE;
  projects: typeof PROJECTS;
  timeline: typeof TIMELINE;
  services: typeof SERVICES;
  stack: typeof TECH_STACK;
}

export function getPortfolioAIContext(): AIChatContextPayload {
  return {
    profile: PROFILE,
    projects: PROJECTS,
    timeline: TIMELINE,
    services: SERVICES,
    stack: TECH_STACK,
  };
}

export interface AIChatSlotProps {
  /** Optional custom renderer override */
  renderWidget?: (context: AIChatContextPayload) => React.ReactNode;
}

export const AIChatSlot: React.FC<AIChatSlotProps> = ({
  renderWidget,
}) => {
  const context = getPortfolioAIContext();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (renderWidget) {
    return (
      <div
        id="ai-chatbot-mount"
        data-ai-ready="true"
        data-owner={context.profile.fullName}
        className="fixed right-4 bottom-4 z-40 sm:right-5 sm:bottom-5"
      >
        {renderWidget(context)}
      </div>
    );
  }

  return (
    <div
      id="ai-chatbot-mount"
      data-ai-ready="true"
      data-owner={context.profile.fullName}
      className="fixed right-4 bottom-4 z-40 flex flex-col items-end sm:right-5 sm:bottom-5"
    >
      {open ? (
        <div className="w-[calc(100vw-2rem)] max-w-[410px] origin-bottom-right">
          <ChatConversationPanel
            presetId="portfolio"
            language="en"
            compact
            onClose={() => setOpen(false)}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Lokesh Bhardwaj AI Assistant"
          className="group inline-flex items-center gap-2.5 rounded-full border border-emerald-400/40 bg-[#0D1214]/95 px-4 py-2.5 text-xs font-semibold text-[#F5F3EE] shadow-[0_14px_40px_rgba(16,185,129,0.18)] backdrop-blur-xl transition-all hover:border-emerald-300 hover:bg-emerald-400 hover:text-[#060709]"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 group-hover:bg-[#060709]" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 group-hover:bg-[#060709]" />
          </span>
          <Bot className="h-4 w-4 text-emerald-300 group-hover:text-[#060709]" />
          <span>Ask Lokesh AI</span>
          <Sparkles className="hidden h-3.5 w-3.5 text-[#D6C3A5] group-hover:text-[#060709] sm:inline" />
        </button>
      )}
    </div>
  );
};

export { MessageSquareText };
