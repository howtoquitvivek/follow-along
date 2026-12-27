import { deriveWeeklyWellbeingFromDaily } from './lifestyleService';
import { computeDayHistoryStatus, buildRecordId } from './trackingService';
import type {
  DailyLifestyleEntry,
  WeeklyLifestyleEntry,
  WellbeingRating,
} from '../types/lifestyle';
import type { ScheduleConfig, Weekday } from '../types/routine';
import type { RoutineRecord } from '../types/tracking';
import {
  addLocalDays,
  formatLocalDateKey,
  getCurrentWeekLocalDateKeys,
  getWeekStartDateKey,
  parseLocalDateKey,
} from '../utils/dateUtils';
import { getRoutineSteps } from '../utils/scheduleUtils';

export interface DailyOverviewSummary {
  skincareCompletedSteps: number;
  skincareTotalSteps: number;
  lifestyleStatus: 'completed' | 'skipped' | 'pending';
  sleepHours: number | null;
  wellbeingRating: WellbeingRating | null;
  dailyProgressPercent: number;
}

export function computeDailyOverview(
  todayWeekday: Weekday,
  scheduleConfig: ScheduleConfig,
  morningRecord: RoutineRecord,
  nightRecord: RoutineRecord,
  todayLifestyleEntry?: DailyLifestyleEntry
): DailyOverviewSummary {
  const morningSteps = getRoutineSteps(todayWeekday, 'morning', scheduleConfig);
  const nightSteps = getRoutineSteps(todayWeekday, 'night', scheduleConfig);

  const morningSet = new Set(morningSteps.map((s) => s.id));
  const nightSet = new Set(nightSteps.map((s) => s.id));

  const morningDone = morningRecord.completedSteps.filter((c) =>
    morningSet.has(c.stepId)
  ).length;
  const nightDone = nightRecord.completedSteps.filter((c) =>
    nightSet.has(c.stepId)
  ).length;

  const skincareCompletedSteps = morningDone + nightDone;
  const skincareTotalSteps = morningSteps.length + nightSteps.length;

  let lifestyleStatus: DailyOverviewSummary['lifestyleStatus'] = 'pending';
  if (todayLifestyleEntry) {
    lifestyleStatus = todayLifestyleEntry.skipped ? 'skipped' : 'completed';
  }

  const totalUnits = skincareTotalSteps + 1; // skincare steps + daily lifestyle check-in
  const completedUnits =
    skincareCompletedSteps + (lifestyleStatus !== 'pending' ? 1 : 0);
  const dailyProgressPercent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    skincareCompletedSteps,
    skincareTotalSteps,
    lifestyleStatus,
    sleepHours: todayLifestyleEntry?.sleepHours ?? null,
    wellbeingRating: todayLifestyleEntry?.wellbeingRating ?? null,
    dailyProgressPercent,
  };
}

export interface PersonalInsightsSummary {
  sleep: {
    weeklyAverage: number | null;
    dailyHours: { dateKey: string; hours: number | null }[];
  };
  smoking: {
    averagePerLoggedDay: number | null;
    weeklyTotal: number | null;
    previousWeekTotal: number | null;
    loggedDaysCount: number;
  };
  exercise: {
    daysThisWeek: number | null;
  };
  skincare: {
    weeklyCompletionPercent: number | null;
    completedDays: number;
    partialDays: number;
    missedDays: number;
  };
  wellbeing: {
    weeklyRating: WellbeingRating | null;
    recentDailyRatings: { dateKey: string; rating: WellbeingRating }[];
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computePersonalInsights(
  records: Record<string, RoutineRecord>,
  dailyLifestyle: Record<string, DailyLifestyleEntry>,
  weeklyLifestyle: Record<string, WeeklyLifestyleEntry>,
  now: Date,
  effectiveStartDateKey: string | null
): PersonalInsightsSummary {
  const todayKey = formatLocalDateKey(now);
  const weekKeys = getCurrentWeekLocalDateKeys(now);
  const prevWeekMonday = addLocalDays(parseLocalDateKey(weekKeys[0]), -7);
  const prevWeekKeys = getCurrentWeekLocalDateKeys(prevWeekMonday);
  const currentWeekStart = getWeekStartDateKey(now);

  // Sleep (current week)
  const dailyHours = weekKeys.map((dateKey) => ({
    dateKey,
    hours: dailyLifestyle[dateKey]?.sleepHours ?? null,
  }));
  const sleepLogged = dailyHours
    .map((d) => d.hours)
    .filter((v): v is number => typeof v === 'number');
  const sleepWeeklyAverage =
    sleepLogged.length > 0
      ? round1(sleepLogged.reduce((a, b) => a + b, 0) / sleepLogged.length)
      : null;

  // Smoking (current week & previous week — never treat unanswered as 0)
  const weekCigValues = weekKeys
    .map((k) => dailyLifestyle[k]?.cigarettesCount)
    .filter((v): v is number => typeof v === 'number');
  const prevWeekCigValues = prevWeekKeys
    .map((k) => dailyLifestyle[k]?.cigarettesCount)
    .filter((v): v is number => typeof v === 'number');

  const smokingWeeklyTotal =
    weekCigValues.length > 0
      ? weekCigValues.reduce((a, b) => a + b, 0)
      : null;
  const smokingPrevWeekTotal =
    prevWeekCigValues.length > 0
      ? prevWeekCigValues.reduce((a, b) => a + b, 0)
      : null;
  const smokingAveragePerDay =
    smokingWeeklyTotal !== null
      ? round1(smokingWeeklyTotal / weekCigValues.length)
      : null;

  // Exercise (current week: derived from daily check-ins, with legacy weekly fallback)
  const currentWeeklyEntry = weeklyLifestyle[currentWeekStart];
  const dailyExerciseValues = weekKeys
    .map((k) => dailyLifestyle[k]?.exercised)
    .filter((v): v is boolean => typeof v === 'boolean');
  const daysThisWeek =
    dailyExerciseValues.length > 0
      ? dailyExerciseValues.filter(Boolean).length
      : typeof currentWeeklyEntry?.exerciseDays === 'number'
        ? currentWeeklyEntry.exerciseDays
        : null;

  // Skincare (current week through today, respecting effectiveStartDateKey)
  let completedDays = 0;
  let partialDays = 0;
  let missedDays = 0;
  let scheduledSessions = 0;
  let completedSessions = 0;

  for (const dateKey of weekKeys) {
    if (dateKey > todayKey) continue;
    if (effectiveStartDateKey && dateKey < effectiveStartDateKey) continue;

    const status = computeDayHistoryStatus(
      dateKey,
      records,
      todayKey,
      effectiveStartDateKey
    );
    if (status === 'completed') completedDays += 1;
    else if (status === 'partial') partialDays += 1;
    else if (status === 'missed') missedDays += 1;

    // Count sessions for weekly % (only count today's sessions if started/completed/skipped, or past days)
    const m = records[buildRecordId(dateKey, 'morning')];
    const n = records[buildRecordId(dateKey, 'night')];
    if (dateKey < todayKey) {
      scheduledSessions += 2;
      if (m?.status === 'completed') completedSessions += 1;
      if (n?.status === 'completed') completedSessions += 1;
    } else {
      // Today: include both sessions if any record exists or if tracking started today
      scheduledSessions += 2;
      if (m?.status === 'completed') completedSessions += 1;
      if (n?.status === 'completed') completedSessions += 1;
    }
  }

  const weeklyCompletionPercent =
    scheduledSessions > 0
      ? Math.round((completedSessions / scheduledSessions) * 100)
      : null;

  // Wellbeing
  const currentWeekWellbeingRatings = weekKeys
    .map((k) => dailyLifestyle[k]?.wellbeingRating)
    .filter((v): v is WellbeingRating => Boolean(v));
  const weeklyRating =
    deriveWeeklyWellbeingFromDaily(currentWeekWellbeingRatings) ??
    currentWeeklyEntry?.wellbeingRating ??
    null;

  const recentDailyRatings = Object.values(dailyLifestyle)
    .filter(
      (e): e is DailyLifestyleEntry & { wellbeingRating: WellbeingRating } =>
        e.wellbeingRating !== null && e.wellbeingRating !== undefined
    )
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .slice(0, 14)
    .map((e) => ({ dateKey: e.dateKey, rating: e.wellbeingRating }));

  return {
    sleep: {
      weeklyAverage: sleepWeeklyAverage,
      dailyHours,
    },
    smoking: {
      averagePerLoggedDay: smokingAveragePerDay,
      weeklyTotal: smokingWeeklyTotal,
      previousWeekTotal: smokingPrevWeekTotal,
      loggedDaysCount: weekCigValues.length,
    },
    exercise: {
      daysThisWeek,
    },
    skincare: {
      weeklyCompletionPercent,
      completedDays,
      partialDays,
      missedDays,
    },
    wellbeing: {
      weeklyRating,
      recentDailyRatings,
    },
  };
}
