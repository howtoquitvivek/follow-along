import { describe, expect, it } from 'vitest';
import { DEFAULT_SCHEDULE_CONFIG } from '../data/routineSchedule';
import {
  computeDailyOverview,
  computePersonalInsights,
} from '../services/insightsService';
import {
  SkinProgressStorageService,
  removeSkinProgressEntry,
  upsertSkinProgressEntry,
} from '../services/skinProgressService';
import type { StorageBackend } from '../services/storageService';
import {
  createEmptyRecord,
  toggleStepInRecords,
} from '../services/trackingService';
import type {
  DailyLifestyleEntry,
  WeeklyLifestyleEntry,
} from '../types/lifestyle';
import type { RoutineRecord } from '../types/tracking';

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

describe('Daily Overview', () => {
  it('computes skincare steps, lifestyle status, and progress percent', () => {
    const morning = createEmptyRecord('2026-12-09', 'wednesday', 'morning');
    const night = createEmptyRecord('2026-12-09', 'wednesday', 'night');

    const emptyOverview = computeDailyOverview(
      'wednesday',
      DEFAULT_SCHEDULE_CONFIG,
      morning,
      night
    );
    expect(emptyOverview.skincareCompletedSteps).toBe(0);
    expect(emptyOverview.skincareTotalSteps).toBe(6); // 4 morning (Aziderm) + 2 night
    expect(emptyOverview.lifestyleStatus).toBe('pending');
    expect(emptyOverview.sleepHours).toBeNull();
    expect(emptyOverview.wellbeingRating).toBeNull();
    expect(emptyOverview.dailyProgressPercent).toBe(0);

    const updatedMorning = {
      ...morning,
      completedSteps: [
        { stepId: 'am-cleanse', completedAt: '2026-12-09T08:00:00Z' },
        { stepId: 'am-aziderm', completedAt: '2026-12-09T08:02:00Z' },
      ],
    };
    const lifestyle: DailyLifestyleEntry = {
      dateKey: '2026-12-09',
      cigarettesCount: 0,
      masturbation: null,
      sleepHours: 7.5,
      wellbeingRating: 'good',
      createdAt: '2026-12-09T09:00:00Z',
      updatedAt: '2026-12-09T09:00:00Z',
    };

    const updatedOverview = computeDailyOverview(
      'wednesday',
      DEFAULT_SCHEDULE_CONFIG,
      updatedMorning,
      night,
      lifestyle
    );
    expect(updatedOverview.skincareCompletedSteps).toBe(2);
    expect(updatedOverview.lifestyleStatus).toBe('completed');
    expect(updatedOverview.sleepHours).toBe(7.5);
    expect(updatedOverview.wellbeingRating).toBe('good');
    expect(updatedOverview.dailyProgressPercent).toBe(43); // 3 / 7
  });
});

describe('Personal Insights', () => {
  it('does not invent missing values or treat unanswered smoking as zero', () => {
    const records: Record<string, RoutineRecord> = {};
    const daily: Record<string, DailyLifestyleEntry> = {
      '2026-12-09': {
        dateKey: '2026-12-09',
        cigarettesCount: null,
        masturbation: null,
        sleepHours: 6.5,
        wellbeingRating: 'okay',
        createdAt: '2026-12-09T09:00:00Z',
        updatedAt: '2026-12-09T09:00:00Z',
      },
    };
    const weekly: Record<string, WeeklyLifestyleEntry> = {};

    const insights = computePersonalInsights(
      records,
      daily,
      weekly,
      new Date(2026, 11, 9),
      '2026-12-09'
    );
    expect(insights.smoking.weeklyTotal).toBeNull();
    expect(insights.smoking.averagePerLoggedDay).toBeNull();
    expect(insights.sleep.weeklyAverage).toBe(6.5);
    expect(insights.exercise.daysThisWeek).toBeNull();
    expect(insights.wellbeing.recentDailyRatings).toHaveLength(1);
  });

  it('calculates weekly skincare completion and completed vs missed days', () => {
    let records: Record<string, RoutineRecord> = {};
    // Monday Dec 7: complete both morning and night
    for (const sid of [
      'am-cleanse',
      'am-aziderm',
      'am-moisturize',
      'am-sunscreen',
    ]) {
      records = toggleStepInRecords(records, '2026-12-07', 'monday', 'morning', sid);
    }
    for (const sid of [
      'pm-cleanse',
      'pm-dry-wait',
      'pm-tretin',
      'pm-moisturize',
    ]) {
      records = toggleStepInRecords(records, '2026-12-07', 'monday', 'night', sid);
    }
    // Tuesday Dec 8: missed

    const insights = computePersonalInsights(
      records,
      {},
      {},
      new Date(2026, 11, 9), // Wednesday
      '2026-12-07'
    );
    expect(insights.skincare.completedDays).toBe(1);
    expect(insights.skincare.missedDays).toBe(1);
    expect(insights.skincare.weeklyCompletionPercent).toBe(33); // 2 of 6 sessions
  });
});

describe('Skin Progress Service & Storage', () => {
  it('saves, edits, deletes, and persists skin progress metadata separately', () => {
    const backend = new MemoryStorageBackend();
    backend.setItem('follow_along.v1.records', '{"skincare":true}');
    const storage = new SkinProgressStorageService(backend);

    let entries = upsertSkinProgressEntry([], {
      id: 'skin_1',
      dateKey: '2026-12-08',
      acne: 'mild',
      darkSpots: 'moderate',
      irritation: 'none',
      dryness: 'mild',
      notes: 'Day 1 check-in',
      photoId: 'photo_1',
    });
    entries = upsertSkinProgressEntry(entries, {
      id: 'skin_2',
      dateKey: '2026-12-09',
      acne: 'none',
      darkSpots: 'mild',
      irritation: 'none',
      dryness: 'none',
      notes: 'Looking calmer',
      photoId: null,
    });

    storage.saveEntries(entries);
    const loaded = storage.loadEntries();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].dateKey).toBe('2026-12-09'); // sorted newest first

    // Edit entry
    const edited = upsertSkinProgressEntry(loaded, {
      id: 'skin_2',
      dateKey: '2026-12-09',
      acne: 'mild',
      darkSpots: 'mild',
      irritation: 'none',
      dryness: 'none',
      notes: 'Updated note',
      photoId: null,
    });
    expect(edited.find((e) => e.id === 'skin_2')?.notes).toBe('Updated note');

    // Delete entry
    const remaining = removeSkinProgressEntry(edited, 'skin_1');
    expect(remaining).toHaveLength(1);

    storage.clearEntries();
    expect(storage.loadEntries()).toEqual([]);
    expect(backend.getItem('follow_along.v1.records')).toBe('{"skincare":true}');
  });
});
