import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Phone,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  CHATBOT_PRESETS,
  ChatLanguage,
  LeadRecord,
  PresetId,
} from '../../data/chatbotPresets';
import {
  clearCapturedLeadsForPreset,
  getLeadsForPreset,
  LEADS_UPDATED_EVENT,
  updateLeadStatus,
} from '../../utils/chatClient';

interface StaffMorningDigestProps {
  presetId: PresetId;
  language: ChatLanguage;
  isOwner?: boolean;
  onSwitchToCustomerView: () => void;
}

export const StaffMorningDigest: React.FC<StaffMorningDigestProps> = ({
  presetId,
  language,
  isOwner = false,
  onSwitchToCustomerView,
}) => {
  const preset = CHATBOT_PRESETS[presetId];
  const isDe = preset.hasBilingual && language === 'de';
  const isHarley = preset.themeMode === 'harley-ivory';
  const hasDualSegments = presetId === 'shahin';
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'academy' | 'clinic'>('all');
  const [leads, setLeads] = useState<LeadRecord[]>(() =>
    getLeadsForPreset(presetId)
  );

  useEffect(() => {
    setSegmentFilter('all');
  }, [presetId]);

  useEffect(() => {
    const sync = () => setLeads(getLeadsForPreset(presetId));
    sync();
    window.addEventListener(LEADS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(LEADS_UPDATED_EVENT, sync);
  }, [presetId]);

  const filteredLeads =
    hasDualSegments && segmentFilter !== 'all'
      ? leads.filter((l) => (l.segment ?? 'clinic') === segmentFilter)
      : leads;

  const academyCount = leads.filter((l) => l.segment === 'academy').length;
  const clinicCount = leads.filter((l) => (l.segment ?? 'clinic') === 'clinic').length;
  const pendingCount = leads.filter((l) => l.status !== 'completed').length;
  const urgentCount = leads.filter(
    (l) => l.priority === 'urgent' && l.status !== 'completed'
  ).length;
  const liveCount = leads.filter((l) => l.source === 'live-visitor').length;

  const handleToggleStatus = (lead: LeadRecord) => {
    const nextStatus = lead.status === 'completed' ? 'pending-callback' : 'completed';
    updateLeadStatus(lead.id, nextStatus);
  };

  return (
    <div
      data-lenis-prevent="true"
      className={`flex h-[min(640px,calc(100dvh-235px))] min-h-[440px] flex-col overflow-hidden rounded-3xl border lg:h-[min(680px,calc(100vh-170px))] lg:min-h-[520px] ${
        isHarley
          ? 'border-[#111827]/12 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.08)]'
          : 'border-[#F5F3EE]/14 bg-[#0B0D11] shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Top Morning Summary Header */}
      <div
        className={`shrink-0 border-b px-5 py-4 ${
          isHarley
            ? 'border-[#111827]/10 bg-[#FAF8F4]'
            : 'border-[#F5F3EE]/10 bg-[#080A0E]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                isHarley
                  ? 'border-[#B5904B]/40 bg-white text-[#8C6D32]'
                  : 'border-amber-400/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              <Sun className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  className={`text-sm font-semibold ${
                    isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'
                  }`}
                >
                  {isDe ? 'Rezeption Morgen-Digest' : 'Staff Morning Digest · 08:00 Brief'}
                </h3>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    isHarley
                      ? 'border-[#B5904B]/45 bg-[#B5904B]/12 text-[#8C6D32]'
                      : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  Live Queue
                </span>
              </div>
              <p
                className={`mt-0.5 font-mono text-[11px] ${
                  isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'
                }`}
              >
                {preset.businessName} ·{' '}
                {isDe
                  ? 'Nacht- & Live-Rückrufe automatisch sortiert'
                  : 'After-hours & live callbacks ready for reception'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => clearCapturedLeadsForPreset(presetId)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition-colors ${
                isHarley
                  ? 'border-[#111827]/15 bg-white text-[#475569] hover:text-[#0F172A]'
                  : 'border-[#F5F3EE]/12 bg-[#12161E] text-[#98A0AD] hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]'
              }`}
              title="Reset captured demo leads"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{isDe ? 'Zurücksetzen' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={onSwitchToCustomerView}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[10px] font-semibold transition-colors ${
                isHarley
                  ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                  : 'bg-[#F5F3EE] text-[#060709] hover:bg-emerald-300'
              }`}
            >
              <span>{isDe ? '+ Im Chat testen' : '+ Test in Chat'}</span>
            </button>
          </div>
        </div>

        {/* KPI Bar */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div
            className={`rounded-xl border px-3 py-2 ${
              isHarley ? 'border-[#111827]/10 bg-white' : 'border-[#F5F3EE]/10 bg-[#0D1016]'
            }`}
          >
            <p className={`font-mono text-[10px] uppercase ${isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'}`}>
              {isDe ? 'Offene Rückrufe' : 'Pending Callbacks'}
            </p>
            <p className={`mt-0.5 font-mono text-lg font-bold ${isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'}`}>
              {pendingCount}
            </p>
          </div>
          <div
            className={`rounded-xl border px-3 py-2 ${
              isHarley ? 'border-[#111827]/10 bg-white' : 'border-[#F5F3EE]/10 bg-[#0D1016]'
            }`}
          >
            <p className={`font-mono text-[10px] uppercase ${isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'}`}>
              {hasDualSegments ? 'Academy / Clinic' : isDe ? 'Dringend / Prio' : 'Urgent / Priority'}
            </p>
            <p className={`mt-0.5 font-mono text-lg font-bold ${isHarley ? 'text-[#8C6D32]' : 'text-amber-300'}`}>
              {hasDualSegments ? `${academyCount} / ${clinicCount}` : urgentCount}
            </p>
          </div>
          <div
            className={`rounded-xl border px-3 py-2 ${
              isHarley ? 'border-[#111827]/10 bg-white' : 'border-[#F5F3EE]/10 bg-[#0D1016]'
            }`}
          >
            <p className={`font-mono text-[10px] uppercase ${isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'}`}>
              {isDe ? 'Live erfasst' : 'Live Captured'}
            </p>
            <p className={`mt-0.5 font-mono text-lg font-bold ${isHarley ? 'text-[#0F172A]' : 'text-emerald-300'}`}>
              {liveCount}
            </p>
          </div>
        </div>

        {/* Prioritized Dual-Audience Filter for Shahin Academy vs Clinic */}
        {hasDualSegments && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All Queue (${leads.length})` },
                { id: 'academy', label: `Academy Delegates (${academyCount})` },
                { id: 'clinic', label: `Harley St Clinic Patients (${clinicCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSegmentFilter(tab.id)}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium transition-colors ${
                  segmentFilter === tab.id
                    ? 'bg-[#0F172A] text-white'
                    : 'border border-[#111827]/15 bg-white text-[#475569] hover:border-[#B5904B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Lead Queue */}
      <div
        data-lenis-prevent="true"
        className={`flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4 ${
          isHarley ? 'bg-white' : ''
        }`}
      >
        <div
          className={`rounded-xl border px-3 py-2 font-mono text-[10px] leading-relaxed ${
            isHarley
              ? 'border-[#111827]/10 bg-[#FAF8F4] text-[#475569]'
              : 'border-[#F5F3EE]/10 bg-[#080A0E] text-[#98A0AD]'
          }`}
        >
          {isDe
            ? 'Hinweis: Einträge mit "SAMPLE PREVIEW" sind Beispiel-Daten zur Demonstration. Echte Chat-Anfragen erscheinen als "LIVE CAPTURED".'
            : 'Note: Entries marked "SAMPLE PREVIEW" are demo walkthrough examples. Real visitor callbacks appear with a "LIVE CAPTURED" badge.'}
        </div>

        {filteredLeads.map((lead) => {
          const isCompleted = lead.status === 'completed';
          const isUrgent = lead.priority === 'urgent';
          const isLive = lead.source === 'live-visitor';

          return (
            <div
              key={lead.id}
              className={`rounded-2xl border p-4 transition-colors ${
                isHarley
                  ? isCompleted
                    ? 'border-[#111827]/10 bg-[#FAF8F4] opacity-65'
                    : isLive
                      ? 'border-[#B5904B] bg-[#FAF8F4]'
                      : 'border-[#111827]/12 bg-[#FAF8F4]'
                  : isCompleted
                    ? 'border-[#F5F3EE]/8 bg-[#090B0F] opacity-65'
                    : isLive
                      ? 'border-emerald-400/35 bg-[#0F1716]'
                      : 'border-[#F5F3EE]/12 bg-[#10141C]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase ${
                      isUrgent
                        ? 'border border-rose-400/35 bg-rose-500/15 text-rose-200'
                        : lead.priority === 'booking'
                          ? 'border border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                          : 'border border-[#D6C3A5]/35 bg-[#D6C3A5]/10 text-[#D6C3A5]'
                    }`}
                  >
                    {isUrgent ? (
                      <AlertCircle className="h-3 w-3" />
                    ) : (
                      <ClipboardList className="h-3 w-3" />
                    )}
                    <span>{lead.priority}</span>
                  </span>

                  <span className="rounded-md border border-[#F5F3EE]/12 bg-[#060709] px-1.5 py-0.5 font-mono text-[10px] text-[#CBD2DC] uppercase">
                    {lead.preferredLang}
                  </span>

                  {hasDualSegments && lead.segment && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        lead.segment === 'academy'
                          ? 'border border-[#B5904B]/45 bg-[#B5904B]/15 text-[#7A5E28]'
                          : 'border border-[#0F172A]/20 bg-[#0F172A] text-white'
                      }`}
                    >
                      {lead.segment === 'academy' ? 'Academy Delegate' : 'Clinic Patient'}
                    </span>
                  )}

                  {isLive ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>LIVE CAPTURED</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F5F3EE]/15 bg-[#060709] px-2 py-0.5 font-mono text-[10px] text-[#98A0AD]">
                      <span>SAMPLE PREVIEW</span>
                    </span>
                  )}
                </div>

                <span className="flex items-center gap-1 font-mono text-[11px] text-[#98A0AD]">
                  <CalendarClock className="h-3 w-3" />
                  <span>{lead.timestamp}</span>
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className={`text-sm font-semibold ${isHarley ? 'text-[#0F172A]' : 'text-[#F5F3EE]'}`}>
                    {lead.name}
                  </h4>
                  <a
                    href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                    className={`mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs hover:underline ${
                      isHarley ? 'text-[#7A5E28]' : 'text-emerald-300'
                    }`}
                  >
                    <Phone className="h-3 w-3" />
                    <span>{lead.phone}</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(lead)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                    isHarley
                      ? isCompleted
                        ? 'border-[#B5904B] bg-[#B5904B]/15 text-[#7A5E28]'
                        : 'border-[#111827]/15 bg-white text-[#0F172A] hover:border-[#B5904B]'
                      : isCompleted
                        ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                        : 'border-[#F5F3EE]/15 bg-[#080A0E] text-[#F5F3EE] hover:border-emerald-400/45 hover:text-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {isCompleted
                      ? isDe
                        ? 'Erledigt'
                        : 'Called Back'
                      : isDe
                        ? 'Als erledigt markieren'
                        : 'Mark Called Back'}
                  </span>
                </button>
              </div>

              <p
                className={`mt-2.5 rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                  isHarley
                    ? 'border-[#111827]/10 bg-white text-[#1E293B]'
                    : 'border-[#F5F3EE]/8 bg-[#060709]/80 text-[#CBD2DC]'
                }`}
              >
                {lead.inquiry}
              </p>

              {lead.extraContext && (
                <p className={`mt-2 font-mono text-[10px] ${isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'}`}>
                  Context: {lead.extraContext}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Automation Footer */}
      <div
        className={`shrink-0 border-t px-5 py-3 ${
          isHarley
            ? 'border-[#111827]/10 bg-[#FAF8F4]'
            : 'border-[#F5F3EE]/10 bg-[#080A0E]'
        }`}
      >
        <p className={`font-mono text-[11px] ${isHarley ? 'text-[#475569]' : 'text-[#98A0AD]'}`}>
          {isOwner
            ? isDe
              ? 'Google Sheets / Apps Script Webhook aktiv über LEAD_WEBHOOK_URL.'
              : 'Owner Mode: Google Sheets / Apps Script morning digest synced via LEAD_WEBHOOK_URL.'
            : isDe
              ? 'Automatische 08:00-Uhr-Zusammenfassung · Neue Rückrufanfragen landen direkt im Empfangs-Postfach.'
              : 'Automated 08:00 AM Reception Summary · New callbacks sync directly to your reception inbox.'}
        </p>
      </div>
    </div>
  );
};
