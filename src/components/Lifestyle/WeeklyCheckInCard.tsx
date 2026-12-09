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
    <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Weekly Check-in
          </p>
          <h2 className="mt-0.5 text-base font-semibold text-zinc-900">
            Week of {formatReadableDate(parseLocalDateKey(weekStartDate))}
          </h2>
          <p className="text-xs text-zinc-500">All questions are optional.</p>
        </div>

        {existingEntry && (
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
              existingEntry.skipped
                ? 'bg-zinc-100 text-zinc-600'
                : 'border border-emerald-200/80 bg-emerald-50 text-emerald-800'
            }`}
          >
            {existingEntry.skipped ? 'Skipped' : 'Logged'}
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        {/* Alcohol */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-800">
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
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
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
            <span className="text-xs font-medium text-zinc-800">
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
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-800">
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
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>
        </div>

        {/* Sleep consistency */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-800">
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
                  className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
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
          <p className="text-xs font-medium text-zinc-800">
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
                  className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
          >
            {error}
          </p>
        )}

        {savedNotice && (
          <p className="text-xs font-medium text-emerald-700">{savedNotice}</p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
          >
            {existingEntry ? 'Update weekly check-in' : 'Save weekly check-in'}
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip
          </button>
          {existingEntry && (
            <button
              type="button"
              onClick={() => onDelete(weekStartDate)}
              aria-label="Delete weekly entry"
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
