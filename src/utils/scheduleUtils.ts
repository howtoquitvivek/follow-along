import {
  DEFAULT_SCHEDULE_CONFIG,
  generateWeeklySchedule,
} from '../data/routineSchedule';
import type {
  RoutineSessionType,
  RoutineStepDefinition,
  ScheduleConfig,
  TimeWindowConfig,
  Weekday,
} from '../types/routine';
import type { RoutineRecord } from '../types/tracking';
import {
  addLocalDays,
  formatLocalDateKey,
  getLocalWeekday,
  getMinutesSinceMidnight,
} from './dateUtils';

export type TimePeriod = 'morning' | 'midday' | 'night' | 'late_night';

export interface ActiveRoutineContext {
  period: TimePeriod;
  /**
   * The primary session the user should see/act on right now, if any.
   * During midday, if morning is still pending, we surface morning so late users can record it;
   * if morning is done/skipped, primarySession is null and nextUp is night.
   */
  primarySession: RoutineSessionType | null;
  primaryDateKey: string;
  primaryWeekday: Weekday;
  primaryLabel: string;
  primarySteps: RoutineStepDefinition[];
  /**
   * Whether the primary session is already finished (completed or skipped) for the current window.
   */
  isPrimaryFinished: boolean;
  /**
   * The next upcoming routine preview.
   */
  nextUp: {
    session: RoutineSessionType;
    dateKey: string;
    weekday: Weekday;
    isTomorrow: boolean;
    label: string;
    steps: RoutineStepDefinition[];
  };
}

export function getRoutineSteps(
  weekday: Weekday,
  session: RoutineSessionType,
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): RoutineStepDefinition[] {
  const schedule = generateWeeklySchedule(scheduleConfig);
  return schedule[weekday][session];
}

export function getRoutineLabel(
  weekday: Weekday,
  session: RoutineSessionType,
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): string {
  const schedule = generateWeeklySchedule(scheduleConfig);
  return session === 'morning'
    ? schedule[weekday].morningLabel
    : schedule[weekday].nightLabel;
}

export function validateTimeWindows(config: TimeWindowConfig): string | null {
  if (config.morningStartMinutes >= config.morningEndMinutes) {
    return 'Morning start time must be earlier than morning end time.';
  }
  if (config.morningEndMinutes > config.nightStartMinutes) {
    return 'Morning end time cannot be later than night start time.';
  }
  if (config.nightEndMinutes === config.nightStartMinutes) {
    return 'Night start time and night end time cannot be the same.';
  }
  if (
    config.nightEndMinutes < config.nightStartMinutes &&
    config.nightEndMinutes > config.morningStartMinutes
  ) {
    return 'Overnight night end time cannot be later than morning start time.';
  }
  return null;
}

export function getTimePeriod(
  now: Date,
  timeWindows: TimeWindowConfig
): TimePeriod {
  const mins = getMinutesSinceMidnight(now);
  if (
    mins >= timeWindows.morningStartMinutes &&
    mins < timeWindows.morningEndMinutes
  ) {
    return 'morning';
  }
  if (
    mins >= timeWindows.morningEndMinutes &&
    mins < timeWindows.nightStartMinutes
  ) {
    return 'midday';
  }
  const isNight =
    timeWindows.nightEndMinutes >= timeWindows.nightStartMinutes
      ? mins >= timeWindows.nightStartMinutes &&
        mins <= timeWindows.nightEndMinutes
      : mins >= timeWindows.nightStartMinutes ||
        mins <= timeWindows.nightEndMinutes;
  if (isNight) {
    return 'night';
  }
  return 'late_night';
}

export function determineActiveContext(
  now: Date,
  timeWindows: TimeWindowConfig,
  morningRecord?: RoutineRecord,
  nightRecord?: RoutineRecord,
  scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): ActiveRoutineContext {
  const todayKey = formatLocalDateKey(now);
  const todayWeekday = getLocalWeekday(now);
  const tomorrow = addLocalDays(now, 1);
  const tomorrowKey = formatLocalDateKey(tomorrow);
  const tomorrowWeekday = getLocalWeekday(tomorrow);

  const period = getTimePeriod(now, timeWindows);

  const morningDone =
    morningRecord?.status === 'completed' || morningRecord?.status === 'skipped';
  const nightDone =
    nightRecord?.status === 'completed' || nightRecord?.status === 'skipped';

  if (period === 'morning') {
    return {
      period,
      primarySession: 'morning',
      primaryDateKey: todayKey,
      primaryWeekday: todayWeekday,
      primaryLabel: getRoutineLabel(todayWeekday, 'morning', scheduleConfig),
      primarySteps: getRoutineSteps(todayWeekday, 'morning', scheduleConfig),
      isPrimaryFinished: morningDone,
      nextUp: {
        session: 'night',
        dateKey: todayKey,
        weekday: todayWeekday,
        isTomorrow: false,
        label: getRoutineLabel(todayWeekday, 'night', scheduleConfig),
        steps: getRoutineSteps(todayWeekday, 'night', scheduleConfig),
      },
    };
  }

  if (period === 'midday') {
    // Between 12:00 PM and 6:00 PM:
    // If morning is not yet completed/skipped, let user record it late or mark skipped,
    // while keeping Night routine clearly previewed as Next Up.
    return {
      period,
      primarySession: morningDone ? null : 'morning',
      primaryDateKey: todayKey,
      primaryWeekday: todayWeekday,
      primaryLabel: getRoutineLabel(todayWeekday, 'morning', scheduleConfig),
      primarySteps: getRoutineSteps(todayWeekday, 'morning', scheduleConfig),
      isPrimaryFinished: morningDone,
      nextUp: {
        session: 'night',
        dateKey: todayKey,
        weekday: todayWeekday,
        isTomorrow: false,
        label: getRoutineLabel(todayWeekday, 'night', scheduleConfig),
        steps: getRoutineSteps(todayWeekday, 'night', scheduleConfig),
      },
    };
  }

  if (period === 'night') {
    return {
      period,
      primarySession: 'night',
      primaryDateKey: todayKey,
      primaryWeekday: todayWeekday,
      primaryLabel: getRoutineLabel(todayWeekday, 'night', scheduleConfig),
      primarySteps: getRoutineSteps(todayWeekday, 'night', scheduleConfig),
      isPrimaryFinished: nightDone,
      nextUp: {
        session: 'morning',
        dateKey: tomorrowKey,
        weekday: tomorrowWeekday,
        isTomorrow: true,
        label: getRoutineLabel(tomorrowWeekday, 'morning', scheduleConfig),
        steps: getRoutineSteps(tomorrowWeekday, 'morning', scheduleConfig),
      },
    };
  }

  // Late night (12:00 AM - 4:59 AM): Morning is next up today
  return {
    period,
    primarySession: null,
    primaryDateKey: todayKey,
    primaryWeekday: todayWeekday,
    primaryLabel: getRoutineLabel(todayWeekday, 'morning', scheduleConfig),
    primarySteps: getRoutineSteps(todayWeekday, 'morning', scheduleConfig),
    isPrimaryFinished: false,
    nextUp: {
      session: 'morning',
      dateKey: todayKey,
      weekday: todayWeekday,
      isTomorrow: false,
      label: getRoutineLabel(todayWeekday, 'morning', scheduleConfig),
      steps: getRoutineSteps(todayWeekday, 'morning', scheduleConfig),
    },
  };
}
