import { useCallback, useMemo, useState } from 'react';
import {
  deleteDailyLifestyleEntryRemote,
  pushDailyLifestyleEntry,
} from '../services/firestoreSyncService';
import {
  computeLifestyleDashboard,
  deleteDailyEntry,
  deleteWeeklyEntry,
  upsertDailyEntry,
  upsertWeeklyEntry,
} from '../services/lifestyleService';
import { lifestyleStorageService } from '../services/lifestyleStorageService';
import type {
  DailyLifestyleEntry,
  WeeklyLifestyleEntry,
} from '../types/lifestyle';

export function useLifestyle(now: Date, uid: string | null = null) {
  const [dailyEntries, setDailyEntries] = useState<
    Record<string, DailyLifestyleEntry>
  >(() => lifestyleStorageService.loadDailyEntries());

  const [weeklyEntries, setWeeklyEntries] = useState<
    Record<string, WeeklyLifestyleEntry>
  >(() => lifestyleStorageService.loadWeeklyEntries());

  const saveDaily = useCallback(
    (
      dateKey: string,
      patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
    ) => {
      setDailyEntries((prev) => {
        const next = upsertDailyEntry(prev, dateKey, patch);
        lifestyleStorageService.saveDailyEntries(next);
        if (uid && next[dateKey]) {
          void pushDailyLifestyleEntry(uid, next[dateKey]).catch(() => {});
        }
        return next;
      });
    },
    [uid]
  );

  const removeDaily = useCallback(
    (dateKey: string) => {
      setDailyEntries((prev) => {
        const next = deleteDailyEntry(prev, dateKey);
        lifestyleStorageService.saveDailyEntries(next);
        return next;
      });
      if (uid) {
        void deleteDailyLifestyleEntryRemote(uid, dateKey).catch(() => {});
      }
    },
    [uid]
  );

  const replaceAllDailyEntries = useCallback(
    (nextEntries: Record<string, DailyLifestyleEntry>) => {
      lifestyleStorageService.saveDailyEntries(nextEntries);
      setDailyEntries(nextEntries);
    },
    []
  );

  const saveWeekly = useCallback(
    (
      weekStartDate: string,
      patch: Omit<
        WeeklyLifestyleEntry,
        'weekStartDate' | 'createdAt' | 'updatedAt'
      >
    ) => {
      setWeeklyEntries((prev) => {
        const next = upsertWeeklyEntry(prev, weekStartDate, patch);
        lifestyleStorageService.saveWeeklyEntries(next);
        return next;
      });
    },
    []
  );

  const removeWeekly = useCallback((weekStartDate: string) => {
    setWeeklyEntries((prev) => {
      const next = deleteWeeklyEntry(prev, weekStartDate);
      lifestyleStorageService.saveWeeklyEntries(next);
      return next;
    });
  }, []);

  const clearAllLifestyle = useCallback(() => {
    lifestyleStorageService.clearAllLifestyleData();
    setDailyEntries({});
    setWeeklyEntries({});
  }, []);

  const dashboard = useMemo(
    () => computeLifestyleDashboard(dailyEntries, weeklyEntries, now),
    [dailyEntries, weeklyEntries, now]
  );

  return {
    dailyEntries,
    weeklyEntries,
    dashboard,
    saveDaily,
    removeDaily,
    replaceAllDailyEntries,
    saveWeekly,
    removeWeekly,
    clearAllLifestyle,
  };
}
