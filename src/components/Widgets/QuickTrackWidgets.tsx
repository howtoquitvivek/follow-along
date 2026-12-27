import { Droplets, Minus, Plus, Wind } from 'lucide-react';
import {
  DEFAULT_TRACKING_PREFERENCES,
  DEFAULT_WATER_GOAL_ML,
} from '../../data/routineSchedule';
import type { DailyLifestyleEntry } from '../../types/lifestyle';
import type { LifestyleTrackingPreferences } from '../../types/tracking';

interface QuickTrackWidgetsProps {
  dateKey: string;
  existingEntry?: DailyLifestyleEntry;
  trackingPreferences?: LifestyleTrackingPreferences;
  waterGoalMl?: number;
  readOnly?: boolean;
  onSaveDaily: (
    dateKey: string,
    patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
  ) => void;
}

export function QuickTrackWidgets({
  dateKey,
  existingEntry,
  trackingPreferences = DEFAULT_TRACKING_PREFERENCES,
  waterGoalMl = DEFAULT_WATER_GOAL_ML,
  readOnly = false,
  onSaveDaily,
}: QuickTrackWidgetsProps) {
  const showWater = trackingPreferences.water;
  const showSmoking = trackingPreferences.smoking;

  if ((!showWater && !showSmoking) || readOnly) {
    return null;
  }

  const currentWater = existingEntry?.waterMl ?? 0;
  const currentSmokes = existingEntry?.cigarettesCount ?? 0;
  const safeGoal = Math.max(250, waterGoalMl);
  const waterPercent = Math.min(100, Math.round((currentWater / safeGoal) * 100));

  const patchEntry = (
    overrides: Partial<
      Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
    >
  ) => {
    onSaveDaily(dateKey, {
      cigarettesCount: existingEntry?.cigarettesCount ?? null,
      masturbation: existingEntry?.masturbation ?? null,
      sleepHours: existingEntry?.sleepHours ?? null,
      wellbeingRating: existingEntry?.wellbeingRating ?? null,
      alcoholConsumed: existingEntry?.alcoholConsumed ?? null,
      exercised: existingEntry?.exercised ?? null,
      waterMl: existingEntry?.waterMl ?? null,
      skipped: false,
      ...overrides,
    });
  };

  const adjustWater = (delta: number) => {
    const next = Math.max(0, Math.min(10000, currentWater + delta));
    patchEntry({ waterMl: next });
  };

  const adjustSmokes = (delta: number) => {
    const next = Math.max(0, Math.min(200, currentSmokes + delta));
    patchEntry({ cigarettesCount: next });
  };

  return (
    <section
      aria-label="Quick track widgets"
      className={`grid gap-3 ${
        showWater && showSmoking ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
      }`}
    >
      {showWater && (
        <div className="rounded-[24px] border border-[#B8CCE0] bg-[#EBF2F8] p-4 shadow-[0_2px_8px_rgba(38,61,90,0.08)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#263D5A] text-white shadow-sm">
                <Droplets className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#275382]">
                  Water Intake
                </p>
                <p className="tabular-nums text-base font-bold text-[#111827]">
                  {currentWater.toLocaleString()}
                  <span className="text-xs font-medium text-[#4B5563]">
                    {' '}
                    / {safeGoal.toLocaleString()} ml
                  </span>
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 tabular-nums text-xs font-bold text-[#275382]">
              {waterPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={waterPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 w-full overflow-hidden rounded-full bg-white/80"
          >
            <div
              className="h-full rounded-full bg-[#263D5A] transition-all duration-300"
              style={{ width: `${waterPercent}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentWater <= 0}
              onClick={() => adjustWater(-250)}
              aria-label="Subtract 250 ml water"
              className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#B8CCE0] bg-white px-3 text-xs font-semibold text-[#263D5A] transition-transform active:scale-95 disabled:opacity-40"
            >
              -250
            </button>
            <button
              type="button"
              onClick={() => adjustWater(250)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full bg-[#263D5A] px-3 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 hover:bg-[#1E3149]"
            >
              <Plus className="h-3.5 w-3.5" />
              250 ml
            </button>
            <button
              type="button"
              onClick={() => adjustWater(500)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full border border-[#B8CCE0] bg-white px-3 text-xs font-semibold text-[#263D5A] transition-transform active:scale-95 hover:bg-[#F7F8FA]"
            >
              <Plus className="h-3.5 w-3.5" />
              500 ml
            </button>
          </div>
        </div>
      )}

      {showSmoking && (
        <div className="rounded-[24px] border border-[#D1D5DB] bg-white p-4 shadow-[0_2px_8px_rgba(17,24,39,0.06)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F1F3F5] text-[#263D5A]">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                  Smokes Today
                </p>
                <p className="tabular-nums text-2xl font-bold leading-tight text-[#111827]">
                  {existingEntry?.cigarettesCount !== null &&
                  existingEntry?.cigarettesCount !== undefined
                    ? existingEntry.cigarettesCount
                    : 0}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentSmokes <= 0}
              onClick={() => adjustSmokes(-1)}
              aria-label="Decrease smokes"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full border border-[#D1D5DB] bg-[#F1F3F5] px-3 text-xs font-semibold text-[#111827] transition-transform active:scale-95 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />1
            </button>
            <button
              type="button"
              onClick={() => adjustSmokes(1)}
              aria-label="Increase smokes"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-full bg-[#263D5A] px-3 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 hover:bg-[#1E3149]"
            >
              <Plus className="h-4 w-4" />1
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
