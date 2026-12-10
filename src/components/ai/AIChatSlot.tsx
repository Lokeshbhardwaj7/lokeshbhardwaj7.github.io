import React from 'react';
import { PROFILE, PROJECTS, SERVICES, TECH_STACK, TIMELINE } from '../../data/portfolioData';

/**
 * Clean modular AI Chatbot mount point & typed portfolio context registry.
 * Attach the interactive AI Assistant UI component directly inside `AIChatSlot`
 * on Lokesh's next command without modifying page sections or scroll logic.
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
  /** Optional custom renderer injected once the AI Assistant widget is mounted */
  renderWidget?: (context: AIChatContextPayload) => React.ReactNode;
}

export const AIChatSlot: React.FC<AIChatSlotProps> = ({ renderWidget }) => {
  const context = getPortfolioAIContext();

  return (
    <div
      id="ai-chatbot-mount"
      data-ai-ready="true"
      data-owner={context.profile.fullName}
      className="fixed right-5 bottom-5 z-40"
    >
      {renderWidget ? renderWidget(context) : null}
    </div>
  );
};
