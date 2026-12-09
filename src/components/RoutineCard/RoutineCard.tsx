import { CheckCircle2, Moon, RotateCcw, SkipForward, Sun } from 'lucide-react';
import type { RoutineSessionType, RoutineStepDefinition } from '../../types/routine';
import type { RoutineRecord, RoutineStatus } from '../../types/tracking';
import { formatTimestampTime } from '../../utils/dateUtils';
import { ProgressBar } from '../ProgressIndicator/ProgressBar';
import { RoutineStepCard } from '../RoutineStep/RoutineStepCard';

interface RoutineCardProps {
  session: RoutineSessionType;
  label: string;
  steps: RoutineStepDefinition[];
  record: RoutineRecord;
  subtitle?: string;
  onToggleStep: (stepId: string) => void;
  onSkipRoutine: () => void;
  onUndoSkip: () => void;
}

const STATUS_BADGE: Record<
  RoutineStatus,
  { text: string; className: string }
> = {
  not_started: {
    text: 'Not started',
    className: 'bg-zinc-100 text-zinc-600',
  },
  in_progress: {
    text: 'In progress',
    className: 'bg-amber-50 text-amber-800 border border-amber-200/80',
  },
  completed: {
    text: 'Completed',
    className: 'bg-emerald-50 text-emerald-800 border border-emerald-200/80',
  },
  skipped: {
    text: 'Skipped',
    className: 'bg-zinc-100 text-zinc-500 border border-zinc-200',
  },
};

export function RoutineCard({
  session,
  label,
  steps,
  record,
  subtitle,
  onToggleStep,
  onSkipRoutine,
  onUndoSkip,
}: RoutineCardProps) {
  const completedMap = new Map(
    record.completedSteps.map((c) => [c.stepId, c.completedAt])
  );
  const completedCount = steps.filter((s) => completedMap.has(s.id)).length;
  const firstPendingIndex = steps.findIndex((s) => !completedMap.has(s.id));

  const sessionTitle =
    session === 'morning' ? 'Your Morning Routine' : 'Your Night Routine';
  const completedMessage =
    session === 'morning'
      ? 'Morning routine completed.'
      : 'Night routine completed.';

  const badge = STATUS_BADGE[record.status];
  const SessionIcon = session === 'morning' ? Sun : Moon;

  return (
    <section
      aria-label={sessionTitle}
      className="rounded-3xl border border-zinc-200/90 bg-white p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <SessionIcon className="h-3.5 w-3.5" />
            <span>{sessionTitle}</span>
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-900">
            {label}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${badge.className}`}
        >
          {badge.text}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <ProgressBar
          completed={completedCount}
          total={steps.length}
          label="Routine progress"
        />
      </div>

      {/* Completed banner */}
      {record.status === 'completed' && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                {completedMessage}
              </p>
              {record.completedAt && (
                <p className="text-xs text-emerald-800/80">
                  Recorded at {formatTimestampTime(record.completedAt)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Skipped banner */}
      {record.status === 'skipped' && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-zinc-800">
              {session === 'morning' ? 'Morning' : 'Night'} routine marked as
              skipped.
            </p>
            {record.skippedAt && (
              <p className="text-xs text-zinc-500">
                Marked at {formatTimestampTime(record.skippedAt)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onUndoSkip}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      )}

      {/* Step list */}
      <div className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const completedAt = completedMap.get(step.id);
          const isCompleted = completedAt !== undefined;
          const isCurrent =
            record.status !== 'skipped' && index === firstPendingIndex;
          const previousCompleted =
            index === 0 || completedMap.has(steps[index - 1].id);
          const nextCompleted =
            index < steps.length - 1 && completedMap.has(steps[index + 1].id);
          const isStepDisabled =
            record.status === 'skipped' ||
            (!isCompleted && !previousCompleted) ||
            (isCompleted && nextCompleted);

          return (
            <RoutineStepCard
              key={step.id}
              step={step}
              isCompleted={isCompleted}
              isCurrent={isCurrent}
              isDisabled={isStepDisabled}
              completedAt={completedAt}
              onToggle={onToggleStep}
            />
          );
        })}
      </div>

      {/* Footer action for skipping */}
      {record.status !== 'completed' && record.status !== 'skipped' && (
        <div className="mt-4 flex justify-end border-t border-zinc-100 pt-3">
          <button
            type="button"
            onClick={onSkipRoutine}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Mark routine as skipped
          </button>
        </div>
      )}
    </section>
  );
}
