import type {
  DailySchedule,
  RoutineStepDefinition,
  RoutineTemplateKey,
  ScheduleConfig,
  TimeWindowConfig,
  Weekday,
} from '../types/routine';
import type { LifestyleTrackingPreferences } from '../types/tracking';

export const DEFAULT_TRACKING_PREFERENCES: LifestyleTrackingPreferences = {
  smoking: true,
  alcohol: true,
  exercise: true,
  sleep: true,
  wellbeing: true,
  masturbation: true,
};

export const DEFAULT_TIME_WINDOWS: TimeWindowConfig = {
  morningStartMinutes: 5 * 60,       // 5:00 AM
  morningEndMinutes: 13 * 60,        // 1:00 PM
  nightStartMinutes: 18 * 60,        // 6:00 PM
  nightEndMinutes: 1 * 60,           // 1:00 AM (next day)
};

export const DEFAULT_SCHEDULE_CONFIG: ScheduleConfig = {
  startDateKey: '',
  azidermDaysPerWeek: 3,
  tretinDaysPerWeek: 2,
};

const MORNING_CLEANSE: RoutineStepDefinition = {
  id: 'am-cleanse',
  stepNumber: 1,
  title: 'Cleanse',
  productId: 'joy-face-wash',
  productName: 'Joy Skin Fruits Face Wash',
  instruction: 'Wash your face gently with lukewarm water and pat dry.',
  category: 'cleanser',
};

const MORNING_AZIDERM: RoutineStepDefinition = {
  id: 'am-aziderm',
  stepNumber: 2,
  title: 'Apply Treatment',
  productId: 'aziderm-10',
  productName: 'Aziderm 10% Gel (Azelaic Acid)',
  instruction:
    'Apply a thin film (~pea-sized for entire face, or a smaller amount on dark spots) and let it settle and dry.',
  safetyNote:
    'Use only on scheduled mornings. Avoid lips, mouth corners, nostrils, and irritated creases.',
  category: 'treatment',
};

const createMorningMoisturize = (stepNumber: number): RoutineStepDefinition => ({
  id: 'am-moisturize',
  stepNumber,
  title: 'Moisturize',
  productId: 'ponds-hydra-gel',
  productName: "Pond's Hydra Miracle Gel",
  instruction: 'Apply evenly across your face and neck.',
  category: 'moisturizer',
});

const createMorningSunscreen = (stepNumber: number): RoutineStepDefinition => ({
  id: 'am-sunscreen',
  stepNumber,
  title: 'Sunscreen',
  productId: 'derma-co-spf50',
  productName: 'The Derma Co SPF 50',
  instruction: 'Apply generously as your final morning step.',
  category: 'sunscreen',
});

const MORNING_BASIC_STEPS: RoutineStepDefinition[] = [
  MORNING_CLEANSE,
  createMorningMoisturize(2),
  createMorningSunscreen(3),
];

const MORNING_AZIDERM_STEPS: RoutineStepDefinition[] = [
  MORNING_CLEANSE,
  MORNING_AZIDERM,
  createMorningMoisturize(3),
  createMorningSunscreen(4),
];

const NIGHT_CLEANSE: RoutineStepDefinition = {
  id: 'pm-cleanse',
  stepNumber: 1,
  title: 'Cleanse',
  productId: 'joy-face-wash',
  productName: 'Joy Skin Fruits Face Wash',
  instruction: 'Wash your face gently and rinse thoroughly with water.',
  category: 'cleanser',
};

const NIGHT_DRY_WAIT: RoutineStepDefinition = {
  id: 'pm-dry-wait',
  stepNumber: 2,
  title: 'Let Skin Dry Completely',
  productName: 'Wait 20–30 minutes',
  instruction:
    'Pat dry gently with a clean towel and wait 20–30 minutes until your skin is completely dry.',
  safetyNote: 'Applying tretinoin to damp skin can increase irritation.',
  category: 'prep',
};

const NIGHT_TRETIN: RoutineStepDefinition = {
  id: 'pm-tretin',
  stepNumber: 3,
  title: 'Apply Treatment',
  productId: 'tretin-0025',
  productName: 'Tretin 0.025% (Tretinoin)',
  instruction:
    'Apply one pea-sized amount for the entire face (five areas: forehead, cheeks, chin, and nose only if prescribed), then wash your hands.',
  safetyNote:
    'Avoid eyelids, under-eyes, eye/mouth corners, lips, nostrils, and broken or irritated skin.',
  category: 'treatment',
};

const createNightMoisturize = (stepNumber: number): RoutineStepDefinition => ({
  id: 'pm-moisturize',
  stepNumber,
  title: 'Moisturize',
  productId: 'ponds-hydra-gel',
  productName: "Pond's Hydra Miracle Gel",
  instruction: 'Apply gently to keep your skin hydrated overnight.',
  category: 'moisturizer',
});

const NIGHT_BASIC_STEPS: RoutineStepDefinition[] = [
  NIGHT_CLEANSE,
  createNightMoisturize(2),
];

const NIGHT_TRETIN_STEPS: RoutineStepDefinition[] = [
  NIGHT_CLEANSE,
  NIGHT_DRY_WAIT,
  NIGHT_TRETIN,
  createNightMoisturize(4),
];

export const WEEKLY_SCHEDULE: Record<Weekday, DailySchedule> = {
  monday: {
    morningLabel: 'Aziderm 10% Gel',
    nightLabel: 'Tretin 0.025%',
    morning: MORNING_AZIDERM_STEPS,
    night: NIGHT_TRETIN_STEPS,
  },
  tuesday: {
    morningLabel: 'Basic routine',
    nightLabel: 'Basic routine',
    morning: MORNING_BASIC_STEPS,
    night: NIGHT_BASIC_STEPS,
  },
  wednesday: {
    morningLabel: 'Aziderm 10% Gel',
    nightLabel: 'Basic routine',
    morning: MORNING_AZIDERM_STEPS,
    night: NIGHT_BASIC_STEPS,
  },
  thursday: {
    morningLabel: 'Basic routine',
    nightLabel: 'Tretin 0.025%',
    morning: MORNING_BASIC_STEPS,
    night: NIGHT_TRETIN_STEPS,
  },
  friday: {
    morningLabel: 'Aziderm 10% Gel',
    nightLabel: 'Basic routine',
    morning: MORNING_AZIDERM_STEPS,
    night: NIGHT_BASIC_STEPS,
  },
  saturday: {
    morningLabel: 'Basic routine',
    nightLabel: 'Basic routine',
    morning: MORNING_BASIC_STEPS,
    night: NIGHT_BASIC_STEPS,
  },
  sunday: {
    morningLabel: 'Basic routine',
    nightLabel: 'Basic routine',
    morning: MORNING_BASIC_STEPS,
    night: NIGHT_BASIC_STEPS,
  },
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
  "This schedule reflects your dermatologist's instructions and is for personal routine tracking only. The app does not provide medical advice.";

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
  // Convert JS getDay() (Sun=0..Sat=6) to Mon=0..Sun=6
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
        ? MORNING_AZIDERM_STEPS
        : key === 'nightBasic'
          ? NIGHT_BASIC_STEPS
          : NIGHT_TRETIN_STEPS;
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
  const azidermDays = pickWeekdaysForFrequency(
    anchorIndex,
    config.azidermDaysPerWeek
  );
  const tretinDays = pickWeekdaysForFrequency(
    anchorIndex,
    config.tretinDaysPerWeek
  );

  const morningBasic = config.customTemplates?.morningBasic
    ? normalizeSteps(config.customTemplates.morningBasic)
    : MORNING_BASIC_STEPS;
  const morningTreatment = config.customTemplates?.morningTreatment
    ? normalizeSteps(config.customTemplates.morningTreatment)
    : MORNING_AZIDERM_STEPS;
  const nightBasic = config.customTemplates?.nightBasic
    ? normalizeSteps(config.customTemplates.nightBasic)
    : NIGHT_BASIC_STEPS;
  const nightTreatment = config.customTemplates?.nightTreatment
    ? normalizeSteps(config.customTemplates.nightTreatment)
    : NIGHT_TRETIN_STEPS;

  const morningTreatmentLabel = config.customTemplates?.morningTreatment
    ? (morningTreatment.find((s) => s.category === 'treatment')?.productName ??
        'Custom treatment')
    : 'Aziderm 10% Gel';
  const nightTreatmentLabel = config.customTemplates?.nightTreatment
    ? (nightTreatment.find((s) => s.category === 'treatment')?.productName ??
        'Custom treatment')
    : 'Tretin 0.025%';

  const schedule = {} as Record<Weekday, DailySchedule>;
  for (const day of WEEKDAY_ORDER) {
    const hasAziderm = azidermDays.has(day);
    const hasTretin = tretinDays.has(day);
    schedule[day] = {
      morningLabel: hasAziderm ? morningTreatmentLabel : 'Basic routine',
      nightLabel: hasTretin ? nightTreatmentLabel : 'Basic routine',
      morning: hasAziderm ? morningTreatment : morningBasic,
      night: hasTretin ? nightTreatment : nightBasic,
    };
  }
  return schedule;
}
