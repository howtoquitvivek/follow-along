import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { INACTIVE_PRODUCTS } from '../data/products';
import {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TIME_WINDOWS,
  WEEKLY_SCHEDULE,
  generateWeeklySchedule,
} from '../data/routineSchedule';
import { StorageService, type StorageBackend } from '../services/storageService';
import {
  buildRecordId,
  computeDayHistoryStatus,
  computeStatistics,
  getEarliestTrackedDateKey,
  getEffectiveStartDateKey,
  markRoutineSkippedInRecords,
  toggleStepInRecords,
  undoSkipInRecords,
} from '../services/trackingService';
import type { Weekday } from '../types/routine';
import type { RoutineRecord } from '../types/tracking';
import {
  addLocalDays,
  formatLocalDateKey,
  getCurrentWeekLocalDateKeys,
  getLocalWeekday,
  getMonthGridDays,
  parseLocalDateKey,
} from '../utils/dateUtils';
import {
  determineActiveContext,
  validateTimeWindows,
} from '../utils/scheduleUtils';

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

describe('Exact Dermatologist Skincare Schedule', () => {
  const azidermDays: Weekday[] = ['monday', 'wednesday', 'friday'];
  const tretinDays: Weekday[] = ['monday', 'thursday'];
  const allDays: Weekday[] = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];

  it('includes Aziderm 10% only on Monday, Wednesday, and Friday mornings', () => {
    for (const day of allDays) {
      const morning = WEEKLY_SCHEDULE[day].morning;
      const hasAziderm = morning.some((s) => s.productId === 'aziderm-10');
      if (azidermDays.includes(day)) {
        expect(hasAziderm).toBe(true);
        expect(morning).toHaveLength(4);
      } else {
        expect(hasAziderm).toBe(false);
        expect(morning).toHaveLength(3);
      }
    }
  });

  it('includes Tretin 0.025% and dry-wait step only on Monday and Thursday nights', () => {
    for (const day of allDays) {
      const night = WEEKLY_SCHEDULE[day].night;
      const hasTretin = night.some((s) => s.productId === 'tretin-0025');
      const hasDryWait = night.some((s) => s.id === 'pm-dry-wait');
      if (tretinDays.includes(day)) {
        expect(hasTretin).toBe(true);
        expect(hasDryWait).toBe(true);
        expect(night).toHaveLength(4);
      } else {
        expect(hasTretin).toBe(false);
        expect(hasDryWait).toBe(false);
        expect(night).toHaveLength(2);
      }
    }
  });

  it('never includes any excluded/inactive products in any scheduled step', () => {
    const inactiveNames = INACTIVE_PRODUCTS.map((p) => p.name.toLowerCase());
    for (const day of allDays) {
      const steps = [
        ...WEEKLY_SCHEDULE[day].morning,
        ...WEEKLY_SCHEDULE[day].night,
      ];
      for (const step of steps) {
        const nameLower = step.productName.toLowerCase();
        for (const excluded of inactiveNames) {
          expect(nameLower).not.toContain(excluded);
        }
      }
    }
  });
});

describe('Local Date Handling & Month/Year Transitions', () => {
  it('formats and parses local dates without UTC shift', () => {
    const dec31 = new Date(2026, 11, 31, 23, 55, 0);
    expect(formatLocalDateKey(dec31)).toBe('2026-12-31');
    expect(getLocalWeekday(dec31)).toBe('thursday');

    const jan1 = addLocalDays(dec31, 1);
    expect(formatLocalDateKey(jan1)).toBe('2027-01-01');
    expect(getLocalWeekday(jan1)).toBe('friday');

    const parsed = parseLocalDateKey('2027-01-01');
    expect(parsed.getFullYear()).toBe(2027);
    expect(parsed.getMonth()).toBe(0);
    expect(parsed.getDate()).toBe(1);
  });

  it('builds a valid 7-column calendar grid across month boundaries', () => {
    const grid = getMonthGridDays(2026, 11); // December 2026
    expect(grid.length % 7).toBe(0);
    const decDays = grid.filter((c) => c.isCurrentMonth);
    expect(decDays).toHaveLength(31);
  });
});

describe('Time-Aware Routine Selection', () => {
  it('shows morning routine during morning window (5:00 AM - 12:00 PM)', () => {
    const morningTime = new Date(2026, 11, 7, 8, 30, 0); // Monday Dec 7, 2026 8:30 AM
    const ctx = determineActiveContext(morningTime, DEFAULT_TIME_WINDOWS);
    expect(ctx.period).toBe('morning');
    expect(ctx.primarySession).toBe('morning');
    expect(ctx.primaryLabel).toBe('Aziderm 10% Gel');
    expect(ctx.nextUp.session).toBe('night');
    expect(ctx.nextUp.label).toBe('Tretin 0.025%');
  });

  it('shows pending morning during midday, and hides primary once morning is completed', () => {
    const middayTime = new Date(2026, 11, 7, 14, 0, 0); // Monday 2:00 PM
    const ctxPending = determineActiveContext(middayTime, DEFAULT_TIME_WINDOWS);
    expect(ctxPending.period).toBe('midday');
    expect(ctxPending.primarySession).toBe('morning');

    const completedMorning: RoutineRecord = {
      id: '2026-12-07_morning',
      dateKey: '2026-12-07',
      weekday: 'monday',
      session: 'morning',
      scheduledStepIds: ['am-cleanse', 'am-aziderm', 'am-moisturize', 'am-sunscreen'],
      completedSteps: [],
      skippedStepIds: [],
      status: 'completed',
      updatedAt: middayTime.toISOString(),
    };
    const ctxDone = determineActiveContext(
      middayTime,
      DEFAULT_TIME_WINDOWS,
      completedMorning
    );
    expect(ctxDone.primarySession).toBeNull();
    expect(ctxDone.isPrimaryFinished).toBe(true);
    expect(ctxDone.nextUp.session).toBe('night');
  });

  it('shows night routine during night window and tomorrow morning as nextUp', () => {
    const nightTime = new Date(2026, 11, 7, 21, 15, 0); // Monday 9:15 PM
    const ctx = determineActiveContext(nightTime, DEFAULT_TIME_WINDOWS);
    expect(ctx.period).toBe('night');
    expect(ctx.primarySession).toBe('night');
    expect(ctx.primaryLabel).toBe('Tretin 0.025%');
    expect(ctx.nextUp.session).toBe('morning');
    expect(ctx.nextUp.isTomorrow).toBe(true);
    expect(ctx.nextUp.weekday).toBe('tuesday');
    expect(ctx.nextUp.label).toBe('Basic routine');
  });
});

describe('Tracking, Undo, Skip, and Statistics', () => {
  it('completes steps, transitions to completed, supports undo, and preserves prior days', () => {
    let records: Record<string, RoutineRecord> = {};
    const day1 = '2026-12-07'; // Monday

    // Toggle all 4 morning steps
    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-cleanse');
    expect(records[buildRecordId(day1, 'morning')].status).toBe('in_progress');

    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-aziderm');
    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-moisturize');
    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-sunscreen');

    const morningRec = records[buildRecordId(day1, 'morning')];
    expect(morningRec.status).toBe('completed');
    expect(morningRec.completedAt).toBeDefined();
    expect(morningRec.completedSteps).toHaveLength(4);

    // Undo one step -> reverts to in_progress
    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-sunscreen');
    expect(records[buildRecordId(day1, 'morning')].status).toBe('in_progress');
    expect(records[buildRecordId(day1, 'morning')].completedAt).toBeUndefined();

    // Complete again
    records = toggleStepInRecords(records, day1, 'monday', 'morning', 'am-sunscreen');
    expect(records[buildRecordId(day1, 'morning')].status).toBe('completed');

    // Skip night routine and undo skip
    records = markRoutineSkippedInRecords(records, day1, 'monday', 'night');
    expect(records[buildRecordId(day1, 'night')].status).toBe('skipped');
    records = undoSkipInRecords(records, day1, 'night');
    expect(records[buildRecordId(day1, 'night')].status).toBe('not_started');

    // Complete night routine for day1
    for (const sid of ['pm-cleanse', 'pm-dry-wait', 'pm-tretin', 'pm-moisturize']) {
      records = toggleStepInRecords(records, day1, 'monday', 'night', sid);
    }

    // Day 2 (Tuesday) should not affect Day 1
    const day2 = '2026-12-08';
    records = toggleStepInRecords(records, day2, 'tuesday', 'morning', 'am-cleanse');
    expect(records[buildRecordId(day1, 'morning')].status).toBe('completed');
    expect(records[buildRecordId(day2, 'morning')].status).toBe('in_progress');

    const earliest = getEarliestTrackedDateKey(records);
    expect(earliest).toBe(day1);

    expect(computeDayHistoryStatus(day1, records, day2, earliest)).toBe('completed');
    expect(computeDayHistoryStatus(day2, records, day2, earliest)).toBe('partial');

    const stats = computeStatistics(records, parseLocalDateKey(day2));
    expect(stats.totalMorningCompleted).toBe(1);
    expect(stats.totalNightCompleted).toBe(1);
    expect(stats.currentStreak).toBe(1);
    expect(stats.bestStreak).toBe(1);
    expect(stats.totalMissedRoutines).toBe(0);
  });

  it('persists, exports, and resets records via StorageService', () => {
    const storage = new StorageService(new MemoryStorageBackend());
    let records: Record<string, RoutineRecord> = {};
    records = toggleStepInRecords(records, '2026-12-08', 'tuesday', 'morning', 'am-cleanse');
    storage.saveRecords(records);

    const loaded = storage.loadRecords();
    expect(loaded['2026-12-08_morning'].completedSteps).toHaveLength(1);

    const exported = storage.exportAllData();
    expect(exported.version).toBe(1);
    expect(exported.records['2026-12-08_morning']).toBeDefined();

    storage.clearAllData();
    expect(storage.loadRecords()).toEqual({});
  });

  it('generates schedule from a custom start date and custom treatment frequencies', () => {
    // 2026-12-08 is a Tuesday
    const custom = generateWeeklySchedule({
      startDateKey: '2026-12-08',
      azidermDaysPerWeek: 3,
      tretinDaysPerWeek: 2,
    });
    expect(custom.tuesday.morningLabel).toBe('Aziderm 10% Gel');
    expect(custom.thursday.morningLabel).toBe('Aziderm 10% Gel');
    expect(custom.saturday.morningLabel).toBe('Aziderm 10% Gel');
    expect(custom.monday.morningLabel).toBe('Basic routine');

    expect(custom.tuesday.nightLabel).toBe('Tretin 0.025%');
    expect(custom.friday.nightLabel).toBe('Tretin 0.025%');
    expect(custom.monday.nightLabel).toBe('Basic routine');

    // Custom 4-day Aziderm and 3-day Tretin starting Wednesday 2026-12-09
    const customFreq = generateWeeklySchedule({
      startDateKey: '2026-12-09',
      azidermDaysPerWeek: 4,
      tretinDaysPerWeek: 3,
    });
    const azidermCount = Object.values(customFreq).filter(
      (d) => d.morningLabel === 'Aziderm 10% Gel'
    ).length;
    const tretinCount = Object.values(customFreq).filter(
      (d) => d.nightLabel === 'Tretin 0.025%'
    ).length;
    expect(azidermCount).toBe(4);
    expect(tretinCount).toBe(3);
  });

  it('returns current week dates in Monday-to-Sunday (M T W T F S S) order', () => {
    const tuesday = new Date(2026, 11, 8); // Tuesday Dec 8, 2026
    const weekKeys = getCurrentWeekLocalDateKeys(tuesday);
    expect(weekKeys).toEqual([
      '2026-12-07', // Mon
      '2026-12-08', // Tue
      '2026-12-09', // Wed
      '2026-12-10', // Thu
      '2026-12-11', // Fri
      '2026-12-12', // Sat
      '2026-12-13', // Sun
    ]);
    expect(weekKeys.map((k) => getLocalWeekday(parseLocalDateKey(k)))).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]);
  });

  it('renders App without crashing', () => {
    const html = renderToString(createElement(App));
    expect(html).toContain('Follow Along');
  });

  it('prevents inconsistent sequential state when undoing an earlier step', () => {
    let records: Record<string, RoutineRecord> = {};
    const day = '2026-12-07'; // Monday
    records = toggleStepInRecords(records, day, 'monday', 'morning', 'am-cleanse');
    records = toggleStepInRecords(records, day, 'monday', 'morning', 'am-aziderm');
    records = toggleStepInRecords(records, day, 'monday', 'morning', 'am-moisturize');

    expect(records[buildRecordId(day, 'morning')].completedSteps).toHaveLength(3);

    // Undoing step 1 must also clear steps 2 and 3
    records = toggleStepInRecords(records, day, 'monday', 'morning', 'am-cleanse');
    const updated = records[buildRecordId(day, 'morning')];
    expect(updated.completedSteps).toHaveLength(0);
    expect(updated.status).toBe('not_started');
  });

  it('unifies statistics and history boundaries with configuredStartDateKey', () => {
    let records: Record<string, RoutineRecord> = {};
    // Record on Dec 6, but configured start is Dec 8
    records = toggleStepInRecords(records, '2026-12-06', 'sunday', 'morning', 'am-cleanse');
    const effectiveStart = getEffectiveStartDateKey(records, '2026-12-08');
    expect(effectiveStart).toBe('2026-12-08');

    const stats = computeStatistics(
      records,
      parseLocalDateKey('2026-12-08'),
      '2026-12-08'
    );
    expect(stats.totalMissedRoutines).toBe(0);
    expect(stats.totalMorningCompleted).toBe(0);
  });

  it('validates morning and night time windows', () => {
    expect(validateTimeWindows(DEFAULT_TIME_WINDOWS)).toBeNull();
    expect(
      validateTimeWindows({
        ...DEFAULT_TIME_WINDOWS,
        morningStartMinutes: 13 * 60,
        morningEndMinutes: 12 * 60,
      })
    ).not.toBeNull();
    expect(
      validateTimeWindows({
        ...DEFAULT_TIME_WINDOWS,
        morningEndMinutes: 19 * 60,
        nightStartMinutes: 18 * 60,
      })
    ).not.toBeNull();
    // Overnight night end that overlaps morning start should fail
    expect(
      validateTimeWindows({
        ...DEFAULT_TIME_WINDOWS,
        morningStartMinutes: 5 * 60,
        nightStartMinutes: 18 * 60,
        nightEndMinutes: 6 * 60,
      })
    ).not.toBeNull();
  });

  it('treats overnight window (6:00 PM - 1:00 AM) as night before 1:00 AM', () => {
    const afterMidnight = new Date(2026, 11, 8, 0, 30, 0); // 12:30 AM
    const afterNightEnd = new Date(2026, 11, 8, 1, 15, 0); // 1:15 AM
    expect(
      determineActiveContext(afterMidnight, DEFAULT_TIME_WINDOWS).period
    ).toBe('night');
    expect(
      determineActiveContext(afterNightEnd, DEFAULT_TIME_WINDOWS).period
    ).toBe('late_night');
  });

  it('supports custom routine templates while keeping defaults intact', () => {
    const defaultSchedule = generateWeeklySchedule(DEFAULT_SCHEDULE_CONFIG);
    expect(defaultSchedule.tuesday.morning).toHaveLength(3);

    const customSchedule = generateWeeklySchedule({
      ...DEFAULT_SCHEDULE_CONFIG,
      customTemplates: {
        morningBasic: [
          {
            id: 'custom-1',
            stepNumber: 1,
            title: 'Cleanse',
            productName: 'Custom Cleanser',
            instruction: 'Wash gently.',
            category: 'cleanser',
          },
          {
            id: 'custom-2',
            stepNumber: 2,
            title: 'Hydrate',
            productName: 'Custom Moisturizer',
            instruction: 'Apply evenly.',
            category: 'moisturizer',
          },
        ],
      },
    });
    expect(customSchedule.tuesday.morning).toHaveLength(2);
    expect(customSchedule.tuesday.morning[0].productName).toBe('Custom Cleanser');
    // Uncustomized night routine remains untouched
    expect(customSchedule.tuesday.night).toHaveLength(2);
  });

  it('detects new vs existing users for onboarding and persists tracking preferences', () => {
    const freshBackend = new MemoryStorageBackend();
    const freshStorage = new StorageService(freshBackend);
    const freshSettings = freshStorage.loadSettings();
    expect(freshSettings.hasCompletedOnboarding).toBe(false);
    expect(freshSettings.trackingPreferences?.smoking).toBe(true);

    freshStorage.saveSettings({
      ...freshSettings,
      hasCompletedOnboarding: true,
      trackingPreferences: {
        ...freshSettings.trackingPreferences!,
        smoking: false,
        alcohol: false,
      },
    });
    const reloaded = freshStorage.loadSettings();
    expect(reloaded.hasCompletedOnboarding).toBe(true);
    expect(reloaded.trackingPreferences?.smoking).toBe(false);
    expect(reloaded.trackingPreferences?.alcohol).toBe(false);
  });
});
