import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type {
  AlcoholChoice,
  LifestyleDashboardStats,
  MasturbationChoice,
  WellbeingRating,
} from '../../types/lifestyle';
import { parseLocalDateKey } from '../../utils/dateUtils';

interface LifestyleDashboardProps {
  stats: LifestyleDashboardStats;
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

export function LifestyleDashboard({ stats }: LifestyleDashboardProps) {
  const [showPrivate, setShowPrivate] = useState(false);

  const sleepTrendDelta =
    stats.currentWeekSleepAverage !== null &&
    stats.previousWeekSleepAverage !== null
      ? Math.round(
          (stats.currentWeekSleepAverage - stats.previousWeekSleepAverage) * 10
        ) / 10
      : null;

  return (
    <div className="space-y-4">
      {/* Smoking */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
        <h2 className="text-sm font-semibold text-zinc-900">Smoking</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="tabular-nums text-lg font-semibold text-zinc-900">
              {stats.todayCigarettes !== null ? stats.todayCigarettes : '—'}
            </p>
            <p className="text-[11px] text-zinc-500">Today</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="tabular-nums text-lg font-semibold text-zinc-900">
              {stats.weeklyCigarettesTotal}
            </p>
            <p className="text-[11px] text-zinc-500">This week</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="tabular-nums text-lg font-semibold text-zinc-900">
              {stats.monthlyCigarettesTotal}
            </p>
            <p className="text-[11px] text-zinc-500">This month</p>
          </div>
        </div>
        <p className="mt-2.5 text-xs text-zinc-500">
          {stats.monthlyCigarettesAverage !== null
            ? `Monthly average: ${stats.monthlyCigarettesAverage} / logged day (last month total: ${stats.previousMonthCigarettesTotal}).`
            : 'No smoking entries logged this month.'}
        </p>
      </section>

      {/* Sleep */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Sleep</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {stats.averageSleepHours !== null
                ? `Overall average: ${stats.averageSleepHours} hrs`
                : 'No sleep entries logged yet.'}
            </p>
          </div>
          {stats.currentWeekSleepAverage !== null && (
            <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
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
                className="flex flex-col items-center gap-1 rounded-xl bg-zinc-50 py-2"
              >
                <span className="text-[10px] font-semibold text-zinc-400">
                  {label}
                </span>
                <span className="tabular-nums text-xs font-medium text-zinc-800">
                  {day.hours !== null ? `${day.hours}h` : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Alcohol & Exercise */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
        <h2 className="text-sm font-semibold text-zinc-900">
          Alcohol &amp; Activity (This Week)
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="text-sm font-semibold text-zinc-900">
              {stats.weeklyAlcoholConsumed
                ? ALCOHOL_LABELS[stats.weeklyAlcoholConsumed]
                : '—'}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">Alcohol</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="tabular-nums text-lg font-semibold text-zinc-900">
              {stats.weeklyDrinkingDays !== null
                ? stats.weeklyDrinkingDays
                : '—'}
            </p>
            <p className="text-[11px] text-zinc-500">Drinking days</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-3">
            <p className="tabular-nums text-lg font-semibold text-zinc-900">
              {stats.weeklyExerciseDays !== null
                ? stats.weeklyExerciseDays
                : '—'}
            </p>
            <p className="text-[11px] text-zinc-500">Exercise days</p>
          </div>
        </div>
      </section>

      {/* Wellbeing & Private Personal Tracking */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Wellbeing</h2>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-zinc-50 p-3">
              <p className="text-sm font-semibold text-zinc-900">
                {stats.todayWellbeing
                  ? WELLBEING_LABELS[stats.todayWellbeing]
                  : '—'}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">Today</p>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-3">
              <p className="text-sm font-semibold text-zinc-900">
                {stats.weeklyWellbeing
                  ? WELLBEING_LABELS[stats.weeklyWellbeing]
                  : '—'}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">This week</p>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-zinc-800">
                Personal entries (Private)
              </p>
              <p className="text-[11px] text-zinc-400">
                Hidden by default on screen.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivate((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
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
            <div className="mt-3 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-3">
              {stats.masturbationHistory.length === 0 ? (
                <p className="text-xs text-zinc-500">No entries recorded.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {stats.masturbationHistory.slice(0, 14).map((item) => (
                    <li
                      key={item.dateKey}
                      className="flex items-center justify-between text-zinc-700"
                    >
                      <span className="tabular-nums text-zinc-500">
                        {item.dateKey}
                      </span>
                      <span className="font-medium">
                        {MASTURBATION_LABELS[item.value]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
