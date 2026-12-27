import { Clock, Moon, RotateCcw, SkipForward, Sun } from 'lucide-react';
import type {
  Product,
  RoutineSessionType,
  RoutineStepDefinition,
} from '../../types/routine';
import type { RoutineRecord, RoutineStatus } from '../../types/tracking';
import { formatTimestampTime } from '../../utils/dateUtils';
import { AlertBanner } from '../Alert/AlertBanner';
import { ProgressBar } from '../ProgressIndicator/ProgressBar';
import { RoutineStepCard } from '../RoutineStep/RoutineStepCard';

interface RoutineCardProps {
  session: RoutineSessionType;
  label: string;
  steps: RoutineStepDefinition[];
  record: RoutineRecord;
  subtitle?: string;
  timeWindowLabel?: string;
  readOnly?: boolean;
  statusBadgeOverride?: string;
  customProducts?: Product[];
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
    className: 'border border-[#D1D5DB] bg-[#F1F3F5] text-[#4B5563]',
  },
  in_progress: {
    text: 'In progress',
    className: 'border border-[#D8C3A5] bg-[#F7EFE2] text-[#7A4E1D]',
  },
  completed: {
    text: 'Completed',
    className: 'border border-[#B5CBBF] bg-[#EAF1ED] text-[#2E5A44]',
  },
  skipped: {
    text: 'Skipped',
    className: 'border border-[#D1D5DB] bg-[#F1F3F5] text-[#4B5563]',
  },
};

export function RoutineCard({
  session,
  label,
  steps,
  record,
  subtitle,
  timeWindowLabel,
  readOnly = false,
  statusBadgeOverride,
  customProducts,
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
      className="rounded-2xl border border-[#D1D5DB] bg-white p-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            <SessionIcon className="h-4 w-4 text-[#587A9B]" />
            <span>{sessionTitle}</span>
            {timeWindowLabel && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#F1F3F5] px-2 py-0.5 text-[11px] font-medium normal-case tracking-normal text-[#4B5563]">
                <Clock className="h-3 w-3 text-[#587A9B]" aria-hidden="true" />
                {timeWindowLabel}
              </span>
            )}
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#263D5A]">
            {label}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-[#4B5563]">{subtitle}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${badge.className}`}
        >
          {statusBadgeOverride ?? badge.text}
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
        <AlertBanner variant="success" className="mt-4">
          <span className="font-semibold">{completedMessage}</span>
          {record.completedAt && (
            <span className="block text-xs font-medium">
              Recorded at {formatTimestampTime(record.completedAt)}
            </span>
          )}
        </AlertBanner>
      )}

      {/* Skipped banner */}
      {record.status === 'skipped' && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-[#111827]">
              {session === 'morning' ? 'Morning' : 'Night'} routine marked as
              skipped.
            </p>
            {record.skippedAt && (
              <p className="text-xs text-[#4B5563]">
                Marked at {formatTimestampTime(record.skippedAt)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onUndoSkip}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#263D5A] hover:bg-[#A9BED0]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      )}

      {/* Step list */}
      <div className="mt-3 space-y-2.5">
        {steps.map((step, index) => {
          const completedAt = completedMap.get(step.id);
          const isCompleted = completedAt !== undefined;
          const isCurrent =
            !readOnly &&
            record.status !== 'skipped' &&
            index === firstPendingIndex;
          const previousCompleted =
            index === 0 || completedMap.has(steps[index - 1].id);
          const nextCompleted =
            index < steps.length - 1 && completedMap.has(steps[index + 1].id);
          const isStepDisabled =
            readOnly ||
            record.status === 'skipped' ||
            (!isCompleted && !previousCompleted) ||
            (isCompleted && nextCompleted);

          const customProduct = step.productId
            ? customProducts?.find((p) => p.id === step.productId)
            : undefined;

          return (
            <RoutineStepCard
              key={step.id}
              step={step}
              isCompleted={isCompleted}
              isCurrent={isCurrent}
              isDisabled={isStepDisabled}
              readOnly={readOnly}
              completedAt={completedAt}
              customProduct={customProduct}
              onToggle={onToggleStep}
            />
          );
        })}
      </div>

      {/* Footer action for skipping */}
      {!readOnly &&
        record.status !== 'completed' &&
        record.status !== 'skipped' && (
          <div className="mt-4 flex justify-end border-t border-[#D1D5DB] pt-3">
            <button
              type="button"
              onClick={onSkipRoutine}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5]/70 px-3 py-1.5 text-xs font-semibold text-[#4B5563] transition-colors hover:bg-[#A9BED0]/20 hover:text-[#263D5A]"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Mark routine as skipped
            </button>
          </div>
        )}
    </section>
  );
}
