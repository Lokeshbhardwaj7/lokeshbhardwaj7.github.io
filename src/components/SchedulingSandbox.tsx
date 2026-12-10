import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';

interface TimeSlot {
  id: string;
  time: string;
  label: string;
  eventType: 'Assembly' | 'Paid Event' | 'Workshop';
  capacity: number;
  reserved: number;
  assignedPlayer: string | null;
}

interface DaySchedule {
  key: string;
  dayShort: string;
  dateNum: string;
  slots: TimeSlot[];
}

const INITIAL_SCHEDULE: DaySchedule[] = [
  {
    key: 'mon',
    dayShort: 'MON',
    dateNum: '14',
    slots: [
      {
        id: 'mon-0900',
        time: '09:00 EST',
        label: 'Lincoln Elementary Assembly',
        eventType: 'Assembly',
        capacity: 2,
        reserved: 2,
        assignedPlayer: 'Roster #HW-04 (Confirmed)',
      },
      {
        id: 'mon-1330',
        time: '13:30 EST',
        label: 'Oakridge Prep Showcase',
        eventType: 'Paid Event',
        capacity: 2,
        reserved: 1,
        assignedPlayer: 'Roster #HW-11',
      },
    ],
  },
  {
    key: 'tue',
    dayShort: 'TUE',
    dateNum: '15',
    slots: [
      {
        id: 'tue-1000',
        time: '10:00 EST',
        label: 'Westfield District Game',
        eventType: 'Paid Event',
        capacity: 2,
        reserved: 1,
        assignedPlayer: 'Roster #HW-08',
      },
      {
        id: 'tue-1500',
        time: '15:00 EST',
        label: 'Unassigned School Slot',
        eventType: 'Assembly',
        capacity: 2,
        reserved: 0,
        assignedPlayer: null,
      },
    ],
  },
  {
    key: 'wed',
    dayShort: 'WED',
    dateNum: '16',
    slots: [
      {
        id: 'wed-0930',
        time: '09:30 EST',
        label: 'Riverdale Middle Assembly',
        eventType: 'Assembly',
        capacity: 1,
        reserved: 1,
        assignedPlayer: 'Roster #HW-02 (Locked)',
      },
      {
        id: 'wed-1400',
        time: '14:00 EST',
        label: 'Summit Youth Clinic',
        eventType: 'Workshop',
        capacity: 3,
        reserved: 1,
        assignedPlayer: 'Roster #HW-09',
      },
    ],
  },
  {
    key: 'thu',
    dayShort: 'THU',
    dateNum: '17',
    slots: [
      {
        id: 'thu-1100',
        time: '11:00 EST',
        label: 'Bayview Charter Assembly',
        eventType: 'Assembly',
        capacity: 2,
        reserved: 0,
        assignedPlayer: null,
      },
      {
        id: 'thu-1730',
        time: '17:30 EST',
        label: 'Metro Arena Exhibition',
        eventType: 'Paid Event',
        capacity: 2,
        reserved: 2,
        assignedPlayer: 'Roster #HW-01 (Full)',
      },
    ],
  },
];

const ASSEMBLY_STEPS = [
  { id: 1, label: '01 Date Confirm' },
  { id: 2, label: '02 Group & Player' },
  { id: 3, label: '03 School & Driver' },
];

export const SchedulingSandbox: React.FC = () => {
  const [schedule, setSchedule] = useState<DaySchedule[]>(INITIAL_SCHEDULE);
  const [selectedDayKey, setSelectedDayKey] = useState<string>('mon');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [guardAlert, setGuardAlert] = useState<{
    slotId: string;
    message: string;
    canAutoResolve: boolean;
  } | null>(null);
  const [lastActionLog, setLastActionLog] = useState<string>(
    'STATE_SYNC: FullCalendar + Vuex slot guard active'
  );

  const activeDay = schedule.find((d) => d.key === selectedDayKey) ?? schedule[0];

  const handleAssignEvent = (slot: TimeSlot) => {
    // Deterministic overbooking guard check
    if (slot.reserved >= slot.capacity) {
      setGuardAlert({
        slotId: slot.id,
        message: `OVERBOOKING_BLOCKED: "${slot.label}" reached ${slot.reserved}/${slot.capacity} max capacity.`,
        canAutoResolve: true,
      });
      setLastActionLog(
        `GUARD_INTERCEPT [${slot.id}]: Prevented collision (${slot.reserved}/${slot.capacity})`
      );
      return;
    }

    setGuardAlert(null);
    setSchedule((prev) =>
      prev.map((day) =>
        day.key !== selectedDayKey
          ? day
          : {
              ...day,
              slots: day.slots.map((s) =>
                s.id !== slot.id
                  ? s
                  : {
                      ...s,
                      reserved: s.reserved + 1,
                      assignedPlayer: s.assignedPlayer ?? 'Roster #HW-15 (Assigned)',
                    }
              ),
            }
      )
    );
    setActiveStep((prev) => (prev < 3 ? prev + 1 : 3));
    setLastActionLog(
      `RESERVE_COMMIT [${slot.id}]: Capacity ${slot.reserved + 1}/${slot.capacity} verified`
    );
  };

  const handleReleaseSlot = (slot: TimeSlot) => {
    if (slot.reserved === 0) return;
    setGuardAlert(null);
    setSchedule((prev) =>
      prev.map((day) =>
        day.key !== selectedDayKey
          ? day
          : {
              ...day,
              slots: day.slots.map((s) =>
                s.id !== slot.id
                  ? s
                  : {
                      ...s,
                      reserved: s.reserved - 1,
                      assignedPlayer: s.reserved - 1 === 0 ? null : s.assignedPlayer,
                    }
              ),
            }
      )
    );
    setLastActionLog(`SLOT_RELEASED [${slot.id}]: Capacity freed for scheduling`);
  };

  const handleAutoResolve = () => {
    // Find first day with available capacity
    for (const day of schedule) {
      const openSlot = day.slots.find((s) => s.reserved < s.capacity);
      if (openSlot) {
        setSelectedDayKey(day.key);
        setGuardAlert(null);
        setSchedule((prev) =>
          prev.map((d) =>
            d.key !== day.key
              ? d
              : {
                  ...d,
                  slots: d.slots.map((s) =>
                    s.id !== openSlot.id
                      ? s
                      : {
                          ...s,
                          reserved: s.reserved + 1,
                          assignedPlayer: s.assignedPlayer ?? 'Roster #HW-19 (Auto-Routed)',
                        }
                  ),
                }
          )
        );
        setActiveStep(2);
        setLastActionLog(
          `AUTO_ROUTE: Redirected safely to ${day.dayShort} ${day.dateNum} (${openSlot.time})`
        );
        return;
      }
    }
  };

  const handleReset = () => {
    setSchedule(INITIAL_SCHEDULE);
    setSelectedDayKey('mon');
    setActiveStep(1);
    setGuardAlert(null);
    setLastActionLog('STATE_RESET: Restored baseline calendar telemetry');
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#F5F3EE]/12 bg-[#0B0D11] p-5 sm:p-6">
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-emerald-300 uppercase">
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Interactive Production Pattern · Harlem Wizards</span>
            </div>
            <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#F5F3EE] sm:text-xl">
              Live Scheduling &amp; Overbooking Guard
            </h3>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5F3EE]/12 bg-[#12161E] px-2.5 py-1.5 font-mono text-[11px] text-[#B8C0CC] transition-colors hover:border-[#F5F3EE]/25 hover:text-[#F5F3EE]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Multi-Step Assembly Flow Indicator */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#F5F3EE]/8 bg-[#07090C] p-2">
          {ASSEMBLY_STEPS.map((step) => {
            const completed = activeStep > step.id;
            const current = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`rounded-lg px-2 py-1.5 text-left font-mono text-[10px] transition-colors sm:text-[11px] ${
                  current
                    ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : completed
                      ? 'bg-[#10141C] text-emerald-400'
                      : 'text-[#848D9B] hover:text-[#D1D5DB]'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </div>

        {/* Day Selector */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {schedule.map((day) => {
            const isSelected = day.key === selectedDayKey;
            const totalCap = day.slots.reduce((acc, s) => acc + s.capacity, 0);
            const totalRes = day.slots.reduce((acc, s) => acc + s.reserved, 0);
            const isDayFull = totalRes >= totalCap;

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => {
                  setSelectedDayKey(day.key);
                  setGuardAlert(null);
                }}
                className={`flex flex-col items-center rounded-xl border px-2 py-2.5 transition-all ${
                  isSelected
                    ? 'border-emerald-400/55 bg-emerald-500/10 text-[#F5F3EE]'
                    : 'border-[#F5F3EE]/10 bg-[#0E1117] text-[#98A0AD] hover:border-[#F5F3EE]/25'
                }`}
              >
                <span className="font-mono text-[10px] tracking-wider uppercase">
                  {day.dayShort}
                </span>
                <span className="mt-0.5 text-base font-bold text-[#F5F3EE]">{day.dateNum}</span>
                <span
                  className={`mt-1 rounded px-1.5 py-0.5 font-mono text-[9px] ${
                    isDayFull
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {totalRes}/{totalCap}
                </span>
              </button>
            );
          })}
        </div>

        {/* Slot Cards */}
        <div className="mt-4 space-y-2.5">
          {activeDay.slots.map((slot) => {
            const isFull = slot.reserved >= slot.capacity;
            const isUnassigned = !slot.assignedPlayer;
            const fillPercent = Math.round((slot.reserved / slot.capacity) * 100);

            return (
              <div
                key={slot.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  guardAlert?.slotId === slot.id
                    ? 'border-rose-500/60 bg-rose-500/[0.07]'
                    : 'border-[#F5F3EE]/10 bg-[#0F131A]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-medium text-[#D6C3A5]">
                        {slot.time}
                      </span>
                      <span className="rounded border border-[#F5F3EE]/10 bg-[#171B24] px-1.5 py-0.5 font-mono text-[10px] text-[#B8C0CC]">
                        {slot.eventType}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          isFull
                            ? 'bg-amber-500/15 text-amber-300'
                            : isUnassigned
                              ? 'bg-slate-500/20 text-slate-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {isFull ? 'CAPACITY_FULL' : isUnassigned ? 'UNASSIGNED' : 'OPEN_SLOT'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#F5F3EE]">{slot.label}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-[#98A0AD]">
                      <UserCheck className="h-3 w-3 text-emerald-400" />
                      {slot.assignedPlayer ?? 'Awaiting player/driver assignment'}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5">
                    {slot.reserved > 0 && (
                      <button
                        type="button"
                        onClick={() => handleReleaseSlot(slot)}
                        className="rounded-lg border border-[#F5F3EE]/12 bg-[#151A24] px-2.5 py-1.5 font-mono text-[11px] text-[#B8C0CC] transition-colors hover:border-[#F5F3EE]/30 hover:text-[#F5F3EE]"
                      >
                        Free -1
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAssignEvent(slot)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                        isFull
                          ? 'border border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                          : 'bg-emerald-400 text-[#060709] hover:bg-emerald-300'
                      }`}
                    >
                      {isFull ? (
                        <>
                          <ShieldAlert className="h-3 w-3" />
                          Test Collision
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          Assign (+1)
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1C222D]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${fillPercent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-[#B8C0CC]">
                    {slot.reserved}/{slot.capacity} slots
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Overbooking Guard Alert Banner */}
        {guardAlert && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/45 bg-rose-500/10 p-3 text-xs text-rose-100">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span className="font-mono text-[11px] leading-snug">{guardAlert.message}</span>
            </div>
            {guardAlert.canAutoResolve && (
              <button
                type="button"
                onClick={handleAutoResolve}
                className="inline-flex items-center gap-1 rounded-lg bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#060709] hover:bg-emerald-300"
              >
                <Sparkles className="h-3 w-3" />
                Route to Open Slot
              </button>
            )}
          </div>
        )}
      </div>

      {/* Live State Telemetry Footer */}
      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#F5F3EE]/8 bg-[#060709] px-3 py-2 font-mono text-[11px] text-emerald-300">
        <span className="flex items-center gap-2 truncate">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="truncate">{lastActionLog}</span>
        </span>
      </div>
    </div>
  );
};
