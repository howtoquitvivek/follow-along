import type {
  RoutineSessionType,
  ScheduleConfig,
  TimeWindowConfig,
  Weekday,
} from './routine';

export type RoutineStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'skipped';

export interface StepCompletionRecord {
  stepId: string;
  completedAt: string; // ISO timestamp
}

export interface RoutineRecord {
  id: string; // `${dateKey}_${session}`
  dateKey: string; // Local YYYY-MM-DD
  weekday: Weekday;
  session: RoutineSessionType;
  scheduledStepIds: string[];
  completedSteps: StepCompletionRecord[];
  skippedStepIds: string[];
  status: RoutineStatus;
  startedAt?: string;
  completedAt?: string;
  skippedAt?: string;
  updatedAt: string;
}

export type AppThemeMode = 'light' | 'dark' | 'system';

export interface NotificationSettings {
  morningReminderEnabled: boolean;
  morningReminderMinutes: number;
  nightReminderEnabled: boolean;
  nightReminderMinutes: number;
  waterReminderEnabled: boolean;
  waterIntervalHours: number;
  waterStartMinutes: number;
  waterEndMinutes: number;
}

export interface LifestyleTrackingPreferences {
  water: boolean;
  smoking: boolean;
  alcohol: boolean;
  exercise: boolean;
  sleep: boolean;
  wellbeing: boolean;
  masturbation: boolean;
}

export interface AppSettings {
  timeWindows: TimeWindowConfig;
  scheduleConfig: ScheduleConfig;
  hasCompletedOnboarding?: boolean;
  trackingPreferences?: LifestyleTrackingPreferences;
  theme?: AppThemeMode;
  waterGoalMl?: number;
  notifications?: NotificationSettings;
  profileName?: string;
}

export type DayHistoryStatus = 'completed' | 'partial' | 'missed' | 'upcoming';

export interface RoutineStatistics {
  totalMorningCompleted: number;
  totalNightCompleted: number;
  weeklyCompletionPercentage: number;
  currentStreak: number;
  bestStreak: number;
  totalMissedRoutines: number;
}

export interface PersistedDataExport {
  version: number;
  exportedAt: string;
  settings: AppSettings;
  records: Record<string, RoutineRecord>;
}
