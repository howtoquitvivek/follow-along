import { DEFAULT_TRACKING_PREFERENCES } from '../../data/routineSchedule';
import type { DailyOverviewSummary } from '../../services/insightsService';
import type { WellbeingRating } from '../../types/lifestyle';
import type { LifestyleTrackingPreferences } from '../../types/tracking';

interface DailyOverviewCardProps {
  overview: DailyOverviewSummary;
  trackingPreferences?: LifestyleTrackingPreferences;
}

const WELLBEING_LABELS: Record<WellbeingRating, string> = {
  very_bad: 'Very bad',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  very_good: 'Very good',
};

export function DailyOverviewCard({
  overview,
  trackingPreferences = DEFAULT_TRACKING_PREFERENCES,
}: DailyOverviewCardProps) {
  const hasAnyLifestyle = Object.values(trackingPreferences).some(Boolean);
  const lifestyleLabel =
    overview.lifestyleStatus === 'completed'
      ? 'Done'
      : overview.lifestyleStatus === 'skipped'
        ? 'Skipped'
        : 'Pending';

  const sleepLabel =
    overview.sleepHours !== null ? `${overview.sleepHours}h` : '—';

  const wellbeingLabel = overview.wellbeingRating
    ? WELLBEING_LABELS[overview.wellbeingRating]
    : '—';

  return (
    <section
      aria-label="Daily overview"
      className="rounded-2xl border border-[#D1D5DB] bg-white px-4 py-3 space-y-2.5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
          Daily Overview
        </span>
        <span className="tabular-nums text-[13px] font-semibold text-[#263D5A]">
          {overview.dailyProgressPercent}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={overview.dailyProgressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[#D1D5DB]"
      >
        <div
          className="h-full rounded-full bg-[#587A9B] transition-all duration-300"
          style={{ width: `${overview.dailyProgressPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pt-0.5 text-[13px]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[#4B5563]">Skincare</span>
          <span className="tabular-nums font-semibold text-[#111827]">
            {overview.skincareCompletedSteps}/{overview.skincareTotalSteps}
          </span>
        </div>
        {hasAnyLifestyle && (
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[#4B5563]">Lifestyle</span>
            <span className="font-semibold text-[#111827]">
              {lifestyleLabel}
            </span>
          </div>
        )}
        {trackingPreferences.sleep && (
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[#4B5563]">Sleep</span>
            <span className="font-semibold text-[#111827]">{sleepLabel}</span>
          </div>
        )}
        {trackingPreferences.wellbeing && (
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[#4B5563]">Wellbeing</span>
            <span className="font-semibold text-[#111827]">
              {wellbeingLabel}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
