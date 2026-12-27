export type MasturbationChoice = 'yes' | 'no' | 'prefer_not_to_answer';

export type AlcoholChoice = 'yes' | 'no' | 'prefer_not_to_answer';

export type WellbeingRating =
  | 'very_bad'
  | 'bad'
  | 'okay'
  | 'good'
  | 'very_good';

export type SleepConsistencyRating =
  | 'very_inconsistent'
  | 'inconsistent'
  | 'moderate'
  | 'consistent'
  | 'very_consistent';

export interface DailyLifestyleEntry {
  dateKey: string; // Local YYYY-MM-DD
  cigarettesCount: number | null;
  masturbation: MasturbationChoice | null;
  sleepHours: number | null;
  wellbeingRating: WellbeingRating | null;
  alcoholConsumed?: AlcoholChoice | null;
  exercised?: boolean | null;
  waterMl?: number | null;
  skipped?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyLifestyleEntry {
  weekStartDate: string; // Local Monday YYYY-MM-DD
  alcoholConsumed: AlcoholChoice | null;
  drinkingDays: number | null;
  exerciseDays: number | null;
  sleepConsistency: SleepConsistencyRating | null;
  wellbeingRating: WellbeingRating | null;
  skipped?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LifestyleDashboardStats {
  todayCigarettes: number | null;
  weeklyCigarettesTotal: number;
  weeklyCigarettesLoggedDays: number;
  monthlyCigarettesTotal: number;
  monthlyCigarettesAverage: number | null;
  previousMonthCigarettesTotal: number;
  averageSleepHours: number | null;
  currentWeekSleepAverage: number | null;
  previousWeekSleepAverage: number | null;
  derivedSleepConsistency: {
    label: string;
    spreadHours: number | null;
    loggedDays: number;
  };
  recentSleepDays: { dateKey: string; hours: number | null }[];
  weeklyAlcoholConsumed: AlcoholChoice | null;
  weeklyDrinkingDays: number | null;
  weeklyExerciseDays: number | null;
  weeklyWellbeing: WellbeingRating | null;
  todayWellbeing: WellbeingRating | null;
  todayWaterMl: number | null;
  weeklyWaterAverageMl: number | null;
  masturbationHistory: { dateKey: string; value: MasturbationChoice }[];
}
