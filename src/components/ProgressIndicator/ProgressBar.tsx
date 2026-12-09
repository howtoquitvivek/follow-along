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
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{label}</span>
          <span className="tabular-nums font-medium text-zinc-700">
            {completed}/{total}
          </span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
        <div
          className="h-full rounded-full bg-emerald-700 transition-all duration-300 ease-out"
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
  completed: 'bg-emerald-600 border-emerald-600 text-white',
  partial: 'bg-amber-400 border-amber-500 text-amber-950',
  missed: 'bg-rose-400 border-rose-500 text-white',
  upcoming: 'bg-zinc-100 border-zinc-200 text-zinc-400',
};

export function WeeklyConsistencyStrip({ days }: WeeklyConsistencyStripProps) {
  return (
    <div
      className="flex items-center justify-between gap-1.5"
      role="group"
      aria-label="Weekly consistency Monday to Sunday"
    >
      {days.map((day) => (
        <div key={day.dateKey} className="flex flex-col items-center gap-1">
          <span
            aria-hidden="true"
            className={`text-[10px] font-medium uppercase tracking-wider ${
              day.isToday ? 'text-zinc-900' : 'text-zinc-400'
            }`}
          >
            {day.shortLabel}
          </span>
          <span
            role="img"
            aria-label={`${day.dateKey}: ${day.status}`}
            title={`${day.dateKey}: ${day.status}`}
            className={`h-2.5 w-2.5 rounded-full border transition-colors ${
              STATUS_DOT_CLASSES[day.status]
            } ${day.isToday ? 'ring-2 ring-zinc-900/15 ring-offset-1' : ''}`}
          />
        </div>
      ))}
    </div>
  );
}
