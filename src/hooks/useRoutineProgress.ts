import { useCallback, useMemo, useState } from 'react';
import {
  pushRoutineRecord,
  pushSettings,
} from '../services/firestoreSyncService';
import { storageService } from '../services/storageService';
import {
  buildRecordId,
  computeStatistics,
  createEmptyRecord,
  getEffectiveStartDateKey,
  markRoutineSkippedInRecords,
  toggleStepInRecords,
  undoSkipInRecords,
} from '../services/trackingService';
import type { RoutineSessionType, Weekday } from '../types/routine';
import type { AppSettings, RoutineRecord } from '../types/tracking';
import { formatLocalDateKey, getLocalWeekday } from '../utils/dateUtils';

export function useRoutineProgress(now: Date, uid: string | null = null) {
  const [records, setRecords] = useState<Record<string, RoutineRecord>>(() =>
    storageService.loadRecords()
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    storageService.loadSettings()
  );

  const todayKey = formatLocalDateKey(now);
  const todayWeekday = getLocalWeekday(now);

  const persistRecords = useCallback(
    (
      updater: (
        prev: Record<string, RoutineRecord>
      ) => Record<string, RoutineRecord>,
      changedRecordId?: string
    ) => {
      setRecords((prev) => {
        const next = updater(prev);
        storageService.saveRecords(next);
        if (uid && changedRecordId && next[changedRecordId]) {
          void pushRoutineRecord(uid, next[changedRecordId]).catch(() => {});
        }
        return next;
      });
    },
    [uid]
  );

  const toggleStep = useCallback(
    (
      dateKey: string,
      weekday: Weekday,
      session: RoutineSessionType,
      stepId: string
    ) => {
      persistRecords(
        (prev) =>
          toggleStepInRecords(
            prev,
            dateKey,
            weekday,
            session,
            stepId,
            new Date().toISOString(),
            settings.scheduleConfig
          ),
        buildRecordId(dateKey, session)
      );
    },
    [persistRecords, settings.scheduleConfig]
  );

  const skipRoutine = useCallback(
    (dateKey: string, weekday: Weekday, session: RoutineSessionType) => {
      persistRecords(
        (prev) =>
          markRoutineSkippedInRecords(
            prev,
            dateKey,
            weekday,
            session,
            new Date().toISOString(),
            settings.scheduleConfig
          ),
        buildRecordId(dateKey, session)
      );
    },
    [persistRecords, settings.scheduleConfig]
  );

  const undoSkipRoutine = useCallback(
    (dateKey: string, _weekday: Weekday, session: RoutineSessionType) => {
      persistRecords(
        (prev) => undoSkipInRecords(prev, dateKey, session),
        buildRecordId(dateKey, session)
      );
    },
    [persistRecords]
  );

  const updateSettings = useCallback(
    (nextSettings: AppSettings) => {
      setSettings(nextSettings);
      storageService.saveSettings(nextSettings);
      if (uid) {
        void pushSettings(uid, nextSettings).catch(() => {});
      }
    },
    [uid]
  );

  const replaceAllRecords = useCallback(
    (nextRecords: Record<string, RoutineRecord>) => {
      storageService.saveRecords(nextRecords);
      setRecords(nextRecords);
    },
    []
  );

  const replaceAllSettings = useCallback((nextSettings: AppSettings) => {
    storageService.saveSettings(nextSettings);
    setSettings(nextSettings);
  }, []);

  const resetAllData = useCallback(() => {
    storageService.clearAllData();
    setRecords({});
    setSettings(storageService.loadSettings());
  }, []);

  const exportData = useCallback(() => {
    return storageService.exportAllData();
  }, []);

  const nowIso = now.toISOString();

  const todayMorningRecord = useMemo(
    () =>
      records[buildRecordId(todayKey, 'morning')] ??
      createEmptyRecord(
        todayKey,
        todayWeekday,
        'morning',
        nowIso,
        settings.scheduleConfig
      ),
    [records, todayKey, todayWeekday, nowIso, settings.scheduleConfig]
  );

  const todayNightRecord = useMemo(
    () =>
      records[buildRecordId(todayKey, 'night')] ??
      createEmptyRecord(
        todayKey,
        todayWeekday,
        'night',
        nowIso,
        settings.scheduleConfig
      ),
    [records, todayKey, todayWeekday, nowIso, settings.scheduleConfig]
  );

  const earliestTrackedDateKey = useMemo(
    () =>
      getEffectiveStartDateKey(records, settings.scheduleConfig.startDateKey),
    [records, settings.scheduleConfig.startDateKey]
  );

  const statistics = useMemo(
    () =>
      computeStatistics(records, now, settings.scheduleConfig.startDateKey),
    [records, now, settings.scheduleConfig.startDateKey]
  );

  return {
    records,
    settings,
    todayKey,
    todayWeekday,
    todayMorningRecord,
    todayNightRecord,
    earliestTrackedDateKey,
    statistics,
    toggleStep,
    skipRoutine,
    undoSkipRoutine,
    updateSettings,
    replaceAllRecords,
    replaceAllSettings,
    resetAllData,
    exportData,
  };
}
