import type { DayHistoryStatus } from '../../types/tracking';

interface ProgressBarProps {
  completed: number;
  total: number;
  label?: string;
}

export function ProgressBar({ completed, total, label }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-[#4B5563]">{label}</span>
          <span className="tabular-nums font-semibold text-[#111827]">
            {completed}/{total} ({pct}%)
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#D1D5DB]"
      >
        <div
          className="h-full rounded-full bg-[#587A9B] transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export interface WeeklyConsistencyDay {
  dateKey: string;
  shortLabel: string;
  status: DayHistoryStatus;
  isToday: boolean;
}

interface WeeklyConsistencyStripProps {
  days: WeeklyConsistencyDay[];
}

const STATUS_DOT_CLASSES: Record<DayHistoryStatus, string> = {
  completed: 'bg-[#2E5A44] border-[#2E5A44]',
  partial: 'bg-[#F7EFE2] border-[#7A4E1D]',
  missed: 'bg-[#93372E] border-[#93372E]',
  upcoming: 'bg-[#F1F3F5] border-[#A9BED0]',
};

export function WeeklyConsistencyStrip({ days }: WeeklyConsistencyStripProps) {
  return (
    <div
      className="flex items-center justify-between gap-2"
      role="group"
      aria-label="Weekly consistency Monday to Sunday"
    >
      {days.map((day) => (
        <div key={day.dateKey} className="flex flex-col items-center gap-1">
          <span
            aria-hidden="true"
            className={`text-[11px] font-semibold uppercase tracking-wider ${
              day.isToday ? 'text-[#263D5A]' : 'text-[#4B5563]'
            }`}
          >
            {day.shortLabel}
          </span>
          <span
            role="img"
            aria-label={`${day.dateKey}: ${day.status}`}
            title={`${day.dateKey}: ${day.status}`}
            className={`h-3 w-3 rounded-full border-[1.5px] transition-colors ${
              STATUS_DOT_CLASSES[day.status]
            } ${day.isToday ? 'ring-2 ring-[#587A9B]/40 ring-offset-1 ring-offset-white' : ''}`}
          />
        </div>
      ))}
    </div>
  );
}
