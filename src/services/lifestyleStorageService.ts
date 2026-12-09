import type { StorageBackend } from './storageService';
import type {
  DailyLifestyleEntry,
  WeeklyLifestyleEntry,
} from '../types/lifestyle';

const DAILY_LIFESTYLE_KEY = 'follow_along.v1.lifestyle.daily';
const WEEKLY_LIFESTYLE_KEY = 'follow_along.v1.lifestyle.weekly';

class BrowserLifestyleStorageBackend implements StorageBackend {
  private memoryFallback = new Map<string, string>();

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback to memory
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
      // Fallback to memory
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

export class LifestyleStorageService {
  private backend: StorageBackend;

  constructor(backend: StorageBackend = new BrowserLifestyleStorageBackend()) {
    this.backend = backend;
  }

  loadDailyEntries(): Record<string, DailyLifestyleEntry> {
    const raw = this.backend.getItem(DAILY_LIFESTYLE_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, DailyLifestyleEntry>;
      }
      return {};
    } catch {
      return {};
    }
  }

  saveDailyEntries(entries: Record<string, DailyLifestyleEntry>): void {
    this.backend.setItem(DAILY_LIFESTYLE_KEY, JSON.stringify(entries));
  }

  loadWeeklyEntries(): Record<string, WeeklyLifestyleEntry> {
    const raw = this.backend.getItem(WEEKLY_LIFESTYLE_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, WeeklyLifestyleEntry>;
      }
      return {};
    } catch {
      return {};
    }
  }

  saveWeeklyEntries(entries: Record<string, WeeklyLifestyleEntry>): void {
    this.backend.setItem(WEEKLY_LIFESTYLE_KEY, JSON.stringify(entries));
  }

  clearAllLifestyleData(): void {
    this.backend.removeItem(DAILY_LIFESTYLE_KEY);
    this.backend.removeItem(WEEKLY_LIFESTYLE_KEY);
  }
}

export const lifestyleStorageService = new LifestyleStorageService();
