import { useState } from 'react';
import { SkipForward, Trash2 } from 'lucide-react';
import { validateDaysPerWeekInput } from '../../services/lifestyleService';
import type {
  AlcoholChoice,
  SleepConsistencyRating,
  WeeklyLifestyleEntry,
  WellbeingRating,
} from '../../types/lifestyle';
import { formatReadableDate, parseLocalDateKey } from '../../utils/dateUtils';
import { AlertBanner } from '../Alert/AlertBanner';

interface WeeklyCheckInCardProps {
  weekStartDate: string;
  existingEntry?: WeeklyLifestyleEntry;
  onSave: (
    weekStartDate: string,
    patch: Omit<
      WeeklyLifestyleEntry,
      'weekStartDate' | 'createdAt' | 'updatedAt'
    >
  ) => void;
  onDelete: (weekStartDate: string) => void;
}

const ALCOHOL_OPTIONS: { value: AlcoholChoice; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'prefer_not_to_answer', label: 'Prefer not to answer' },
];

const SLEEP_CONSISTENCY_OPTIONS: {
  value: SleepConsistencyRating;
  label: string;
}[] = [
  { value: 'very_inconsistent', label: 'Very inconsistent' },
  { value: 'inconsistent', label: 'Inconsistent' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'consistent', label: 'Consistent' },
  { value: 'very_consistent', label: 'Very consistent' },
];

const WELLBEING_OPTIONS: { value: WellbeingRating; label: string }[] = [
  { value: 'very_bad', label: 'Very bad' },
  { value: 'bad', label: 'Bad' },
  { value: 'okay', label: 'Okay' },
  { value: 'good', label: 'Good' },
  { value: 'very_good', label: 'Very good' },
];

export function WeeklyCheckInCard({
  weekStartDate,
  existingEntry,
  onSave,
  onDelete,
}: WeeklyCheckInCardProps) {
  const [alcohol, setAlcohol] = useState<AlcoholChoice | null>(
    () => existingEntry?.alcoholConsumed ?? null
  );
  const [drinkingDaysStr, setDrinkingDaysStr] = useState<string>(() =>
    existingEntry && existingEntry.drinkingDays !== null
      ? String(existingEntry.drinkingDays)
      : ''
  );
  const [exerciseDaysStr, setExerciseDaysStr] = useState<string>(() =>
    existingEntry && existingEntry.exerciseDays !== null
      ? String(existingEntry.exerciseDays)
      : ''
  );
  const [sleepConsistency, setSleepConsistency] =
    useState<SleepConsistencyRating | null>(
      () => existingEntry?.sleepConsistency ?? null
    );
  const [wellbeing, setWellbeing] = useState<WellbeingRating | null>(
    () => existingEntry?.wellbeingRating ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const drinkCheck = validateDaysPerWeekInput(drinkingDaysStr);
    if (!drinkCheck.valid) {
      setError(drinkCheck.error ?? 'Invalid drinking days.');
      return;
    }
    const exerciseCheck = validateDaysPerWeekInput(exerciseDaysStr);
    if (!exerciseCheck.valid) {
      setError(exerciseCheck.error ?? 'Invalid exercise days.');
      return;
    }

    setError(null);
    onSave(weekStartDate, {
      alcoholConsumed: alcohol,
      drinkingDays: drinkCheck.value,
      exerciseDays: exerciseCheck.value,
      sleepConsistency,
      wellbeingRating: wellbeing,
      skipped: false,
    });
    setSavedNotice('Weekly check-in saved.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleSkip = () => {
    setError(null);
    onSave(weekStartDate, {
      alcoholConsumed: null,
      drinkingDays: null,
      exerciseDays: null,
      sleepConsistency: null,
      wellbeingRating: null,
      skipped: true,
    });
    setAlcohol(null);
    setDrinkingDaysStr('');
    setExerciseDaysStr('');
    setSleepConsistency(null);
    setWellbeing(null);
    setSavedNotice('Weekly check-in skipped.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            Weekly Check-in
          </p>
          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#111827]">
            Week of {formatReadableDate(parseLocalDateKey(weekStartDate))}
          </h2>
          <p className="text-sm text-[#4B5563]">All questions are optional.</p>
        </div>

        {existingEntry && (
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              existingEntry.skipped
                ? 'border border-[#D1D5DB] bg-[#F1F3F5] text-[#4B5563]'
                : 'border border-[#B5CBBF] bg-[#EAF1ED] text-[#2E5A44]'
            }`}
          >
            {existingEntry.skipped ? 'Skipped' : 'Logged'}
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        {/* Alcohol */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            Did you consume alcohol this week?
          </p>
          <div className="flex flex-wrap gap-2">
            {ALCOHOL_OPTIONS.map((opt) => {
              const selected = alcohol === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAlcohol(selected ? null : opt.value)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#263D5A] bg-[#263D5A] text-white'
                      : 'border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drinking days & Exercise days */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
              Drinking days (approx.)
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={7}
              step={1}
              placeholder="0–7"
              value={drinkingDaysStr}
              onChange={(e) => setDrinkingDaysStr(e.target.value)}
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
              Exercise days
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={7}
              step={1}
              placeholder="0–7"
              value={exerciseDaysStr}
              onChange={(e) => setExerciseDaysStr(e.target.value)}
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>
        </div>

        {/* Sleep consistency */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            How consistent was your sleep schedule?
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SLEEP_CONSISTENCY_OPTIONS.map((opt) => {
              const selected = sleepConsistency === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setSleepConsistency(selected ? null : opt.value)
                  }
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#263D5A] bg-[#263D5A] text-white'
                      : 'border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weekly wellbeing */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            Overall wellbeing this week
          </p>
          <div className="flex flex-wrap gap-1.5">
            {WELLBEING_OPTIONS.map((opt) => {
              const selected = wellbeing === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setWellbeing(selected ? null : opt.value)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#263D5A] bg-[#263D5A] text-white'
                      : 'border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && <AlertBanner variant="danger">{error}</AlertBanner>}

        {savedNotice && <AlertBanner variant="success">{savedNotice}</AlertBanner>}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="min-h-[44px] flex-1 rounded-xl bg-[#263D5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3149]"
          >
            {existingEntry ? 'Update weekly check-in' : 'Save weekly check-in'}
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#4B5563] hover:bg-[#F1F3F5] hover:text-[#111827]"
          >
            <SkipForward className="h-4 w-4" />
            Skip
          </button>
          {existingEntry && (
            <button
              type="button"
              onClick={() => onDelete(weekStartDate)}
              aria-label="Delete weekly entry"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#DDB5B0] bg-[#F7EAE8] px-3.5 py-2.5 text-sm font-semibold text-[#93372E] hover:bg-[#EEDAD7]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
