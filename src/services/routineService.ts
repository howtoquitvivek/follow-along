import { ACTIVE_PRODUCT_LIST, INACTIVE_PRODUCTS } from '../data/products';
import {
  DEFAULT_SCHEDULE_CONFIG,
  MEDICAL_DISCLAIMER,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
  generateWeeklySchedule,
} from '../data/routineSchedule';
import type {
  DailySchedule,
  Product,
  RoutineSessionType,
  RoutineStepDefinition,
  ScheduleConfig,
  TimeWindowConfig,
  Weekday,
} from '../types/routine';
import type { RoutineRecord } from '../types/tracking';
import {
  determineActiveContext,
  getRoutineLabel,
  getRoutineSteps,
  type ActiveRoutineContext,
} from '../utils/scheduleUtils';

export const routineService = {
  getScheduleForDay(
    weekday: Weekday,
    scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
  ): DailySchedule {
    return generateWeeklySchedule(scheduleConfig)[weekday];
  },

  getSteps(
    weekday: Weekday,
    session: RoutineSessionType,
    scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
  ): RoutineStepDefinition[] {
    return getRoutineSteps(weekday, session, scheduleConfig);
  },

  getLabel(
    weekday: Weekday,
    session: RoutineSessionType,
    scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
  ): string {
    return getRoutineLabel(weekday, session, scheduleConfig);
  },

  getActiveContext(
    now: Date,
    timeWindows: TimeWindowConfig,
    morningRecord?: RoutineRecord,
    nightRecord?: RoutineRecord,
    scheduleConfig: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
  ): ActiveRoutineContext {
    return determineActiveContext(
      now,
      timeWindows,
      morningRecord,
      nightRecord,
      scheduleConfig
    );
  },

  getActiveProducts(): Product[] {
    return ACTIVE_PRODUCT_LIST;
  },

  getInactiveProducts(): Product[] {
    return INACTIVE_PRODUCTS;
  },

  getWeekdayOrder(): Weekday[] {
    return WEEKDAY_ORDER;
  },

  getWeekdayLabel(weekday: Weekday): string {
    return WEEKDAY_LABELS[weekday];
  },

  getDisclaimer(): string {
    return MEDICAL_DISCLAIMER;
  },
};
