import { useState } from 'react';
import { SkipForward, Trash2 } from 'lucide-react';
import type {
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
  const [wellbeing, setWellbeing] = useState<WellbeingRating | null>(
    () => existingEntry?.wellbeingRating ?? null
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(weekStartDate, {
      alcoholConsumed: existingEntry?.alcoholConsumed ?? null,
      drinkingDays: existingEntry?.drinkingDays ?? null,
      exerciseDays: existingEntry?.exerciseDays ?? null,
      sleepConsistency: null,
      wellbeingRating: wellbeing,
      skipped: false,
    });
    setSavedNotice('Weekly check-in saved.');
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleSkip = () => {
    onSave(weekStartDate, {
      alcoholConsumed: null,
      drinkingDays: null,
      exerciseDays: null,
      sleepConsistency: null,
      wellbeingRating: null,
      skipped: true,
    });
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
          <p className="text-sm text-[#4B5563]">
            Alcohol, exercise, and sleep consistency are derived automatically
            from your daily check-ins.
          </p>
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
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#111827]">
            How would you rate your overall wellbeing this week?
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
