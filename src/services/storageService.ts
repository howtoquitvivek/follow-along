import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TRACKING_PREFERENCES,
  DEFAULT_TIME_WINDOWS,
  DEFAULT_WATER_GOAL_ML,
} from '../data/routineSchedule';
import type {
  AppSettings,
  PersistedDataExport,
  RoutineRecord,
} from '../types/tracking';

const RECORDS_STORAGE_KEY = 'follow_along.v1.records';
const SETTINGS_STORAGE_KEY = 'follow_along.v1.settings';
const SCHEMA_VERSION = 1;

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class BrowserLocalStorageBackend implements StorageBackend {
  private memoryFallback = new Map<string, string>();

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback to memory if storage is unavailable
    }
    return this.memoryFallback.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback to memory if storage quota/access fails
    }
    this.memoryFallback.set(key, value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
    this.memoryFallback.delete(key);
  }
}

export class StorageService {
  private backend: StorageBackend;

  constructor(backend: StorageBackend = new BrowserLocalStorageBackend()) {
    this.backend = backend;
  }

  loadRecords(): Record<string, RoutineRecord> {
    const raw = this.backend.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, RoutineRecord>;
      }
      return {};
    } catch {
      return {};
    }
  }

  saveRecords(records: Record<string, RoutineRecord>): void {
    this.backend.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  }

  loadSettings(): AppSettings {
    const raw = this.backend.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      const hasExistingData = Boolean(
        this.backend.getItem(RECORDS_STORAGE_KEY) ||
          this.backend.getItem('follow_along.v1.lifestyle_daily')
      );
      return {
        timeWindows: { ...DEFAULT_TIME_WINDOWS },
        scheduleConfig: { ...DEFAULT_SCHEDULE_CONFIG },
        hasCompletedOnboarding: hasExistingData,
        trackingPreferences: { ...DEFAULT_TRACKING_PREFERENCES },
        theme: 'light',
        waterGoalMl: DEFAULT_WATER_GOAL_ML,
        notifications: { ...DEFAULT_NOTIFICATION_SETTINGS },
      };
    }
    try {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const mergedWindows = {
        ...DEFAULT_TIME_WINDOWS,
        ...(parsed.timeWindows ?? {}),
      };
      // Migrate exact previous default windows (5am-12pm / 6pm-11:59pm) to new defaults
      const isLegacyDefault =
        mergedWindows.morningStartMinutes === 300 &&
        mergedWindows.morningEndMinutes === 720 &&
        mergedWindows.nightStartMinutes === 1080 &&
        mergedWindows.nightEndMinutes === 1439;
      return {
        timeWindows: isLegacyDefault
          ? { ...DEFAULT_TIME_WINDOWS }
          : mergedWindows,
        scheduleConfig: {
          ...DEFAULT_SCHEDULE_CONFIG,
          ...(parsed.scheduleConfig ?? {}),
        },
        hasCompletedOnboarding: parsed.hasCompletedOnboarding ?? true,
        trackingPreferences: {
          ...DEFAULT_TRACKING_PREFERENCES,
          ...(parsed.trackingPreferences ?? {}),
        },
        theme: parsed.theme ?? 'light',
        waterGoalMl: parsed.waterGoalMl ?? DEFAULT_WATER_GOAL_ML,
        notifications: {
          ...DEFAULT_NOTIFICATION_SETTINGS,
          ...(parsed.notifications ?? {}),
        },
      };
    } catch {
      return {
        timeWindows: { ...DEFAULT_TIME_WINDOWS },
        scheduleConfig: { ...DEFAULT_SCHEDULE_CONFIG },
        hasCompletedOnboarding: true,
        trackingPreferences: { ...DEFAULT_TRACKING_PREFERENCES },
        theme: 'light',
        waterGoalMl: DEFAULT_WATER_GOAL_ML,
        notifications: { ...DEFAULT_NOTIFICATION_SETTINGS },
      };
    }
  }

  saveSettings(settings: AppSettings): void {
    this.backend.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }

  exportAllData(): PersistedDataExport {
    return {
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      settings: this.loadSettings(),
      records: this.loadRecords(),
    };
  }

  clearAllData(): void {
    this.backend.removeItem(RECORDS_STORAGE_KEY);
    this.backend.removeItem(SETTINGS_STORAGE_KEY);
  }
}

export const storageService = new StorageService();
