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
  completed: 'bg-[#2E5A44]',
  partial: 'bg-[#7A4E1D]',
  missed: 'bg-[#93372E]',
  upcoming: 'bg-[#A9BED0]',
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
      className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
    >
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-[#111827]">
          {monthLabel}
        </h2>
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

      {/* Weekday headers */}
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
                  isSelected && status === 'upcoming'
                    ? 'bg-white/60'
                    : STATUS_DOT[status]
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-[#D1D5DB] pt-3 text-xs font-medium text-[#4B5563]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2E5A44]" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7A4E1D]" />
          Partial
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#93372E]" />
          Missed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A9BED0]" />
          Not started / N/A
        </span>
      </div>
    </section>
  );
}
