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
  const dayPrefix = isTomorrow ? `Tomorrow (${WEEKDAY_LABELS[weekday]})` : 'Tonight';

  return (
    <section
      aria-label="Next scheduled routine"
      className="rounded-2xl border border-zinc-200/80 bg-white/70 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Next Up
        </span>
        <span className="text-xs text-zinc-400">
          {session === 'morning' && !isTomorrow ? 'Today' : dayPrefix}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-800">
              {sessionTitle} – {label}
            </p>
            <p className="text-xs text-zinc-500">
              {steps.map((s) => s.title).join(' → ')}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-zinc-300" />
      </div>
    </section>
  );
}
