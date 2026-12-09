import { useState } from 'react';
import { CheckCircle2, SkipForward, Trash2 } from 'lucide-react';
import {
  validateCigarettesInput,
  validateSleepHoursInput,
} from '../../services/lifestyleService';
import type {
  DailyLifestyleEntry,
  MasturbationChoice,
  WellbeingRating,
} from '../../types/lifestyle';
import {
  formatReadableDate,
  formatTimestampTime,
  parseLocalDateKey,
} from '../../utils/dateUtils';

interface DailyCheckInCardProps {
  dateKey: string;
  isToday: boolean;
  existingEntry?: DailyLifestyleEntry;
  onSave: (
    dateKey: string,
    patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
  ) => void;
  onDelete: (dateKey: string) => void;
}

const MASTURBATION_OPTIONS: { value: MasturbationChoice; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'prefer_not_to_answer', label: 'Prefer not to answer' },
];

const WELLBEING_OPTIONS: { value: WellbeingRating; label: string }[] = [
  { value: 'very_bad', label: 'Very bad' },
  { value: 'bad', label: 'Bad' },
  { value: 'okay', label: 'Okay' },
  { value: 'good', label: 'Good' },
  { value: 'very_good', label: 'Very good' },
];

export function DailyCheckInCard({
  dateKey,
  isToday,
  existingEntry,
  onSave,
  onDelete,
}: DailyCheckInCardProps) {
  const [cigarettesStr, setCigarettesStr] = useState<string>(() =>
    existingEntry
      ? existingEntry.cigarettesCount !== null
        ? String(existingEntry.cigarettesCount)
        : ''
      : '0'
  );
  const [masturbation, setMasturbation] = useState<MasturbationChoice | null>(
    () => existingEntry?.masturbation ?? null
  );
  const [sleepStr, setSleepStr] = useState<string>(() =>
    existingEntry && existingEntry.sleepHours !== null
      ? String(existingEntry.sleepHours)
      : ''
  );
  const [wellbeing, setWellbeing] = useState<WellbeingRating | null>(
    () => existingEntry?.wellbeingRating ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cigCheck = validateCigarettesInput(cigarettesStr);
    if (!cigCheck.valid) {
      setError(cigCheck.error ?? 'Invalid cigarette count.');
      return;
    }
    const sleepCheck = validateSleepHoursInput(sleepStr);
    if (!sleepCheck.valid) {
      setError(sleepCheck.error ?? 'Invalid sleep hours.');
      return;
    }

    setError(null);
    onSave(dateKey, {
      cigarettesCount: cigCheck.value,
      masturbation,
      sleepHours: sleepCheck.value,
      wellbeingRating: wellbeing,
      skipped: false,
    });
    setSavedNotice('Saved.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleSkip = () => {
    setError(null);
    onSave(dateKey, {
      cigarettesCount: null,
      masturbation: null,
      sleepHours: null,
      wellbeingRating: null,
      skipped: true,
    });
    setCigarettesStr('');
    setMasturbation(null);
    setSleepStr('');
    setWellbeing(null);
    setSavedNotice('Skipped.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const readableDate = formatReadableDate(parseLocalDateKey(dateKey));

  return (
    <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Daily Check-in
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-zinc-900">
            {isToday ? 'Today' : readableDate}
          </h2>
          {isToday && (
            <p className="text-xs text-zinc-500">{readableDate}</p>
          )}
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

      {existingEntry && !existingEntry.skipped && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            Last updated at {formatTimestampTime(existingEntry.updatedAt)}. You
            can edit any field below.
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        {/* A. Smoking */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`cig-${dateKey}`}
              className="text-xs font-medium text-zinc-800"
            >
              How many cigarettes did you smoke today?
            </label>
            {cigarettesStr !== '' && (
              <button
                type="button"
                onClick={() => setCigarettesStr('')}
                className="text-[11px] text-zinc-400 hover:text-zinc-700"
              >
                Clear
              </button>
            )}
          </div>
          <input
            id={`cig-${dateKey}`}
            type="number"
            inputMode="numeric"
            min={0}
            max={200}
            step={1}
            placeholder="Leave blank to skip"
            value={cigarettesStr}
            onChange={(e) => setCigarettesStr(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
          />
        </div>

        {/* B. Masturbation */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-800">
            Did you masturbate today?
          </p>
          <div className="flex flex-wrap gap-2">
            {MASTURBATION_OPTIONS.map((opt) => {
              const selected = masturbation === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setMasturbation(selected ? null : opt.value)
                  }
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

        {/* C. Sleep */}
        <div className="space-y-1.5">
          <label
            htmlFor={`sleep-${dateKey}`}
            className="block text-xs font-medium text-zinc-800"
          >
            How many hours did you sleep?
          </label>
          <input
            id={`sleep-${dateKey}`}
            type="number"
            inputMode="decimal"
            min={0}
            max={24}
            step="0.5"
            placeholder="e.g. 6.5 (optional)"
            value={sleepStr}
            onChange={(e) => setSleepStr(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
          />
        </div>

        {/* D. General wellbeing */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-800">How was your day?</p>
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
            {existingEntry ? 'Update check-in' : 'Save check-in'}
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
              onClick={() => onDelete(dateKey)}
              aria-label="Delete daily entry"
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
