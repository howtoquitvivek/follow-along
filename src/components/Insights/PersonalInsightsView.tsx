import type { PersonalInsightsSummary } from '../../services/insightsService';
import type { WellbeingRating } from '../../types/lifestyle';
import { parseLocalDateKey } from '../../utils/dateUtils';
import { ProgressBar } from '../ProgressIndicator/ProgressBar';

interface PersonalInsightsViewProps {
  insights: PersonalInsightsSummary;
}

const WELLBEING_LABELS: Record<WellbeingRating, string> = {
  very_bad: 'Very bad',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  very_good: 'Very good',
};

export function PersonalInsightsView({ insights }: PersonalInsightsViewProps) {
  const smokingTrendText =
    insights.smoking.weeklyTotal === null
      ? 'Not enough data'
      : insights.smoking.previousWeekTotal === null
        ? 'No previous week data for comparison'
        : insights.smoking.weeklyTotal === insights.smoking.previousWeekTotal
          ? `Same as last week (${insights.smoking.previousWeekTotal})`
          : insights.smoking.weeklyTotal < insights.smoking.previousWeekTotal
            ? `Down from ${insights.smoking.previousWeekTotal} last week`
            : `Up from ${insights.smoking.previousWeekTotal} last week`;

  return (
    <div className="space-y-5">
      {/* Skincare */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3.5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">
            Skincare (This Week)
          </h2>
          <span className="tabular-nums text-sm font-semibold text-[#263D5A]">
            {insights.skincare.weeklyCompletionPercent !== null
              ? `${insights.skincare.weeklyCompletionPercent}%`
              : 'Not enough data'}
          </span>
        </div>

        {insights.skincare.weeklyCompletionPercent !== null && (
          <ProgressBar
            completed={insights.skincare.weeklyCompletionPercent}
            total={100}
          />
        )}

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border border-[#B5CBBF] bg-[#EAF1ED] p-2.5">
            <p className="tabular-nums text-lg font-semibold text-[#2E5A44]">
              {insights.skincare.completedDays}
            </p>
            <p className="text-xs font-medium text-[#2E5A44]">Completed days</p>
          </div>
          <div className="rounded-xl border border-[#D8C3A5] bg-[#F7EFE2] p-2.5">
            <p className="tabular-nums text-lg font-semibold text-[#7A4E1D]">
              {insights.skincare.partialDays}
            </p>
            <p className="text-xs font-medium text-[#7A4E1D]">Partial days</p>
          </div>
          <div className="rounded-xl border border-[#DDB5B0] bg-[#F7EAE8] p-2.5">
            <p className="tabular-nums text-lg font-semibold text-[#93372E]">
              {insights.skincare.missedDays}
            </p>
            <p className="text-xs font-medium text-[#93372E]">Missed days</p>
          </div>
        </div>
      </section>

      {/* Sleep */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3.5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">
            Sleep (This Week)
          </h2>
          <span className="tabular-nums text-sm font-semibold text-[#263D5A]">
            {insights.sleep.weeklyAverage !== null
              ? `Avg ${insights.sleep.weeklyAverage} hrs`
              : 'Not enough data'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {insights.sleep.dailyHours.map((day) => {
            const d = parseLocalDateKey(day.dateKey);
            const label = d
              .toLocaleDateString('en-US', { weekday: 'narrow' })
              .toUpperCase();
            return (
              <div
                key={day.dateKey}
                className="flex flex-col items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] py-2"
              >
                <span className="text-[11px] font-semibold text-[#4B5563]">
                  {label}
                </span>
                <span className="tabular-nums text-xs font-semibold text-[#111827]">
                  {day.hours !== null ? `${day.hours}h` : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Smoking */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h2 className="text-lg font-semibold text-[#111827]">
          Smoking (This Week)
        </h2>
        {insights.smoking.weeklyTotal === null ? (
          <p className="text-sm text-[#4B5563]">Not enough data</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
                <p className="tabular-nums text-lg font-semibold text-[#111827]">
                  {insights.smoking.averagePerLoggedDay}
                </p>
                <p className="text-xs font-medium text-[#4B5563]">
                  Avg / logged day
                </p>
              </div>
              <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
                <p className="tabular-nums text-lg font-semibold text-[#111827]">
                  {insights.smoking.weeklyTotal}
                </p>
                <p className="text-xs font-medium text-[#4B5563]">
                  Weekly total
                </p>
              </div>
            </div>
            <p className="text-sm text-[#4B5563]">{smokingTrendText}</p>
          </>
        )}
      </section>

      {/* Exercise */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 flex items-center justify-between shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">
            Exercise (This Week)
          </h2>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Days logged in weekly check-in
          </p>
        </div>
        <span className="tabular-nums text-base font-semibold text-[#263D5A]">
          {insights.exercise.daysThisWeek !== null
            ? `${insights.exercise.daysThisWeek} days`
            : 'Not enough data'}
        </span>
      </section>

      {/* Wellbeing */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#111827]">Wellbeing</h2>
          <span className="text-sm font-semibold text-[#263D5A]">
            {insights.wellbeing.weeklyRating
              ? `Week: ${WELLBEING_LABELS[insights.wellbeing.weeklyRating]}`
              : 'Week: Not enough data'}
          </span>
        </div>

        {insights.wellbeing.recentDailyRatings.length === 0 ? (
          <p className="text-sm text-[#4B5563]">Not enough data</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {insights.wellbeing.recentDailyRatings.slice(0, 7).map((item) => (
              <li
                key={item.dateKey}
                className="flex items-center justify-between rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2"
              >
                <span className="tabular-nums text-[#4B5563]">
                  {item.dateKey}
                </span>
                <span className="font-semibold text-[#111827]">
                  {WELLBEING_LABELS[item.rating]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
