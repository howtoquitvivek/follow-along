import { ChevronLeft, ChevronRight } from 'lucide-react';
import { computeDayHistoryStatus } from '../../services/trackingService';
import type { DayHistoryStatus, RoutineRecord } from '../../types/tracking';
import { getMonthGridDays } from '../../utils/dateUtils';

interface HistoryCalendarProps {
  year: number;
  month: number; // 0-indexed
  selectedDateKey: string;
  todayKey: string;
  records: Record<string, RoutineRecord>;
  earliestTrackedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const STATUS_DOT: Record<DayHistoryStatus, string> = {
  completed: 'bg-emerald-600',
  partial: 'bg-amber-400',
  missed: 'bg-rose-500',
  upcoming: 'bg-zinc-200',
};

export function HistoryCalendar({
  year,
  month,
  selectedDateKey,
  todayKey,
  records,
  earliestTrackedDateKey,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: HistoryCalendarProps) {
  const cells = getMonthGridDays(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <section
      aria-label="Routine history calendar"
      className="rounded-3xl border border-zinc-200/90 bg-white p-5"
    >
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-zinc-900">{monthLabel}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((label, idx) => (
          <div
            key={idx}
            className="py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const status = computeDayHistoryStatus(
            cell.dateKey,
            records,
            todayKey,
            earliestTrackedDateKey
          );
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              aria-label={`${cell.dateKey}, status ${status}`}
              aria-pressed={isSelected}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition-colors ${
                isSelected
                  ? 'bg-zinc-900 text-white'
                  : isToday
                    ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200/70'
                    : cell.isCurrentMonth
                      ? 'text-zinc-800 hover:bg-zinc-50'
                      : 'text-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <span className="tabular-nums text-xs font-medium">
                {cell.dayNumber}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isSelected && status === 'upcoming'
                    ? 'bg-zinc-500'
                    : STATUS_DOT[status]
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-zinc-100 pt-3 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Partial
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          Missed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-zinc-200" />
          Not started / N/A
        </span>
      </div>
    </section>
  );
}
