import type {
  DailySchedule,
  RoutineStepDefinition,
  RoutineTemplateKey,
  ScheduleConfig,
  TimeWindowConfig,
  Weekday,
} from '../types/routine';
import type {
  LifestyleTrackingPreferences,
  NotificationSettings,
} from '../types/tracking';

export const DEFAULT_TRACKING_PREFERENCES: LifestyleTrackingPreferences = {
  water: true,
  smoking: true,
  alcohol: true,
  exercise: true,
  sleep: true,
  wellbeing: true,
  masturbation: true,
};

export const DEFAULT_WATER_GOAL_ML = 2500;

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  morningReminderEnabled: false,
  morningReminderMinutes: 8 * 60, // 8:00 AM
  nightReminderEnabled: false,
  nightReminderMinutes: 21 * 60 + 30, // 9:30 PM
  waterReminderEnabled: false,
  waterIntervalHours: 2,
  waterStartMinutes: 9 * 60, // 9:00 AM
  waterEndMinutes: 21 * 60, // 9:00 PM
};

export const DEFAULT_TIME_WINDOWS: TimeWindowConfig = {
  morningStartMinutes: 5 * 60, // 5:00 AM
  morningEndMinutes: 13 * 60, // 1:00 PM
  nightStartMinutes: 18 * 60, // 6:00 PM
  nightEndMinutes: 1 * 60, // 1:00 AM (next day)
};

export const DEFAULT_SCHEDULE_CONFIG: ScheduleConfig = {
  startDateKey: '',
  azidermDaysPerWeek: 0,
  tretinDaysPerWeek: 0,
};

const MORNING_CLEANSE: RoutineStepDefinition = {
  id: 'am-cleanse',
  stepNumber: 1,
  title: 'Cleanse',
  productId: 'cleanser',
  productName: 'Gentle Cleanser',
  instruction: 'Wash your face gently with lukewarm water and pat dry.',
  category: 'cleanser',
};

const MORNING_TREATMENT: RoutineStepDefinition = {
  id: 'am-treatment',
  stepNumber: 2,
  title: 'Apply Treatment',
  productId: 'am-treatment',
  productName: 'Morning Treatment',
  instruction: 'Apply a thin layer as directed and let it settle.',
  category: 'treatment',
};

const createMorningMoisturize = (stepNumber: number): RoutineStepDefinition => ({
  id: 'am-moisturize',
  stepNumber,
  title: 'Moisturize',
  productId: 'moisturizer',
  productName: 'Daily Moisturizer',
  instruction: 'Apply evenly across your face and neck.',
  category: 'moisturizer',
});

const createMorningSunscreen = (stepNumber: number): RoutineStepDefinition => ({
  id: 'am-sunscreen',
  stepNumber,
  title: 'Sunscreen',
  productId: 'sunscreen',
  productName: 'Sunscreen SPF 50',
  instruction: 'Apply generously as your final morning step.',
  category: 'sunscreen',
});

const MORNING_BASIC_STEPS: RoutineStepDefinition[] = [
  MORNING_CLEANSE,
  createMorningMoisturize(2),
  createMorningSunscreen(3),
];

const MORNING_TREATMENT_STEPS: RoutineStepDefinition[] = [
  MORNING_CLEANSE,
  MORNING_TREATMENT,
  createMorningMoisturize(3),
  createMorningSunscreen(4),
];

const NIGHT_CLEANSE: RoutineStepDefinition = {
  id: 'pm-cleanse',
  stepNumber: 1,
  title: 'Cleanse',
  productId: 'cleanser',
  productName: 'Gentle Cleanser',
  instruction: 'Wash your face gently and rinse thoroughly with water.',
  category: 'cleanser',
};

const NIGHT_TREATMENT: RoutineStepDefinition = {
  id: 'pm-treatment',
  stepNumber: 2,
  title: 'Apply Treatment',
  productId: 'pm-treatment',
  productName: 'Night Treatment',
  instruction: 'Apply as directed to clean, dry skin.',
  category: 'treatment',
};

const createNightMoisturize = (stepNumber: number): RoutineStepDefinition => ({
  id: 'pm-moisturize',
  stepNumber,
  title: 'Moisturize',
  productId: 'moisturizer',
  productName: 'Daily Moisturizer',
  instruction: 'Apply gently to keep your skin hydrated overnight.',
  category: 'moisturizer',
});

const NIGHT_BASIC_STEPS: RoutineStepDefinition[] = [
  NIGHT_CLEANSE,
  createNightMoisturize(2),
];

const NIGHT_TREATMENT_STEPS: RoutineStepDefinition[] = [
  NIGHT_CLEANSE,
  NIGHT_TREATMENT,
  createNightMoisturize(3),
];

const BASIC_DAY: DailySchedule = {
  morningLabel: 'Basic routine',
  nightLabel: 'Basic routine',
  morning: MORNING_BASIC_STEPS,
  night: NIGHT_BASIC_STEPS,
};

export const WEEKLY_SCHEDULE: Record<Weekday, DailySchedule> = {
  monday: BASIC_DAY,
  tuesday: BASIC_DAY,
  wednesday: BASIC_DAY,
  thursday: BASIC_DAY,
  friday: BASIC_DAY,
  saturday: BASIC_DAY,
  sunday: BASIC_DAY,
};

export const WEEKDAY_ORDER: Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export const MEDICAL_DISCLAIMER =
  'For personal routine and habit tracking only. This app does not provide medical advice.';

const FREQUENCY_OFFSETS: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 4, 6],
  5: [0, 1, 3, 4, 6],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

function getAnchorWeekdayIndex(startDateKey: string): number {
  if (!startDateKey) return 0; // Monday
  const [y, m, d] = startDateKey.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const date = new Date(y, m - 1, d);
  return (date.getDay() + 6) % 7;
}

function pickWeekdaysForFrequency(
  anchorIndex: number,
  daysPerWeek: number
): Set<Weekday> {
  const clamped = Math.max(0, Math.min(7, Math.round(daysPerWeek)));
  const offsets = FREQUENCY_OFFSETS[clamped] ?? [];
  const result = new Set<Weekday>();
  for (const offset of offsets) {
    result.add(WEEKDAY_ORDER[(anchorIndex + offset) % 7]);
  }
  return result;
}

export function getDefaultTemplateSteps(
  key: RoutineTemplateKey
): RoutineStepDefinition[] {
  const source =
    key === 'morningBasic'
      ? MORNING_BASIC_STEPS
      : key === 'morningTreatment'
        ? MORNING_TREATMENT_STEPS
        : key === 'nightBasic'
          ? NIGHT_BASIC_STEPS
          : NIGHT_TREATMENT_STEPS;
  return source.map((s) => ({ ...s }));
}

function normalizeSteps(
  steps: RoutineStepDefinition[]
): RoutineStepDefinition[] {
  return steps.map((step, index) => ({
    ...step,
    stepNumber: index + 1,
  }));
}

export function generateWeeklySchedule(
  config: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG
): Record<Weekday, DailySchedule> {
  const anchorIndex = getAnchorWeekdayIndex(config.startDateKey);
  const amTreatmentDays = pickWeekdaysForFrequency(
    anchorIndex,
    config.azidermDaysPerWeek
  );
  const pmTreatmentDays = pickWeekdaysForFrequency(
    anchorIndex,
    config.tretinDaysPerWeek
  );

  const morningBasic = config.customTemplates?.morningBasic
    ? normalizeSteps(config.customTemplates.morningBasic)
    : MORNING_BASIC_STEPS;
  const morningTreatment = config.customTemplates?.morningTreatment
    ? normalizeSteps(config.customTemplates.morningTreatment)
    : MORNING_TREATMENT_STEPS;
  const nightBasic = config.customTemplates?.nightBasic
    ? normalizeSteps(config.customTemplates.nightBasic)
    : NIGHT_BASIC_STEPS;
  const nightTreatment = config.customTemplates?.nightTreatment
    ? normalizeSteps(config.customTemplates.nightTreatment)
    : NIGHT_TREATMENT_STEPS;

  const morningTreatmentLabel = config.customTemplates?.morningTreatment
    ? (morningTreatment.find((s) => s.category === 'treatment')?.productName ??
        'Morning treatment')
    : 'Morning treatment';
  const nightTreatmentLabel = config.customTemplates?.nightTreatment
    ? (nightTreatment.find((s) => s.category === 'treatment')?.productName ??
        'Night treatment')
    : 'Night treatment';

  const schedule = {} as Record<Weekday, DailySchedule>;
  for (const day of WEEKDAY_ORDER) {
    const hasAmTreatment = amTreatmentDays.has(day);
    const hasPmTreatment = pmTreatmentDays.has(day);
    schedule[day] = {
      morningLabel: hasAmTreatment ? morningTreatmentLabel : 'Basic routine',
      nightLabel: hasPmTreatment ? nightTreatmentLabel : 'Basic routine',
      morning: hasAmTreatment ? morningTreatment : morningBasic,
      night: hasPmTreatment ? nightTreatment : nightBasic,
    };
  }
  return schedule;
}
