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
      className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#111827]">
            {monthLabel}
          </h2>
          <p className="text-xs text-[#4B5563]">
            Tap any date to view, edit, or delete its entry.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((label, idx) => (
          <div
            key={idx}
            className="py-1 text-xs font-semibold uppercase tracking-wider text-[#4B5563]"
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

          let dotClass = 'bg-[#A9BED0]';
          if (entry) {
            dotClass = entry.skipped ? 'bg-[#7A4E1D]' : 'bg-[#2E5A44]';
          }

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              aria-pressed={isSelected}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition-colors ${
                isSelected
                  ? 'bg-[#263D5A] text-white'
                  : isToday
                    ? 'border border-[#263D5A] bg-[#EBF1F6] text-[#111827]'
                    : cell.isCurrentMonth
                      ? 'text-[#111827] hover:bg-[#F1F3F5]'
                      : 'text-[#667085] hover:bg-[#F1F3F5]'
              }`}
            >
              <span className="tabular-nums text-sm font-medium">
                {cell.dayNumber}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  isSelected && !entry ? 'bg-white/60' : dotClass
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
