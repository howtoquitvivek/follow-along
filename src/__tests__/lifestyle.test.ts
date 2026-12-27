import { describe, expect, it } from 'vitest';
import {
  computeLifestyleDashboard,
  deleteDailyEntry,
  deleteWeeklyEntry,
  upsertDailyEntry,
  upsertWeeklyEntry,
  validateCigarettesInput,
  validateDaysPerWeekInput,
  validateSleepHoursInput,
  validateWaterMlInput,
} from '../services/lifestyleService';
import { LifestyleStorageService } from '../services/lifestyleStorageService';
import type { StorageBackend } from '../services/storageService';
import type {
  DailyLifestyleEntry,
  WeeklyLifestyleEntry,
} from '../types/lifestyle';
import { getWeekStartDateKey } from '../utils/dateUtils';

class MemoryStorageBackend implements StorageBackend {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
}

describe('Lifestyle Input Validation', () => {
  it('validates cigarette count including blank/unanswered', () => {
    expect(validateCigarettesInput('')).toEqual({ valid: true, value: null });
    expect(validateCigarettesInput('0')).toEqual({ valid: true, value: 0 });
    expect(validateCigarettesInput('5')).toEqual({ valid: true, value: 5 });
    expect(validateCigarettesInput('-1').valid).toBe(false);
    expect(validateCigarettesInput('2.5').valid).toBe(false);
  });

  it('validates sleep hours including decimals and blank/unanswered', () => {
    expect(validateSleepHoursInput('')).toEqual({ valid: true, value: null });
    expect(validateSleepHoursInput('6.5')).toEqual({ valid: true, value: 6.5 });
    expect(validateSleepHoursInput('8')).toEqual({ valid: true, value: 8 });
    expect(validateSleepHoursInput('-2').valid).toBe(false);
    expect(validateSleepHoursInput('25').valid).toBe(false);
  });

  it('validates days per week (0-7) including blank', () => {
    expect(validateDaysPerWeekInput('')).toEqual({ valid: true, value: null });
    expect(validateDaysPerWeekInput('3')).toEqual({ valid: true, value: 3 });
    expect(validateDaysPerWeekInput('8').valid).toBe(false);
  });

  it('validates water ml input including blank and bounds', () => {
    expect(validateWaterMlInput('')).toEqual({ valid: true, value: null });
    expect(validateWaterMlInput('1500')).toEqual({ valid: true, value: 1500 });
    expect(validateWaterMlInput('-100').valid).toBe(false);
    expect(validateWaterMlInput('12000').valid).toBe(false);
  });
});

describe('Lifestyle Persistence, Editing, Deletion & Dashboard', () => {
  it('computes Monday weekStartDate across year boundaries', () => {
    const fridayJan1 = new Date(2027, 0, 1); // Friday Jan 1, 2027
    expect(getWeekStartDateKey(fridayJan1)).toBe('2026-12-28');
  });

  it('supports daily/weekly upsert, edit, individual delete, and dashboard stats', () => {
    let daily: Record<string, DailyLifestyleEntry> = {};
    let weekly: Record<string, WeeklyLifestyleEntry> = {};

    daily = upsertDailyEntry(daily, '2026-12-08', {
      cigarettesCount: 2,
      masturbation: 'prefer_not_to_answer',
      sleepHours: 6.5,
      wellbeingRating: 'good',
    });
    daily = upsertDailyEntry(daily, '2026-12-09', {
      cigarettesCount: 1,
      masturbation: 'no',
      sleepHours: 7.5,
      wellbeingRating: 'very_good',
    });

    weekly = upsertWeeklyEntry(weekly, '2026-12-07', {
      alcoholConsumed: 'no',
      drinkingDays: 0,
      exerciseDays: 3,
      sleepConsistency: 'consistent',
      wellbeingRating: 'good',
    });

    const stats = computeLifestyleDashboard(
      daily,
      weekly,
      new Date(2026, 11, 9, 10, 0, 0)
    );
    expect(stats.todayCigarettes).toBe(1);
    expect(stats.weeklyCigarettesTotal).toBe(3);
    expect(stats.monthlyCigarettesTotal).toBe(3);
    expect(stats.averageSleepHours).toBe(7);
    expect(stats.currentWeekSleepAverage).toBe(7);
    expect(stats.weeklyAlcoholConsumed).toBe('no');
    expect(stats.weeklyExerciseDays).toBe(3);
    expect(stats.masturbationHistory).toHaveLength(2);

    daily = deleteDailyEntry(daily, '2026-12-08');
    expect(daily['2026-12-08']).toBeUndefined();

    weekly = deleteWeeklyEntry(weekly, '2026-12-07');
    expect(weekly['2026-12-07']).toBeUndefined();
  });

  it('persists and clears lifestyle storage separately from skincare data', () => {
    const backend = new MemoryStorageBackend();
    backend.setItem('follow_along.v1.records', '{"kept":true}');
    const lifestyleStorage = new LifestyleStorageService(backend);

    const daily = upsertDailyEntry({}, '2026-12-09', {
      cigarettesCount: 0,
      masturbation: null,
      sleepHours: 7,
      wellbeingRating: 'okay',
    });
    lifestyleStorage.saveDailyEntries(daily);
    expect(lifestyleStorage.loadDailyEntries()['2026-12-09'].sleepHours).toBe(7);

    lifestyleStorage.clearAllLifestyleData();
    expect(lifestyleStorage.loadDailyEntries()).toEqual({});
    expect(backend.getItem('follow_along.v1.records')).toBe('{"kept":true}');
  });

  it('derives weekly alcohol, exercise days, and sleep consistency from daily inputs', () => {
    let daily: Record<string, DailyLifestyleEntry> = {};
    daily = upsertDailyEntry(daily, '2026-12-07', {
      cigarettesCount: 0,
      masturbation: null,
      sleepHours: 7,
      wellbeingRating: 'good',
      alcoholConsumed: 'yes',
      exercised: true,
    });
    daily = upsertDailyEntry(daily, '2026-12-08', {
      cigarettesCount: 0,
      masturbation: null,
      sleepHours: 7.5,
      wellbeingRating: 'good',
      alcoholConsumed: 'no',
      exercised: true,
    });
    daily = upsertDailyEntry(daily, '2026-12-09', {
      cigarettesCount: 0,
      masturbation: null,
      sleepHours: 7,
      wellbeingRating: 'okay',
      alcoholConsumed: 'no',
      exercised: false,
    });

    const stats = computeLifestyleDashboard(
      daily,
      {},
      new Date(2026, 11, 9, 12, 0, 0)
    );
    expect(stats.weeklyAlcoholConsumed).toBe('yes');
    expect(stats.weeklyDrinkingDays).toBe(1);
    expect(stats.weeklyExerciseDays).toBe(2);
    expect(stats.weeklyWellbeing).toBe('good');
    expect(stats.derivedSleepConsistency.label).toBe('Very consistent');
    expect(stats.derivedSleepConsistency.spreadHours).toBe(0.5);
  });
});
