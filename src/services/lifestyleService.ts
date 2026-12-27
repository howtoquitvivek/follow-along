import type {
  DailyLifestyleEntry,
  LifestyleDashboardStats,
  WeeklyLifestyleEntry,
  WellbeingRating,
} from '../types/lifestyle';
import {
  addLocalDays,
  formatLocalDateKey,
  getCurrentWeekLocalDateKeys,
  getWeekStartDateKey,
  parseLocalDateKey,
} from '../utils/dateUtils';

export function validateCigarettesInput(raw: string): {
  valid: boolean;
  value: number | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { valid: true, value: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 200) {
    return {
      valid: false,
      value: null,
      error: 'Enter a whole number between 0 and 200, or leave blank.',
    };
  }
  return { valid: true, value: num };
}

export function validateSleepHoursInput(raw: string): {
  valid: boolean;
  value: number | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { valid: true, value: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0 || num > 24) {
    return {
      valid: false,
      value: null,
      error: 'Enter hours between 0 and 24 (e.g. 6.5), or leave blank.',
    };
  }
  return { valid: true, value: Math.round(num * 10) / 10 };
}

export function validateDaysPerWeekInput(raw: string): {
  valid: boolean;
  value: number | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { valid: true, value: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 7) {
    return {
      valid: false,
      value: null,
      error: 'Enter a whole number between 0 and 7, or leave blank.',
    };
  }
  return { valid: true, value: num };
}

export function validateWaterMlInput(raw: string): {
  valid: boolean;
  value: number | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { valid: true, value: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0 || num > 10000) {
    return {
      valid: false,
      value: null,
      error: 'Enter milliliters between 0 and 10000, or leave blank.',
    };
  }
  return { valid: true, value: num };
}

export function upsertDailyEntry(
  entries: Record<string, DailyLifestyleEntry>,
  dateKey: string,
  patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>,
  nowIso: string = new Date().toISOString()
): Record<string, DailyLifestyleEntry> {
  const existing = entries[dateKey];
  const entry: DailyLifestyleEntry = {
    dateKey,
    cigarettesCount: patch.cigarettesCount,
    masturbation: patch.masturbation,
    sleepHours: patch.sleepHours,
    wellbeingRating: patch.wellbeingRating,
    alcoholConsumed: patch.alcoholConsumed ?? null,
    exercised: patch.exercised ?? null,
    waterMl: patch.waterMl ?? null,
    skipped: patch.skipped ?? false,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
  return {
    ...entries,
    [dateKey]: entry,
  };
}

export function deleteDailyEntry(
  entries: Record<string, DailyLifestyleEntry>,
  dateKey: string
): Record<string, DailyLifestyleEntry> {
  if (!(dateKey in entries)) return entries;
  const next = { ...entries };
  delete next[dateKey];
  return next;
}

export function upsertWeeklyEntry(
  entries: Record<string, WeeklyLifestyleEntry>,
  weekStartDate: string,
  patch: Omit<WeeklyLifestyleEntry, 'weekStartDate' | 'createdAt' | 'updatedAt'>,
  nowIso: string = new Date().toISOString()
): Record<string, WeeklyLifestyleEntry> {
  const existing = entries[weekStartDate];
  const entry: WeeklyLifestyleEntry = {
    weekStartDate,
    alcoholConsumed: patch.alcoholConsumed,
    drinkingDays: patch.drinkingDays,
    exerciseDays: patch.exerciseDays,
    sleepConsistency: patch.sleepConsistency,
    wellbeingRating: patch.wellbeingRating,
    skipped: patch.skipped ?? false,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };
  return {
    ...entries,
    [weekStartDate]: entry,
  };
}

export function deleteWeeklyEntry(
  entries: Record<string, WeeklyLifestyleEntry>,
  weekStartDate: string
): Record<string, WeeklyLifestyleEntry> {
  if (!(weekStartDate in entries)) return entries;
  const next = { ...entries };
  delete next[weekStartDate];
  return next;
}

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sum = nums.reduce((acc, v) => acc + v, 0);
  return Math.round((sum / nums.length) * 10) / 10;
}

const WELLBEING_SCORE: Record<WellbeingRating, number> = {
  very_bad: 1,
  bad: 2,
  okay: 3,
  good: 4,
  very_good: 5,
};

const SCORE_TO_WELLBEING: WellbeingRating[] = [
  'very_bad',
  'bad',
  'okay',
  'good',
  'very_good',
];

export function deriveWeeklyWellbeingFromDaily(
  ratings: WellbeingRating[]
): WellbeingRating | null {
  if (ratings.length === 0) return null;
  const total = ratings.reduce((sum, r) => sum + WELLBEING_SCORE[r], 0);
  const rounded = Math.min(5, Math.max(1, Math.round(total / ratings.length)));
  return SCORE_TO_WELLBEING[rounded - 1];
}

export function computeLifestyleDashboard(
  dailyEntries: Record<string, DailyLifestyleEntry>,
  weeklyEntries: Record<string, WeeklyLifestyleEntry>,
  now: Date
): LifestyleDashboardStats {
  const todayKey = formatLocalDateKey(now);
  const currentWeekKeys = getCurrentWeekLocalDateKeys(now);
  const previousWeekMonday = addLocalDays(parseLocalDateKey(currentWeekKeys[0]), -7);
  const previousWeekKeys = getCurrentWeekLocalDateKeys(previousWeekMonday);

  const currentMonthPrefix = todayKey.slice(0, 7); // YYYY-MM
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthPrefix = formatLocalDateKey(prevMonthDate).slice(0, 7);

  const todayEntry = dailyEntries[todayKey];

  // Smoking
  let weeklyCigarettesTotal = 0;
  let weeklyCigarettesLoggedDays = 0;
  for (const key of currentWeekKeys) {
    const c = dailyEntries[key]?.cigarettesCount;
    if (typeof c === 'number') {
      weeklyCigarettesTotal += c;
      weeklyCigarettesLoggedDays += 1;
    }
  }

  let monthlyCigarettesTotal = 0;
  const monthlyCigaretteValues: number[] = [];
  let previousMonthCigarettesTotal = 0;

  for (const entry of Object.values(dailyEntries)) {
    if (typeof entry.cigarettesCount === 'number') {
      if (entry.dateKey.startsWith(currentMonthPrefix)) {
        monthlyCigarettesTotal += entry.cigarettesCount;
        monthlyCigaretteValues.push(entry.cigarettesCount);
      } else if (entry.dateKey.startsWith(prevMonthPrefix)) {
        previousMonthCigarettesTotal += entry.cigarettesCount;
      }
    }
  }

  // Sleep
  const allSleepValues: number[] = [];
  for (const entry of Object.values(dailyEntries)) {
    if (typeof entry.sleepHours === 'number') {
      allSleepValues.push(entry.sleepHours);
    }
  }

  const currentWeekSleepValues = currentWeekKeys
    .map((k) => dailyEntries[k]?.sleepHours)
    .filter((v): v is number => typeof v === 'number');

  const previousWeekSleepValues = previousWeekKeys
    .map((k) => dailyEntries[k]?.sleepHours)
    .filter((v): v is number => typeof v === 'number');

  const recentSleepDays = currentWeekKeys.map((dateKey) => ({
    dateKey,
    hours: dailyEntries[dateKey]?.sleepHours ?? null,
  }));

  // Derive sleep schedule consistency from current week's daily sleep entries
  let derivedSleepConsistency: LifestyleDashboardStats['derivedSleepConsistency'] = {
    label: 'Not enough data',
    spreadHours: null,
    loggedDays: currentWeekSleepValues.length,
  };
  if (currentWeekSleepValues.length >= 2) {
    const spread =
      Math.round(
        (Math.max(...currentWeekSleepValues) -
          Math.min(...currentWeekSleepValues)) *
          10
      ) / 10;
    let label = 'Very inconsistent';
    if (spread <= 0.5) label = 'Very consistent';
    else if (spread <= 1.0) label = 'Consistent';
    else if (spread <= 2.0) label = 'Moderate';
    else if (spread <= 3.0) label = 'Inconsistent';
    derivedSleepConsistency = {
      label,
      spreadHours: spread,
      loggedDays: currentWeekSleepValues.length,
    };
  }

  // Weekly entry (legacy fallback) + daily-derived alcohol & exercise totals
  const currentWeekStart = getWeekStartDateKey(now);
  const currentWeeklyEntry = weeklyEntries[currentWeekStart];

  const dailyAlcoholValues = currentWeekKeys
    .map((k) => dailyEntries[k]?.alcoholConsumed)
    .filter((v): v is NonNullable<DailyLifestyleEntry['alcoholConsumed']> =>
      Boolean(v)
    );
  const dailyDrinkingDays = dailyAlcoholValues.filter((v) => v === 'yes').length;
  let weeklyAlcoholConsumed: LifestyleDashboardStats['weeklyAlcoholConsumed'] =
    currentWeeklyEntry?.alcoholConsumed ?? null;
  let weeklyDrinkingDays: number | null =
    currentWeeklyEntry?.drinkingDays ?? null;
  if (dailyAlcoholValues.length > 0) {
    if (dailyDrinkingDays > 0) {
      weeklyAlcoholConsumed = 'yes';
      weeklyDrinkingDays = dailyDrinkingDays;
    } else if (dailyAlcoholValues.some((v) => v === 'no')) {
      weeklyAlcoholConsumed = 'no';
      weeklyDrinkingDays = 0;
    } else {
      weeklyAlcoholConsumed = 'prefer_not_to_answer';
      weeklyDrinkingDays = null;
    }
  }

  const dailyExerciseValues = currentWeekKeys
    .map((k) => dailyEntries[k]?.exercised)
    .filter((v): v is boolean => typeof v === 'boolean');
  const weeklyExerciseDays: number | null =
    dailyExerciseValues.length > 0
      ? dailyExerciseValues.filter(Boolean).length
      : (currentWeeklyEntry?.exerciseDays ?? null);

  const dailyWellbeingRatings = currentWeekKeys
    .map((k) => dailyEntries[k]?.wellbeingRating)
    .filter((v): v is WellbeingRating => Boolean(v));
  const weeklyWellbeing: WellbeingRating | null =
    deriveWeeklyWellbeingFromDaily(dailyWellbeingRatings) ??
    currentWeeklyEntry?.wellbeingRating ??
    null;

  const currentWeekWaterValues = currentWeekKeys
    .map((k) => dailyEntries[k]?.waterMl)
    .filter((v): v is number => typeof v === 'number');

  // Masturbation history (sorted newest first)
  const masturbationHistory = Object.values(dailyEntries)
    .filter(
      (e): e is DailyLifestyleEntry & { masturbation: NonNullable<DailyLifestyleEntry['masturbation']> } =>
        e.masturbation !== null && e.masturbation !== undefined
    )
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
    .map((e) => ({ dateKey: e.dateKey, value: e.masturbation }));

  return {
    todayCigarettes: todayEntry?.cigarettesCount ?? null,
    weeklyCigarettesTotal,
    weeklyCigarettesLoggedDays,
    monthlyCigarettesTotal,
    monthlyCigarettesAverage: average(monthlyCigaretteValues),
    previousMonthCigarettesTotal,
    averageSleepHours: average(allSleepValues),
    currentWeekSleepAverage: average(currentWeekSleepValues),
    previousWeekSleepAverage: average(previousWeekSleepValues),
    derivedSleepConsistency,
    recentSleepDays,
    weeklyAlcoholConsumed,
    weeklyDrinkingDays,
    weeklyExerciseDays,
    weeklyWellbeing,
    todayWellbeing: todayEntry?.wellbeingRating ?? null,
    todayWaterMl: todayEntry?.waterMl ?? null,
    weeklyWaterAverageMl: average(currentWeekWaterValues),
    masturbationHistory,
  };
}
