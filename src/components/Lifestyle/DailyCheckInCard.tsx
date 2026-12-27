import { useState } from 'react';
import { SkipForward, Trash2 } from 'lucide-react';
import { DEFAULT_TRACKING_PREFERENCES } from '../../data/routineSchedule';
import {
  validateCigarettesInput,
  validateSleepHoursInput,
  validateWaterMlInput,
} from '../../services/lifestyleService';
import type {
  AlcoholChoice,
  DailyLifestyleEntry,
  MasturbationChoice,
  WellbeingRating,
} from '../../types/lifestyle';
import type { LifestyleTrackingPreferences } from '../../types/tracking';
import {
  formatReadableDate,
  formatTimestampTime,
  parseLocalDateKey,
} from '../../utils/dateUtils';
import { AlertBanner } from '../Alert/AlertBanner';

interface DailyCheckInCardProps {
  dateKey: string;
  isToday: boolean;
  existingEntry?: DailyLifestyleEntry;
  trackingPreferences?: LifestyleTrackingPreferences;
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

const ALCOHOL_OPTIONS: { value: AlcoholChoice; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'prefer_not_to_answer', label: 'Prefer not to answer' },
];

const EXERCISE_OPTIONS: { value: boolean; label: string }[] = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No' },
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
  trackingPreferences = DEFAULT_TRACKING_PREFERENCES,
  onSave,
  onDelete,
}: DailyCheckInCardProps) {
  const prefs = trackingPreferences;
  const [cigarettesDraft, setCigarettesDraft] = useState<string | null>(null);
  const cigarettesStr =
    cigarettesDraft ??
    (existingEntry
      ? existingEntry.cigarettesCount !== null
        ? String(existingEntry.cigarettesCount)
        : ''
      : '0');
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
  const [alcohol, setAlcohol] = useState<AlcoholChoice | null>(
    () => existingEntry?.alcoholConsumed ?? null
  );
  const [exercised, setExercised] = useState<boolean | null>(
    () => existingEntry?.exercised ?? null
  );
  const [waterDraft, setWaterDraft] = useState<string | null>(null);
  const waterStr =
    waterDraft ??
    (existingEntry &&
    existingEntry.waterMl !== null &&
    existingEntry.waterMl !== undefined
      ? String(existingEntry.waterMl)
      : '');
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cigCheck = prefs.smoking
      ? validateCigarettesInput(cigarettesStr)
      : { valid: true, value: null };
    if (!cigCheck.valid) {
      setError(cigCheck.error ?? 'Invalid cigarette count.');
      return;
    }
    const sleepCheck = prefs.sleep
      ? validateSleepHoursInput(sleepStr)
      : { valid: true, value: null };
    if (!sleepCheck.valid) {
      setError(sleepCheck.error ?? 'Invalid sleep hours.');
      return;
    }
    const waterCheck = prefs.water
      ? validateWaterMlInput(waterStr)
      : { valid: true, value: null };
    if (!waterCheck.valid) {
      setError(waterCheck.error ?? 'Invalid water amount.');
      return;
    }

    setError(null);
    onSave(dateKey, {
      cigarettesCount: prefs.smoking ? cigCheck.value : null,
      masturbation: prefs.masturbation ? masturbation : null,
      sleepHours: prefs.sleep ? sleepCheck.value : null,
      wellbeingRating: prefs.wellbeing ? wellbeing : null,
      alcoholConsumed: prefs.alcohol ? alcohol : null,
      exercised: prefs.exercise ? exercised : null,
      waterMl: prefs.water ? waterCheck.value : null,
      skipped: false,
    });
    setCigarettesDraft(null);
    setWaterDraft(null);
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
      alcoholConsumed: null,
      exercised: null,
      waterMl: null,
      skipped: true,
    });
    setCigarettesDraft('');
    setMasturbation(null);
    setSleepStr('');
    setWellbeing(null);
    setAlcohol(null);
    setExercised(null);
    setWaterDraft('');
    setSavedNotice('Skipped.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const readableDate = formatReadableDate(parseLocalDateKey(dateKey));

  return (
    <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            Daily Check-in
          </p>
          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#111827]">
            {isToday ? 'Today' : readableDate}
          </h2>
          {isToday && (
            <p className="text-sm text-[#4B5563]">{readableDate}</p>
          )}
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

      {existingEntry && !existingEntry.skipped && (
        <AlertBanner variant="success" className="mt-3">
          Last updated at {formatTimestampTime(existingEntry.updatedAt)}. You
          can edit any field below.
        </AlertBanner>
      )}

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        {/* A. Water */}
        {prefs.water && (
        <div className="space-y-1.5">
          <label
            htmlFor={`water-${dateKey}`}
            className="block text-sm font-medium text-[#111827]"
          >
            Water intake (ml)
          </label>
          <input
            id={`water-${dateKey}`}
            type="number"
            inputMode="numeric"
            min={0}
            max={10000}
            step={50}
            placeholder="e.g. 2000 (or use quick widget above)"
            value={waterStr}
            onChange={(e) => setWaterDraft(e.target.value)}
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
          />
        </div>
        )}

        {/* B. Smoking */}
        {prefs.smoking && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`cig-${dateKey}`}
              className="text-sm font-medium text-[#111827]"
            >
              How many cigarettes did you smoke today?
            </label>
            {cigarettesStr !== '' && (
              <button
                type="button"
                onClick={() => setCigarettesDraft('')}
                className="text-xs font-semibold text-[#263D5A] hover:underline"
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
            onChange={(e) => setCigarettesDraft(e.target.value)}
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
          />
        </div>
        )}

        {/* B. Masturbation */}
        {prefs.masturbation && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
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
        )}

        {/* C. Sleep */}
        {prefs.sleep && (
        <div className="space-y-1.5">
          <label
            htmlFor={`sleep-${dateKey}`}
            className="block text-sm font-medium text-[#111827]"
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
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
          />
        </div>
        )}

        {/* D. Alcohol */}
        {prefs.alcohol && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            Did you consume alcohol today?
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
        )}

        {/* E. Exercise */}
        {prefs.exercise && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            Did you exercise today?
          </p>
          <div className="flex flex-wrap gap-2">
            {EXERCISE_OPTIONS.map((opt) => {
              const selected = exercised === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setExercised(selected ? null : opt.value)}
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
        )}

        {/* F. General wellbeing */}
        {prefs.wellbeing && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">How was your day?</p>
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
        )}

        {error && <AlertBanner variant="danger">{error}</AlertBanner>}

        {savedNotice && <AlertBanner variant="success">{savedNotice}</AlertBanner>}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="min-h-[44px] flex-1 rounded-xl bg-[#263D5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3149]"
          >
            {existingEntry ? 'Update check-in' : 'Save check-in'}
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
              onClick={() => onDelete(dateKey)}
              aria-label="Delete daily entry"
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
