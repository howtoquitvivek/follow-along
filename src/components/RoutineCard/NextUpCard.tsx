import { ArrowRight, Moon, Sun } from 'lucide-react';
import { WEEKDAY_LABELS } from '../../data/routineSchedule';
import type {
  RoutineSessionType,
  RoutineStepDefinition,
  Weekday,
} from '../../types/routine';

interface NextUpCardProps {
  session: RoutineSessionType;
  weekday: Weekday;
  isTomorrow: boolean;
  label: string;
  steps: RoutineStepDefinition[];
}

export function NextUpCard({
  session,
  weekday,
  isTomorrow,
  label,
  steps,
}: NextUpCardProps) {
  const Icon = session === 'morning' ? Sun : Moon;
  const sessionTitle =
    session === 'morning' ? 'Morning routine' : 'Night routine';
  const dayPrefix = isTomorrow
    ? `Tomorrow (${WEEKDAY_LABELS[weekday]})`
    : 'Tonight';

  return (
    <section
      aria-label="Next scheduled routine"
      className="rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5]/70 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
          Next Up
        </span>
        <span className="text-xs font-medium text-[#4B5563]">
          {session === 'morning' && !isTomorrow ? 'Today' : dayPrefix}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D1D5DB] bg-white text-[#587A9B]">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-[#111827]">
              {sessionTitle} – {label}
            </p>
            <p className="text-sm text-[#4B5563]">
              {steps.map((s) => s.title).join(' → ')}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#4B5563]" />
      </div>
    </section>
  );
}
