import { useState } from 'react';
import { Check, Minus, Moon, Sun, X } from 'lucide-react';
import { HistoryCalendar } from '../../components/Calendar/HistoryCalendar';
import { PersonalInsightsView } from '../../components/Insights/PersonalInsightsView';
import { SkinProgressView } from '../../components/SkinProgress/SkinProgressView';
import { WEEKDAY_LABELS } from '../../data/routineSchedule';
import type { SkinProgressSavePayload } from '../../hooks/useSkinProgress';
import type { PersonalInsightsSummary } from '../../services/insightsService';
import { routineService } from '../../services/routineService';
import { getDayRecords } from '../../services/trackingService';
import type { RoutineSessionType, ScheduleConfig } from '../../types/routine';
import type { SkinProgressEntry } from '../../types/skinProgress';
import type { RoutineRecord, RoutineStatistics } from '../../types/tracking';
import {
  formatReadableDate,
  formatTimestampTime,
  parseLocalDateKey,
} from '../../utils/dateUtils';

interface HistoryPageProps {
  now: Date;
  todayKey: string;
  records: Record<string, RoutineRecord>;
  earliestTrackedDateKey: string | null;
  statistics: RoutineStatistics;
  scheduleConfig: ScheduleConfig;
  insights: PersonalInsightsSummary;
  skinEntries: SkinProgressEntry[];
  skinPhotoUrls: Record<string, string>;
  onSaveSkinEntry: (payload: SkinProgressSavePayload) => Promise<void>;
  onDeleteSkinEntry: (id: string) => Promise<void>;
}

function SessionDetailBlock({
  session,
  dateKey,
  record,
  todayKey,
  scheduleConfig,
}: {
  session: RoutineSessionType;
  dateKey: string;
  record: RoutineRecord;
  todayKey: string;
  scheduleConfig: ScheduleConfig;
}) {
  const date = parseLocalDateKey(dateKey);
  const weekday = record.weekday;
  const steps = routineService.getSteps(weekday, session, scheduleConfig);
  const label = routineService.getLabel(weekday, session, scheduleConfig);
  const completedMap = new Map(
    record.completedSteps.map((c) => [c.stepId, c.completedAt])
  );
  const skippedSet = new Set(record.skippedStepIds);
  const Icon = session === 'morning' ? Sun : Moon;

  const isPastDay = dateKey < todayKey;
  let statusText = 'Not started';
  let statusClass = 'text-[#4B5563] bg-[#F1F3F5] border border-[#D1D5DB]';

  if (record.status === 'completed') {
    statusText = record.completedAt
      ? `Completed · ${formatTimestampTime(record.completedAt)}`
      : 'Completed';
    statusClass = 'text-[#2E5A44] bg-[#EAF1ED] border border-[#B5CBBF]';
  } else if (record.status === 'in_progress') {
    statusText = 'Partial';
    statusClass = 'text-[#7A4E1D] bg-[#F7EFE2] border border-[#D8C3A5]';
  } else if (record.status === 'skipped') {
    statusText = 'Skipped';
    statusClass = 'text-[#4B5563] bg-[#F1F3F5] border border-[#D1D5DB]';
  } else if (isPastDay) {
    statusText = 'Not recorded';
    statusClass = 'text-[#4B5563] bg-[#F1F3F5] border border-[#D1D5DB]';
  }

  return (
    <div className="rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#263D5A]" />
          <div>
            <p className="text-[15px] font-semibold text-[#111827]">
              {session === 'morning' ? 'Morning' : 'Night'} – {label}
            </p>
            <p className="text-xs text-[#4B5563]">
              {WEEKDAY_LABELS[weekday]}, {formatReadableDate(date)}
            </p>
          </div>
        </div>
        <span
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${statusClass}`}
        >
          {statusText}
        </span>
      </div>

      <ul className="mt-3 space-y-2 border-t border-[#D1D5DB] pt-3">
        {steps.map((step) => {
          const completedAt = completedMap.get(step.id);
          const isCompleted = completedAt !== undefined;
          const isSkipped =
            record.status === 'skipped' || skippedSet.has(step.id);

          return (
            <li
              key={step.id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                {isCompleted ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2E5A44] text-white">
                    <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                  </span>
                ) : isSkipped ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D1D5DB] text-[#111827]">
                    <X className="h-2.5 w-2.5" />
                  </span>
                ) : (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#A9BED0] bg-white text-[#4B5563]">
                    <Minus className="h-2.5 w-2.5" />
                  </span>
                )}
                <span
                  className={`truncate ${
                    isCompleted
                      ? 'font-medium text-[#111827]'
                      : 'text-[#4B5563]'
                  }`}
                >
                  {step.title} — {step.productName}
                </span>
              </div>
              {isCompleted && completedAt && (
                <span className="tabular-nums shrink-0 text-xs text-[#4B5563]">
                  {formatTimestampTime(completedAt)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type HistorySubView = 'calendar' | 'insights' | 'skin';

export function HistoryPage({
  now,
  todayKey,
  records,
  earliestTrackedDateKey,
  statistics,
  scheduleConfig,
  insights,
  skinEntries,
  skinPhotoUrls,
  onSaveSkinEntry,
  onDeleteSkinEntry,
}: HistoryPageProps) {
  const [subView, setSubView] = useState<HistorySubView>('calendar');
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDate = parseLocalDateKey(selectedDateKey);
  const { morning, night } = getDayRecords(
    records,
    selectedDateKey,
    scheduleConfig
  );

  const statItems = [
    {
      label: 'Morning completed',
      value: String(statistics.totalMorningCompleted),
    },
    {
      label: 'Night completed',
      value: String(statistics.totalNightCompleted),
    },
    {
      label: '7-day completion',
      value: `${statistics.weeklyCompletionPercentage}%`,
    },
    {
      label: 'Current streak',
      value: `${statistics.currentStreak}d`,
    },
    {
      label: 'Best streak',
      value: `${statistics.bestStreak}d`,
    },
    {
      label: 'Missed routines',
      value: String(statistics.totalMissedRoutines),
    },
  ];

  return (
    <div className="space-y-5">
      <header className="pt-1">
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#111827]">
          Routine
        </h1>
        <p className="mt-0.5 text-sm text-[#4B5563]">
          Consistency records, personal insights, and skin progress.
        </p>
      </header>

      {/* Sub-view segmented switch */}
      <div
        role="tablist"
        aria-label="Routine sections"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-1"
      >
        {(
          [
            { id: 'calendar', label: 'Calendar' },
            { id: 'insights', label: 'Insights' },
            { id: 'skin', label: 'Skin Progress' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subView === tab.id}
            onClick={() => setSubView(tab.id)}
            className={`min-h-[38px] rounded-xl py-2 text-xs font-semibold transition-colors ${
              subView === tab.id
                ? 'bg-[#263D5A] text-white'
                : 'text-[#4B5563] hover:bg-white hover:text-[#111827]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subView === 'calendar' && (
        <>
          {/* Basic Statistics */}
          <section
            aria-label="Routine statistics"
            className="grid grid-cols-3 gap-2.5"
          >
            {statItems.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#D1D5DB] bg-white p-3.5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
              >
                <p className="tabular-nums text-xl font-semibold text-[#111827]">
                  {item.value}
                </p>
                <p className="mt-0.5 text-xs leading-tight text-[#4B5563]">
                  {item.label}
                </p>
              </div>
            ))}
          </section>

          {/* Calendar */}
          <HistoryCalendar
            year={viewYear}
            month={viewMonth}
            selectedDateKey={selectedDateKey}
            todayKey={todayKey}
            records={records}
            earliestTrackedDateKey={earliestTrackedDateKey}
            onSelectDate={setSelectedDateKey}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />

          {/* Selected Day Detail */}
          <section
            aria-label="Selected day details"
            className="space-y-3 rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                Selected Date
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-[#111827]">
                {formatReadableDate(selectedDate)}
              </h2>
            </div>

            <SessionDetailBlock
              session="morning"
              dateKey={selectedDateKey}
              record={morning}
              todayKey={todayKey}
              scheduleConfig={scheduleConfig}
            />
            <SessionDetailBlock
              session="night"
              dateKey={selectedDateKey}
              record={night}
              todayKey={todayKey}
              scheduleConfig={scheduleConfig}
            />
          </section>
        </>
      )}

      {subView === 'insights' && <PersonalInsightsView insights={insights} />}

      {subView === 'skin' && (
        <SkinProgressView
          todayKey={todayKey}
          entries={skinEntries}
          photoUrls={skinPhotoUrls}
          onSaveEntry={onSaveSkinEntry}
          onDeleteEntry={onDeleteSkinEntry}
        />
      )}
    </div>
  );
}
