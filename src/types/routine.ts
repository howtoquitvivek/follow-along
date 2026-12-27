export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export type RoutineSessionType = 'morning' | 'night';

export type ProductCategory =
  | 'cleanser'
  | 'treatment'
  | 'moisturizer'
  | 'sunscreen'
  | 'prep';

export interface CustomProductGuide {
  amountSummary?: string;
  howMuch?: string[];
  whereToApply?: string[];
  avoidAreas?: string[];
  extraTip?: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  category: ProductCategory;
  activeInRoutine: boolean;
  notes?: string;
  guide?: CustomProductGuide;
}

export interface RoutineStepDefinition {
  id: string;
  stepNumber: number;
  title: string;
  productId?: string;
  productName: string;
  instruction: string;
  safetyNote?: string;
  category: ProductCategory;
}

export interface DailySchedule {
  morningLabel: string;
  nightLabel: string;
  morning: RoutineStepDefinition[];
  night: RoutineStepDefinition[];
}

export interface TimeWindowConfig {
  morningStartMinutes: number; // default 300 (5:00 AM)
  morningEndMinutes: number;   // default 720 (12:00 PM)
  nightStartMinutes: number;   // default 1080 (6:00 PM)
  nightEndMinutes: number;     // default 1439 (11:59 PM)
}

export type RoutineTemplateKey =
  | 'morningBasic'
  | 'morningTreatment'
  | 'nightBasic'
  | 'nightTreatment';

export type CustomRoutineTemplates = Partial<
  Record<RoutineTemplateKey, RoutineStepDefinition[]>
>;

export interface ScheduleConfig {
  /** Local YYYY-MM-DD date from which the routine starts. Empty string uses standard Mon-Sun week. */
  startDateKey: string;
  /** Number of mornings per week to use Aziderm 10% (0-7, initial 3). */
  azidermDaysPerWeek: number;
  /** Number of nights per week to use Tretin 0.025% (0-7, initial 2). */
  tretinDaysPerWeek: number;
  /** Optional user-customized steps & products per routine template. */
  customTemplates?: CustomRoutineTemplates;
  /** Optional user-customized product library for step dropdowns. */
  customProducts?: Product[];
}
