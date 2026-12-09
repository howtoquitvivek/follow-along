import { DEFAULT_SCHEDULE_CONFIG } from '../data/routineSchedule';
import type {
  RoutineSessionType,
  ScheduleConfig,
  Weekday,
} from '../types/routine';
import type {
  DayHistoryStatus,
  RoutineRecord,
  RoutineStatistics,
} from '../types/tracking';
import {
  addLocalDays,
  formatLocalDateKey,
  getLocalWeekday,
  parseLocalDateKey,
} from '../utils/dateUtils';
import { getRoutineSteps } from '../utils/scheduleUtils';

export function buildRecordId(
  dateKey: string,
  session: RoutineSessionType
): string {
  return `${dateKey}_${session}`;
}

export function createEmptyRecord(
  dateKey: string,
  weekday: Weekday,
  session: RoutineSessionType,
  nowIso: string = new Date().toISOString(),
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): RoutineRecord {
  const scheduledSteps = getRoutineSteps(weekday, session, scheduleConfig);
  return {
    id: buildRecordId(dateKey, session),
    dateKey,
    weekday,
    session,
    scheduledStepIds: scheduledSteps.map((s) => s.id),
    completedSteps: [],
    skippedStepIds: [],
    status: 'not_started',
    updatedAt: nowIso,
  };
}

export function toggleStepInRecords(
  records: Record<string, RoutineRecord>,
  dateKey: string,
  weekday: Weekday,
  session: RoutineSessionType,
  stepId: string,
  nowIso: string = new Date().toISOString(),
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): Record<string, RoutineRecord> {
  const id = buildRecordId(dateKey, session);
  const existing =
    records[id] ??
    createEmptyRecord(dateKey, weekday, session, nowIso, scheduleConfig);

  const scheduledIds = existing.scheduledStepIds;
  const alreadyCompleted = existing.completedSteps.some(
    (s) => s.stepId === stepId
  );

  const stepIndex = scheduledIds.indexOf(stepId);
  const nextCompletedSteps = alreadyCompleted
    ? existing.completedSteps.filter((s) => {
        if (s.stepId === stepId) return false;
        // Prevent inconsistent sequential state: unchecking an earlier step also unchecks later steps
        if (stepIndex !== -1) {
          const idx = scheduledIds.indexOf(s.stepId);
          if (idx > stepIndex) return false;
        }
        return true;
      })
    : [...existing.completedSteps, { stepId, completedAt: nowIso }];

  const nextSkippedStepIds = existing.skippedStepIds.filter(
    (sid) => sid !== stepId
  );

  const allCompleted =
    scheduledIds.length > 0 &&
    scheduledIds.every((sid) =>
      nextCompletedSteps.some((c) => c.stepId === sid)
    );

  let nextStatus: RoutineRecord['status'] = 'not_started';
  if (allCompleted) {
    nextStatus = 'completed';
  } else if (nextCompletedSteps.length > 0) {
    nextStatus = 'in_progress';
  }

  const updated: RoutineRecord = {
    ...existing,
    completedSteps: nextCompletedSteps,
    skippedStepIds: nextSkippedStepIds,
    status: nextStatus,
    startedAt:
      existing.startedAt ??
      (nextCompletedSteps.length > 0 ? nowIso : undefined),
    completedAt: allCompleted ? nowIso : undefined,
    skippedAt: undefined,
    updatedAt: nowIso,
  };

  return {
    ...records,
    [id]: updated,
  };
}

export function markRoutineSkippedInRecords(
  records: Record<string, RoutineRecord>,
  dateKey: string,
  weekday: Weekday,
  session: RoutineSessionType,
  nowIso: string = new Date().toISOString(),
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): Record<string, RoutineRecord> {
  const id = buildRecordId(dateKey, session);
  const existing =
    records[id] ??
    createEmptyRecord(dateKey, weekday, session, nowIso, scheduleConfig);

  const completedIds = new Set(existing.completedSteps.map((s) => s.stepId));
  const skippedStepIds = existing.scheduledStepIds.filter(
    (sid) => !completedIds.has(sid)
  );

  const updated: RoutineRecord = {
    ...existing,
    skippedStepIds,
    status: 'skipped',
    skippedAt: nowIso,
    completedAt: undefined,
    updatedAt: nowIso,
  };

  return {
    ...records,
    [id]: updated,
  };
}

export function undoSkipInRecords(
  records: Record<string, RoutineRecord>,
  dateKey: string,
  session: RoutineSessionType,
  nowIso: string = new Date().toISOString()
): Record<string, RoutineRecord> {
  const id = buildRecordId(dateKey, session);
  const existing = records[id];
  if (!existing) return records;

  const hasProgress = existing.completedSteps.length > 0;
  const updated: RoutineRecord = {
    ...existing,
    skippedStepIds: [],
    status: hasProgress ? 'in_progress' : 'not_started',
    skippedAt: undefined,
    updatedAt: nowIso,
  };

  return {
    ...records,
    [id]: updated,
  };
}

export function getEarliestTrackedDateKey(
  records: Record<string, RoutineRecord>
): string | null {
  const keys = Object.values(records)
    .filter(
      (r) =>
        r.status !== 'not_started' ||
        r.completedSteps.length > 0 ||
        r.skippedStepIds.length > 0
    )
    .map((r) => r.dateKey)
    .sort();
  return keys.length > 0 ? keys[0] : null;
}

export function getEffectiveStartDateKey(
  records: Record<string, RoutineRecord>,
  configuredStartDateKey?: string
): string | null {
  const earliestRecord = getEarliestTrackedDateKey(records);
  const configured = configuredStartDateKey || null;
  if (configured && earliestRecord) {
    return configured > earliestRecord ? configured : earliestRecord;
  }
  return configured ?? earliestRecord;
}

export function computeDayHistoryStatus(
  dateKey: string,
  records: Record<string, RoutineRecord>,
  todayDateKey: string,
  earliestTrackedDateKey: string | null
): DayHistoryStatus {
  if (dateKey > todayDateKey) {
    return 'upcoming';
  }

  const morning = records[buildRecordId(dateKey, 'morning')];
  const night = records[buildRecordId(dateKey, 'night')];

  const morningCompleted = morning?.status === 'completed';
  const nightCompleted = night?.status === 'completed';

  if (morningCompleted && nightCompleted) {
    return 'completed';
  }

  const anyProgress =
    morningCompleted ||
    nightCompleted ||
    morning?.status === 'in_progress' ||
    night?.status === 'in_progress';

  if (anyProgress) {
    return 'partial';
  }

  // If today has not been started yet, keep it neutral grey rather than red
  if (dateKey === todayDateKey) {
    const bothSkipped =
      morning?.status === 'skipped' && night?.status === 'skipped';
    return bothSkipped ? 'missed' : 'upcoming';
  }

  // Past days before the user started tracking are grey (not applicable)
  if (!earliestTrackedDateKey || dateKey < earliestTrackedDateKey) {
    return 'upcoming';
  }

  return 'missed';
}

export function computeStatistics(
  records: Record<string, RoutineRecord>,
  todayDate: Date,
  configuredStartDateKey?: string
): RoutineStatistics {
  const todayKey = formatLocalDateKey(todayDate);
  const earliestKey = getEffectiveStartDateKey(records, configuredStartDateKey);

  let totalMorningCompleted = 0;
  let totalNightCompleted = 0;

  for (const record of Object.values(records)) {
    if (earliestKey && record.dateKey < earliestKey) continue;
    if (record.status === 'completed') {
      if (record.session === 'morning') totalMorningCompleted += 1;
      if (record.session === 'night') totalNightCompleted += 1;
    }
  }

  // Weekly completion percentage (last 7 local days, bounded by earliest tracked date)
  let weeklyCompletedCount = 0;
  let weeklyScheduledCount = 0;
  for (let i = 0; i < 7; i++) {
    const d = addLocalDays(todayDate, -i);
    const key = formatLocalDateKey(d);
    if (earliestKey && key >= earliestKey) {
      weeklyScheduledCount += 2;
      if (records[buildRecordId(key, 'morning')]?.status === 'completed') {
        weeklyCompletedCount += 1;
      }
      if (records[buildRecordId(key, 'night')]?.status === 'completed') {
        weeklyCompletedCount += 1;
      }
    }
  }

  const weeklyCompletionPercentage =
    weeklyScheduledCount > 0
      ? Math.round((weeklyCompletedCount / weeklyScheduledCount) * 100)
      : 0;

  // Missed routines & streaks from earliestKey through yesterday (plus today if skipped)
  let totalMissedRoutines = 0;
  let currentStreak = 0;
  let bestStreak = 0;

  if (earliestKey) {
    const startDate = parseLocalDateKey(earliestKey);
    let runningStreak = 0;
    let cursor = new Date(startDate.getTime());

    while (formatLocalDateKey(cursor) <= todayKey) {
      const key = formatLocalDateKey(cursor);
      const morning = records[buildRecordId(key, 'morning')];
      const night = records[buildRecordId(key, 'night')];

      const isPastDay = key < todayKey;
      if (isPastDay) {
        if (morning?.status !== 'completed') totalMissedRoutines += 1;
        if (night?.status !== 'completed') totalMissedRoutines += 1;
      } else {
        if (morning?.status === 'skipped') totalMissedRoutines += 1;
        if (night?.status === 'skipped') totalMissedRoutines += 1;
      }

      const bothDone =
        morning?.status === 'completed' && night?.status === 'completed';

      if (bothDone) {
        runningStreak += 1;
        if (runningStreak > bestStreak) {
          bestStreak = runningStreak;
        }
      } else if (isPastDay) {
        runningStreak = 0;
      }

      cursor = addLocalDays(cursor, 1);
    }

    // Current streak: count backwards from today (if today both done) or yesterday
    let streakCursor = new Date(
      todayDate.getFullYear(),
      todayDate.getMonth(),
      todayDate.getDate()
    );
    const todayMorning = records[buildRecordId(todayKey, 'morning')];
    const todayNight = records[buildRecordId(todayKey, 'night')];
    const todayComplete =
      todayMorning?.status === 'completed' &&
      todayNight?.status === 'completed';

    if (!todayComplete) {
      streakCursor = addLocalDays(streakCursor, -1);
    }

    while (formatLocalDateKey(streakCursor) >= earliestKey) {
      const key = formatLocalDateKey(streakCursor);
      const m = records[buildRecordId(key, 'morning')];
      const n = records[buildRecordId(key, 'night')];
      if (m?.status === 'completed' && n?.status === 'completed') {
        currentStreak += 1;
        streakCursor = addLocalDays(streakCursor, -1);
      } else {
        break;
      }
    }
  }

  return {
    totalMorningCompleted,
    totalNightCompleted,
    weeklyCompletionPercentage,
    currentStreak,
    bestStreak,
    totalMissedRoutines,
  };
}

export function getDayRecords(
  records: Record<string, RoutineRecord>,
  dateKey: string,
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): {
  weekday: Weekday;
  morning: RoutineRecord;
  night: RoutineRecord;
} {
  const date = parseLocalDateKey(dateKey);
  const weekday = getLocalWeekday(date);
  const nowIso = new Date().toISOString();
  const morning =
    records[buildRecordId(dateKey, 'morning')] ??
    createEmptyRecord(dateKey, weekday, 'morning', nowIso, scheduleConfig);
  const night =
    records[buildRecordId(dateKey, 'night')] ??
    createEmptyRecord(dateKey, weekday, 'night', nowIso, scheduleConfig);
  return { weekday, morning, night };
}
