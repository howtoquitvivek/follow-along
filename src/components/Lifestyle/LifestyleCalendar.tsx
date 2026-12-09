import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DailyLifestyleEntry } from '../../types/lifestyle';
import { getMonthGridDays } from '../../utils/dateUtils';

interface LifestyleCalendarProps {
  year: number;
  month: number;
  selectedDateKey: string;
  todayKey: string;
  entries: Record<string, DailyLifestyleEntry>;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function LifestyleCalendar({
  year,
  month,
  selectedDateKey,
  todayKey,
  entries,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: LifestyleCalendarProps) {
  const cells = getMonthGridDays(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <section
      aria-label="Lifestyle calendar history"
      className="rounded-3xl border border-zinc-200/90 bg-white p-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            {monthLabel}
          </h2>
          <p className="text-[11px] text-zinc-500">
            Tap any date to view, edit, or delete its entry.
          </p>
        </div>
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

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const entry = entries[cell.dateKey];
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;

          let dotClass = 'bg-zinc-200';
          if (entry) {
            dotClass = entry.skipped ? 'bg-zinc-400' : 'bg-emerald-600';
          }

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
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
                  isSelected && !entry ? 'bg-zinc-500' : dotClass
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
