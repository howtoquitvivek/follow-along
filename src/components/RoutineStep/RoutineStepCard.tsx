import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  FlaskConical,
  Info,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  APPLICATION_GUIDANCE_DISCLAIMER,
  TREATMENT_GUIDES,
} from '../../data/treatmentGuides';
import type { ProductCategory, RoutineStepDefinition } from '../../types/routine';
import { formatTimestampTime } from '../../utils/dateUtils';

interface RoutineStepCardProps {
  step: RoutineStepDefinition;
  isCompleted: boolean;
  isCurrent: boolean;
  isDisabled?: boolean;
  completedAt?: string;
  onToggle: (stepId: string) => void;
}

function ProductCategoryIcon({ category }: { category: ProductCategory }) {
  const iconClass = 'h-4 w-4 text-zinc-600';
  switch (category) {
    case 'cleanser':
      return <Droplets className={iconClass} />;
    case 'treatment':
      return <FlaskConical className={iconClass} />;
    case 'moisturizer':
      return <Sparkles className={iconClass} />;
    case 'sunscreen':
      return <Sun className={iconClass} />;
    case 'prep':
      return <Clock className={iconClass} />;
  }
}

export function RoutineStepCard({
  step,
  isCompleted,
  isCurrent,
  isDisabled = false,
  completedAt,
  onToggle,
}: RoutineStepCardProps) {
  const [showGuide, setShowGuide] = useState(false);
  const stepNumFormatted = String(step.stepNumber).padStart(2, '0');
  const guide =
    step.productId === 'aziderm-10' || step.productId === 'tretin-0025'
      ? TREATMENT_GUIDES[step.productId]
      : null;

  return (
    <div
      className={`rounded-2xl border p-4 transition-all duration-200 ${
        isCompleted
          ? 'border-emerald-200/70 bg-emerald-50/40'
          : isCurrent
            ? 'border-zinc-300 bg-white ring-1 ring-zinc-900/5'
            : 'border-zinc-200/80 bg-white/80'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Product placeholder / category visual */}
        <div
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            isCompleted
              ? 'border-emerald-200 bg-emerald-100/60'
              : 'border-zinc-200/80 bg-zinc-50'
          }`}
          aria-hidden="true"
        >
          <ProductCategoryIcon category={step.category} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-nums text-[11px] font-semibold tracking-wider text-zinc-400">
              STEP {stepNumFormatted}
            </span>
            {isCurrent && !isCompleted && (
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                Up next
              </span>
            )}
          </div>

          <h3
            className={`mt-1 text-base font-semibold leading-snug ${
              isCompleted ? 'text-zinc-500 line-through decoration-zinc-300' : 'text-zinc-900'
            }`}
          >
            {step.title}
          </h3>

          <p
            className={`mt-0.5 text-sm font-medium ${
              isCompleted ? 'text-zinc-400' : 'text-emerald-800'
            }`}
          >
            {step.productName}
          </p>

          <p
            className={`mt-1.5 text-sm leading-relaxed ${
              isCompleted ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            {step.instruction}
          </p>

          {step.safetyNote && !isCompleted && (
            <div className="mt-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs leading-relaxed text-amber-900">
              {step.safetyNote}
            </div>
          )}

          {guide && (
            <div className="mt-2.5">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                aria-expanded={showGuide}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900"
              >
                <Info className="h-3.5 w-3.5" />
                <span>Application guide ({guide.amountSummary})</span>
                {showGuide ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {showGuide && (
                <div className="mt-2 space-y-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 text-xs text-zinc-700">
                  <div>
                    <p className="font-semibold text-zinc-900">How much</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-600">
                      {guide.howMuch.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-zinc-900">Where to apply</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-600">
                      {guide.whereToApply.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {guide.avoidAreas && (
                    <div>
                      <p className="font-semibold text-rose-800">Avoid these areas</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-600">
                        {guide.avoidAreas.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {guide.extraTip && (
                    <p className="rounded-xl border border-zinc-200/70 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-zinc-600">
                      <span className="font-semibold text-zinc-800">Tip: </span>
                      {guide.extraTip}
                    </p>
                  )}

                  <p className="text-[11px] leading-relaxed text-zinc-400">
                    {APPLICATION_GUIDANCE_DISCLAIMER}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-3.5 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => onToggle(step.id)}
              aria-pressed={isCompleted}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                isCompleted
                  ? 'border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'
                  : isCurrent
                    ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                  isCompleted
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : isCurrent
                      ? 'border-zinc-500 bg-transparent'
                      : 'border-zinc-300 bg-white'
                }`}
              >
                {isCompleted && <Check className="h-3 w-3 stroke-[2.5]" />}
              </span>
              <span>{isCompleted ? 'Completed' : 'Mark as completed'}</span>
            </button>

            {isCompleted && completedAt && (
              <span className="tabular-nums text-[11px] text-zinc-400">
                {formatTimestampTime(completedAt)} ·{' '}
                {isDisabled ? 'Undo next step first' : 'Tap to undo'}
              </span>
            )}

            {!isCompleted && isDisabled && (
              <span className="text-[11px] text-zinc-400">
                Complete previous step first
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
