import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  FlaskConical,
  Info,
  Lock,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  APPLICATION_GUIDANCE_DISCLAIMER,
  TREATMENT_GUIDES,
} from '../../data/treatmentGuides';
import type {
  CustomProductGuide,
  Product,
  ProductCategory,
  RoutineStepDefinition,
} from '../../types/routine';
import { formatTimestampTime } from '../../utils/dateUtils';
import { AlertBanner } from '../Alert/AlertBanner';

interface RoutineStepCardProps {
  step: RoutineStepDefinition;
  isCompleted: boolean;
  isCurrent: boolean;
  isDisabled?: boolean;
  readOnly?: boolean;
  completedAt?: string;
  customProduct?: Product;
  onToggle: (stepId: string) => void;
}

function ProductCategoryIcon({
  category,
  isCompleted,
  isCurrent,
}: {
  category: ProductCategory;
  isCompleted: boolean;
  isCurrent: boolean;
}) {
  const iconClass = isCompleted
    ? 'h-5 w-5 text-[#2E5A44]'
    : isCurrent
      ? 'h-5 w-5 text-[#263D5A]'
      : 'h-5 w-5 text-[#587A9B]';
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
  readOnly = false,
  completedAt,
  customProduct,
  onToggle,
}: RoutineStepCardProps) {
  const [showGuide, setShowGuide] = useState(false);
  const stepNumFormatted = String(step.stepNumber).padStart(2, '0');
  const customGuide = customProduct?.guide;
  const hasCustomGuide = Boolean(
    customGuide &&
      (customGuide.amountSummary ||
        (customGuide.howMuch && customGuide.howMuch.length > 0) ||
        (customGuide.whereToApply && customGuide.whereToApply.length > 0) ||
        (customGuide.avoidAreas && customGuide.avoidAreas.length > 0) ||
        customGuide.extraTip)
  );
  const builtInGuide =
    step.productId === 'aziderm-10' || step.productId === 'tretin-0025'
      ? TREATMENT_GUIDES[step.productId]
      : null;
  const guide: CustomProductGuide | null = hasCustomGuide
    ? (customGuide ?? null)
    : builtInGuide;

  const isLocked = !readOnly && !isCompleted && !isCurrent && isDisabled;

  const cardSurface = isCompleted
    ? 'border-[#B5CBBF] bg-[#EAF1ED]'
    : isCurrent
      ? 'border-[#587A9B] bg-white shadow-[0_2px_6px_rgba(38,61,90,0.08)]'
      : isLocked
        ? 'border-[#D1D5DB] bg-[#F1F3F5]/60'
        : 'border-[#D1D5DB] bg-white';

  return (
    <div className={`rounded-2xl border px-3.5 py-3 transition-all ${cardSurface}`}>
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
            isCompleted
              ? 'border-[#B5CBBF] bg-white'
              : isCurrent
                ? 'border-[#A9BED0] bg-[#A9BED0]/25'
                : 'border-[#D1D5DB] bg-white'
          }`}
          aria-hidden="true"
        >
          <ProductCategoryIcon
            category={step.category}
            isCompleted={isCompleted}
            isCurrent={isCurrent}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="tabular-nums text-xs font-semibold tracking-wider text-[#4B5563]">
              STEP {stepNumFormatted}
            </span>

            {isCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#B5CBBF] bg-white px-2 py-0.5 text-xs font-semibold text-[#2E5A44]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed
              </span>
            ) : isCurrent ? (
              <span className="rounded-lg border border-[#A9BED0] bg-[#A9BED0]/25 px-2.5 py-0.5 text-xs font-semibold text-[#263D5A]">
                Up Next
              </span>
            ) : isLocked ? (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#D1D5DB] bg-white px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Locked
              </span>
            ) : (
              <span className="rounded-lg border border-[#D1D5DB] bg-[#F1F3F5] px-2 py-0.5 text-xs font-medium text-[#4B5563]">
                Upcoming
              </span>
            )}
          </div>

          <h3
            className={`mt-1 text-[15px] font-semibold leading-snug ${
              isCompleted ? 'text-[#2E5A44]' : 'text-[#111827]'
            }`}
          >
            {step.title}
          </h3>

          <p
            className={`text-[13px] font-semibold ${
              isCompleted
                ? 'text-[#2E5A44]'
                : isCurrent
                  ? 'text-[#263D5A]'
                  : 'text-[#587A9B]'
            }`}
          >
            {step.productName}
          </p>

          <p className="mt-1 text-sm leading-snug text-[#4B5563]">
            {step.instruction}
          </p>

          {step.safetyNote && !isCompleted && (
            <AlertBanner variant="warning" title="Warning" className="mt-3">
              {step.safetyNote}
            </AlertBanner>
          )}

          {guide && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                aria-expanded={showGuide}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-sm font-medium text-[#275382] hover:bg-[#EBF2F8]"
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>
                  Application guide
                  {guide.amountSummary ? ` (${guide.amountSummary})` : ''}
                </span>
                {showGuide ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showGuide && (
                <div className="mt-2.5 space-y-3 rounded-2xl border border-[#B8CCE0] bg-[#EBF2F8] p-3.5 text-sm text-[#111827]">
                  {guide.howMuch && guide.howMuch.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#275382]">How much</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#111827]">
                        {guide.howMuch.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {guide.whereToApply && guide.whereToApply.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#275382]">
                        Where to apply
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#111827]">
                        {guide.whereToApply.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {guide.avoidAreas && guide.avoidAreas.length > 0 && (
                    <div>
                      <p className="font-semibold text-[#93372E]">
                        Avoid these areas
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#111827]">
                        {guide.avoidAreas.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {guide.extraTip && (
                    <p className="rounded-xl border border-[#B8CCE0] bg-white px-3 py-2 text-sm leading-relaxed text-[#111827]">
                      <span className="font-semibold text-[#275382]">
                        Tip:{' '}
                      </span>
                      {guide.extraTip}
                    </p>
                  )}

                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    {APPLICATION_GUIDANCE_DISCLAIMER}
                  </p>
                </div>
              )}
            </div>
          )}

          {!readOnly && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => onToggle(step.id)}
                aria-pressed={isCompleted}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed ${
                  isCompleted
                    ? 'border border-[#B5CBBF] bg-white text-[#2E5A44] hover:bg-[#EAF1ED] disabled:opacity-70'
                    : isCurrent
                      ? 'w-full sm:w-auto bg-[#263D5A] text-white hover:bg-[#1E3149]'
                      : 'border border-[#D1D5DB] bg-white text-[#4B5563] disabled:opacity-80'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    isCompleted
                      ? 'border-[#2E5A44] bg-[#2E5A44] text-white'
                      : isCurrent
                        ? 'border-white/70 bg-transparent'
                        : 'border-[#A9BED0] bg-[#F7F8FA]'
                  }`}
                >
                  {isCompleted && <Check className="h-3 w-3 stroke-[2.5]" />}
                </span>
                <span>
                  {isCompleted
                    ? isDisabled
                      ? 'Completed (undo next first)'
                      : 'Completed · Tap to undo'
                    : isLocked
                      ? 'Complete previous step first'
                      : 'Mark as completed'}
                </span>
              </button>

              {isCompleted && completedAt && (
                <span className="tabular-nums text-xs font-medium text-[#2E5A44]">
                  {formatTimestampTime(completedAt)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
