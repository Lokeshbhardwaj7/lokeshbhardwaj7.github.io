import React, { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Globe2, X } from 'lucide-react';
import { ChatLanguage, PresetId } from '../../data/chatbotPresets';
import { fetchLiveSlots } from '../../utils/chatClient';
import {
  generateSmartOpenSlots,
  LiveSlotsResult,
  OpenSlotItem,
} from '../../utils/liveSlots';

interface LiveSlotPickerCardProps {
  presetId: PresetId;
  language: ChatLanguage;
  accessKey?: string;
  isHarley?: boolean;
  onSelectSlot: (prefillText: string) => void;
  onClose?: () => void;
}

export const LiveSlotPickerCard: React.FC<LiveSlotPickerCardProps> = ({
  presetId,
  language,
  accessKey,
  isHarley = false,
  onSelectSlot,
  onClose,
}) => {
  const isDe = language === 'de';
  const isFa = language === 'fa';

  const [slotsData, setSlotsData] = useState<LiveSlotsResult>(() =>
    generateSmartOpenSlots(presetId, language)
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    () => generateSmartOpenSlots(presetId, language).slots[0]?.id || ''
  );

  useEffect(() => {
    let cancelled = false;
    const initial = generateSmartOpenSlots(presetId, language);
    setSlotsData(initial);
    setSelectedSlotId(initial.slots[0]?.id || '');

    void fetchLiveSlots(presetId, language, accessKey).then((res) => {
      if (cancelled || !res.slots.length) return;
      setSlotsData(res);
      setSelectedSlotId(res.slots[0].id);
    });

    return () => {
      cancelled = true;
    };
  }, [presetId, language, accessKey]);

  const activeSlot: OpenSlotItem | undefined =
    slotsData.slots.find((s) => s.id === selectedSlotId) ?? slotsData.slots[0];

  const handleConfirm = () => {
    if (!activeSlot) return;
    const prefill = isDe
      ? `Terminwunsch: ${activeSlot.dayLabel} (${activeSlot.dateLabel}) um ${activeSlot.timeLabel} — ${activeSlot.practitionerOrService}`
      : isFa
        ? `درخواست رزرو زمان: ${activeSlot.dayLabel} (${activeSlot.dateLabel}) ساعت ${activeSlot.timeLabel} — ${activeSlot.practitionerOrService}`
        : `Preferred Slot: ${activeSlot.dayLabel} (${activeSlot.dateLabel}) at ${activeSlot.timeLabel} — ${activeSlot.practitionerOrService}`;
    onSelectSlot(prefill);
  };

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className={`rounded-2xl border p-3.5 shadow-lg ${
        isHarley
          ? 'border-[#B5904B]/45 bg-[#FAF8F4]'
          : 'border-emerald-400/30 bg-[#0D1218]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p
            className={`flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
              isHarley ? 'text-[#8C6D32]' : 'text-emerald-300'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>
              {isDe
                ? 'Nächste freie Terminfenster'
                : isFa
                  ? 'نوبت‌های آزاد و قابل رزرو'
                  : 'Next Open Reception Slots'}
            </span>
          </p>
          <p
            className={`mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] ${
              isHarley ? 'text-[#64748B]' : 'text-[#98A0AD]'
            }`}
          >
            <Globe2 className="h-3 w-3" />
            <span>{slotsData.timezoneShort}</span>
            <span>·</span>
            <span
              className={
                slotsData.source === 'google-calendar'
                  ? isHarley
                    ? 'font-semibold text-[#8C6D32]'
                    : 'font-semibold text-emerald-300'
                  : undefined
              }
            >
              {slotsData.source === 'google-calendar'
                ? 'Live Calendar Sync'
                : slotsData.lastSyncedLabel}
            </span>
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={`rounded-md p-1 ${
              isHarley
                ? 'text-[#64748B] hover:text-[#0F172A]'
                : 'text-[#98A0AD] hover:text-[#F5F3EE]'
            }`}
            aria-label="Hide live slots"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {slotsData.slots.map((slot) => {
          const isSelected = slot.id === activeSlot?.id;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelectedSlotId(slot.id)}
              className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                isFa ? 'text-right' : 'text-left'
              } ${
                isSelected
                  ? isHarley
                    ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-sm'
                    : 'border-emerald-400 bg-emerald-400/15 text-[#F5F3EE]'
                  : isHarley
                    ? 'border-[#111827]/12 bg-white text-[#1E293B] hover:border-[#B5904B]'
                    : 'border-[#F5F3EE]/12 bg-[#080A0E] text-[#CBD2DC] hover:border-emerald-400/45'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`font-mono text-[10px] uppercase ${
                    isSelected
                      ? isHarley
                        ? 'text-[#D6C3A5]'
                        : 'text-emerald-300'
                      : isHarley
                        ? 'text-[#8C6D32]'
                        : 'text-emerald-300'
                  }`}
                >
                  {slot.dayLabel} · {slot.dateLabel}
                </span>
                {slot.status === 'last-slot' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                      isSelected
                        ? isHarley
                          ? 'bg-[#B5904B] text-white'
                          : 'bg-emerald-400 text-[#060709]'
                        : isHarley
                          ? 'bg-[#B5904B]/15 text-[#8C6D32]'
                          : 'bg-amber-400/15 text-amber-300'
                    }`}
                  >
                    {isDe ? 'Beliebt' : isFa ? 'ظرفیت محدود' : 'Popular'}
                  </span>
                )}
              </div>

              <span className="mt-1 text-sm font-bold tracking-tight">
                {slot.timeLabel}
              </span>
              <span
                className={`mt-0.5 line-clamp-1 text-[11px] ${
                  isSelected
                    ? isHarley
                      ? 'text-white/80'
                      : 'text-[#CBD2DC]'
                    : isHarley
                      ? 'text-[#64748B]'
                      : 'text-[#98A0AD]'
                }`}
              >
                {slot.practitionerOrService}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleConfirm}
        disabled={!activeSlot}
        className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[11px] font-semibold transition-colors disabled:opacity-50 ${
          isHarley
            ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
            : 'bg-[#F5F3EE] text-[#060709] hover:bg-emerald-300'
        }`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>
          {isDe
            ? 'Diesen Termin unverbindlich reservieren ->'
            : isFa
              ? 'رزرو موقت این زمان (۳۰ ثانیه) ->'
              : 'Hold This Slot (30s Request) ->'}
        </span>
      </button>
    </div>
  );
};
