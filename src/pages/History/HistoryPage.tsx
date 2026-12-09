import { useState } from 'react';
import { Check, Minus, Moon, Sun, X } from 'lucide-react';
import { HistoryCalendar } from '../../components/Calendar/HistoryCalendar';
import { WEEKDAY_LABELS } from '../../data/routineSchedule';
import { routineService } from '../../services/routineService';
import { getDayRecords } from '../../services/trackingService';
import type { RoutineSessionType } from '../../types/routine';
import type { ScheduleConfig } from '../../types/routine';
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
  let statusClass = 'text-zinc-500 bg-zinc-100';

  if (record.status === 'completed') {
    statusText = record.completedAt
      ? `Completed · ${formatTimestampTime(record.completedAt)}`
      : 'Completed';
    statusClass = 'text-emerald-800 bg-emerald-50';
  } else if (record.status === 'in_progress') {
    statusText = 'Partial';
    statusClass = 'text-amber-800 bg-amber-50';
  } else if (record.status === 'skipped') {
    statusText = 'Skipped';
    statusClass = 'text-zinc-600 bg-zinc-100';
  } else if (isPastDay) {
    statusText = 'Not recorded';
    statusClass = 'text-zinc-500 bg-zinc-100';
  }

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-zinc-500" />
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              {session === 'morning' ? 'Morning' : 'Night'} – {label}
            </p>
            <p className="text-[11px] text-zinc-400">
              {WEEKDAY_LABELS[weekday]}, {formatReadableDate(date)}
            </p>
          </div>
        </div>
        <span
          className={`rounded-lg px-2 py-1 text-[11px] font-medium ${statusClass}`}
        >
          {statusText}
        </span>
      </div>

      <ul className="mt-3 space-y-2 border-t border-zinc-200/60 pt-3">
        {steps.map((step) => {
          const completedAt = completedMap.get(step.id);
          const isCompleted = completedAt !== undefined;
          const isSkipped =
            record.status === 'skipped' || skippedSet.has(step.id);

          return (
            <li
              key={step.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                {isCompleted ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                  </span>
                ) : isSkipped ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-zinc-600">
                    <X className="h-2.5 w-2.5" />
                  </span>
                ) : (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-400">
                    <Minus className="h-2.5 w-2.5" />
                  </span>
                )}
                <span
                  className={`truncate ${
                    isCompleted
                      ? 'font-medium text-zinc-800'
                      : 'text-zinc-500'
                  }`}
                >
                  {step.title} — {step.productName}
                </span>
              </div>
              {isCompleted && completedAt && (
                <span className="tabular-nums shrink-0 text-[11px] text-zinc-400">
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

export function HistoryPage({
  now,
  todayKey,
  records,
  earliestTrackedDateKey,
  statistics,
  scheduleConfig,
}: HistoryPageProps) {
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
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          History
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          Daily consistency and completed routines.
        </p>
      </header>

      {/* Basic Statistics */}
      <section aria-label="Routine statistics" className="grid grid-cols-3 gap-2.5">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-zinc-200/90 bg-white p-3.5"
          >
            <p className="tabular-nums text-xl font-semibold text-zinc-900">
              {item.value}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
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
        className="space-y-3 rounded-3xl border border-zinc-200/90 bg-white p-5"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Selected Date
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-zinc-900">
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
    </div>
  );
}
