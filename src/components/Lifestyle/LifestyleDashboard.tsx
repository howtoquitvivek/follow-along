import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { DEFAULT_TRACKING_PREFERENCES } from '../../data/routineSchedule';
import type {
  AlcoholChoice,
  LifestyleDashboardStats,
  MasturbationChoice,
  WellbeingRating,
} from '../../types/lifestyle';
import type { LifestyleTrackingPreferences } from '../../types/tracking';
import { parseLocalDateKey } from '../../utils/dateUtils';

interface LifestyleDashboardProps {
  stats: LifestyleDashboardStats;
  trackingPreferences?: LifestyleTrackingPreferences;
}

const WELLBEING_LABELS: Record<WellbeingRating, string> = {
  very_bad: 'Very bad',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  very_good: 'Very good',
};

const ALCOHOL_LABELS: Record<AlcoholChoice, string> = {
  yes: 'Yes',
  no: 'No',
  prefer_not_to_answer: 'Prefer not to answer',
};

const MASTURBATION_LABELS: Record<MasturbationChoice, string> = {
  yes: 'Yes',
  no: 'No',
  prefer_not_to_answer: 'Prefer not to answer',
};

export function LifestyleDashboard({
  stats,
  trackingPreferences = DEFAULT_TRACKING_PREFERENCES,
}: LifestyleDashboardProps) {
  const [showPrivate, setShowPrivate] = useState(false);
  const prefs = trackingPreferences;
  const hasAnyLifestyle = Object.values(prefs).some(Boolean);

  const sleepTrendDelta =
    stats.currentWeekSleepAverage !== null &&
    stats.previousWeekSleepAverage !== null
      ? Math.round(
          (stats.currentWeekSleepAverage - stats.previousWeekSleepAverage) * 10
        ) / 10
      : null;

  return (
    <div className="space-y-5">
      {!hasAnyLifestyle && (
        <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 text-sm text-[#4B5563] shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          All lifestyle tracking options are currently turned off. You can
          enable them anytime in Settings → Tracking Preferences.
        </section>
      )}

      {/* Water Intake */}
      {prefs.water && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h2 className="text-lg font-semibold text-[#111827]">Water Intake</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.todayWaterMl !== null ? `${stats.todayWaterMl} ml` : '—'}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">Today</p>
          </div>
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.weeklyWaterAverageMl !== null
                ? `${stats.weeklyWaterAverageMl} ml`
                : '—'}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">Week avg</p>
          </div>
        </div>
      </section>
      )}

      {/* Smoking */}
      {prefs.smoking && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h2 className="text-lg font-semibold text-[#111827]">Smoking</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.todayCigarettes !== null ? stats.todayCigarettes : '—'}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">Today</p>
          </div>
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.weeklyCigarettesTotal}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">This week</p>
          </div>
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.monthlyCigarettesTotal}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">This month</p>
          </div>
        </div>
        <p className="mt-2.5 text-sm text-[#4B5563]">
          {stats.monthlyCigarettesAverage !== null
            ? `Monthly average: ${stats.monthlyCigarettesAverage} / logged day (last month total: ${stats.previousMonthCigarettesTotal}).`
            : 'No smoking entries logged this month.'}
        </p>
      </section>
      )}

      {/* Sleep */}
      {prefs.sleep && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">Sleep</h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              {stats.averageSleepHours !== null
                ? `Overall average: ${stats.averageSleepHours} hrs`
                : 'No sleep entries logged yet.'}
            </p>
          </div>
          {stats.currentWeekSleepAverage !== null && (
            <span className="rounded-lg border border-[#B5CBBF] bg-[#EAF1ED] px-2.5 py-1 text-xs font-semibold text-[#2E5A44]">
              Week avg: {stats.currentWeekSleepAverage}h
              {sleepTrendDelta !== null &&
                ` (${sleepTrendDelta >= 0 ? '+' : ''}${sleepTrendDelta}h)`}
            </span>
          )}
        </div>

        {/* Minimal M-T-W-T-F-S-S daily sleep history */}
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
          {stats.recentSleepDays.map((day) => {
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

        <p className="mt-3 text-sm text-[#4B5563]">
          Schedule consistency:{' '}
          <span className="font-semibold text-[#111827]">
            {stats.derivedSleepConsistency.label}
          </span>
          {stats.derivedSleepConsistency.spreadHours !== null &&
            ` (${stats.derivedSleepConsistency.spreadHours}h spread across ${stats.derivedSleepConsistency.loggedDays} days)`}
        </p>
      </section>
      )}

      {/* Alcohol & Exercise */}
      {(prefs.alcohol || prefs.exercise) && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h2 className="text-lg font-semibold text-[#111827]">
          Alcohol &amp; Activity (This Week)
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {prefs.alcohol && (
          <>
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="text-sm font-semibold text-[#111827]">
              {stats.weeklyAlcoholConsumed
                ? ALCOHOL_LABELS[stats.weeklyAlcoholConsumed]
                : '—'}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#4B5563]">Alcohol</p>
          </div>
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.weeklyDrinkingDays !== null
                ? stats.weeklyDrinkingDays
                : '—'}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">Drinking days</p>
          </div>
          </>
          )}
          {prefs.exercise && (
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
            <p className="tabular-nums text-lg font-semibold text-[#111827]">
              {stats.weeklyExerciseDays !== null
                ? stats.weeklyExerciseDays
                : '—'}
            </p>
            <p className="text-xs font-medium text-[#4B5563]">Exercise days</p>
          </div>
          )}
        </div>
      </section>
      )}

      {/* Wellbeing & Private Personal Tracking */}
      {(prefs.wellbeing || prefs.masturbation) && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        {prefs.wellbeing && (
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">Wellbeing</h2>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
              <p className="text-[15px] font-semibold text-[#111827]">
                {stats.todayWellbeing
                  ? WELLBEING_LABELS[stats.todayWellbeing]
                  : '—'}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#4B5563]">Today</p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
              <p className="text-[15px] font-semibold text-[#111827]">
                {stats.weeklyWellbeing
                  ? WELLBEING_LABELS[stats.weeklyWellbeing]
                  : '—'}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#4B5563]">
                This week
              </p>
            </div>
          </div>
        </div>
        )}

        {prefs.masturbation && (
        <div className={prefs.wellbeing ? 'border-t border-[#D1D5DB] pt-3' : ''}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Personal entries (Private)
              </p>
              <p className="text-xs text-[#4B5563]">
                Hidden by default on screen.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivate((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#A9BED0] bg-[#F1F3F5] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
            >
              {showPrivate ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Show
                </>
              )}
            </button>
          </div>

          {showPrivate && (
            <div className="mt-3 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-3">
              {stats.masturbationHistory.length === 0 ? (
                <p className="text-sm text-[#4B5563]">No entries recorded.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {stats.masturbationHistory.slice(0, 14).map((item) => (
                    <li
                      key={item.dateKey}
                      className="flex items-center justify-between text-[#111827]"
                    >
                      <span className="tabular-nums text-[#4B5563]">
                        {item.dateKey}
                      </span>
                      <span className="font-semibold">
                        {MASTURBATION_LABELS[item.value]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        )}
      </section>
      )}
    </div>
  );
}
