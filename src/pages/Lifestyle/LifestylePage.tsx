import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { LifestyleCalendar } from '../../components/Lifestyle/LifestyleCalendar';
import { LifestyleDashboard } from '../../components/Lifestyle/LifestyleDashboard';
import { WeeklyCheckInCard } from '../../components/Lifestyle/WeeklyCheckInCard';
import type {
  AlcoholChoice,
  DailyLifestyleEntry,
  LifestyleDashboardStats,
  MasturbationChoice,
  WeeklyLifestyleEntry,
  WellbeingRating,
} from '../../types/lifestyle';
import {
  formatReadableDate,
  formatTimestampTime,
  getWeekStartDateKey,
  parseLocalDateKey,
} from '../../utils/dateUtils';

interface LifestylePageProps {
  now: Date;
  todayKey: string;
  dailyEntries: Record<string, DailyLifestyleEntry>;
  weeklyEntries: Record<string, WeeklyLifestyleEntry>;
  dashboard: LifestyleDashboardStats;
  onDeleteDaily: (dateKey: string) => void;
  onSaveWeekly: (
    weekStartDate: string,
    patch: Omit<
      WeeklyLifestyleEntry,
      'weekStartDate' | 'createdAt' | 'updatedAt'
    >
  ) => void;
  onDeleteWeekly: (weekStartDate: string) => void;
}

type LifestyleView = 'summary' | 'history';

const MASTURBATION_LABELS: Record<MasturbationChoice, string> = {
  yes: 'Yes',
  no: 'No',
  prefer_not_to_answer: 'Prefer not to answer',
};

const ALCOHOL_LABELS: Record<AlcoholChoice, string> = {
  yes: 'Yes',
  no: 'No',
  prefer_not_to_answer: 'Prefer not to answer',
};

const WELLBEING_LABELS: Record<WellbeingRating, string> = {
  very_bad: 'Very bad',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  very_good: 'Very good',
};

function DailyEntryDetailCard({
  dateKey,
  entry,
  onDelete,
}: {
  dateKey: string;
  entry?: DailyLifestyleEntry;
  onDelete: (dateKey: string) => void;
}) {
  const readableDate = formatReadableDate(parseLocalDateKey(dateKey));

  return (
    <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)] space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
            Detailed View
          </p>
          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#263D5A]">
            {readableDate}
          </h2>
        </div>

        {entry && (
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              entry.skipped
                ? 'border border-[#D1D5DB] bg-[#F1F3F5] text-[#4B5563]'
                : 'border border-[#B5CBBF] bg-[#EAF1ED] text-[#2E5A44]'
            }`}
          >
            {entry.skipped ? 'Skipped' : 'Logged'}
          </span>
        )}
      </div>

      {!entry ? (
        <p className="text-sm text-[#4B5563]">
          No daily lifestyle entry recorded for this date. You can log or edit
          daily entries from the Today tab.
        </p>
      ) : entry.skipped ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-4 py-3">
          <p className="text-sm text-[#4B5563]">
            Marked as skipped at {formatTimestampTime(entry.updatedAt)}.
          </p>
          <button
            type="button"
            onClick={() => onDelete(dateKey)}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#E2B4B0] bg-white px-2.5 py-1 text-xs font-semibold text-[#93372E] hover:bg-[#F7E8E7]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Cigarettes</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {entry.cigarettesCount !== null
                  ? entry.cigarettesCount
                  : 'Not answered'}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Sleep</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {entry.sleepHours !== null
                  ? `${entry.sleepHours} hrs`
                  : 'Not answered'}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Masturbation</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {entry.masturbation !== null
                  ? MASTURBATION_LABELS[entry.masturbation]
                  : 'Not answered'}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Alcohol</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {entry.alcoholConsumed
                  ? ALCOHOL_LABELS[entry.alcoholConsumed]
                  : 'Not answered'}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Exercise</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {typeof entry.exercised === 'boolean'
                  ? entry.exercised
                    ? 'Yes'
                    : 'No'
                  : 'Not answered'}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3">
              <p className="text-xs font-medium text-[#4B5563]">Wellbeing</p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                {entry.wellbeingRating !== null
                  ? WELLBEING_LABELS[entry.wellbeingRating]
                  : 'Not answered'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-xs text-[#4B5563]">
              Updated at {formatTimestampTime(entry.updatedAt)}. Edit on the
              Today tab.
            </p>
            <button
              type="button"
              onClick={() => onDelete(dateKey)}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#E2B4B0] bg-white px-2.5 py-1 text-xs font-semibold text-[#93372E] hover:bg-[#F7E8E7]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function LifestylePage({
  now,
  todayKey,
  dailyEntries,
  weeklyEntries,
  dashboard,
  onDeleteDaily,
  onSaveWeekly,
  onDeleteWeekly,
}: LifestylePageProps) {
  const [view, setView] = useState<LifestyleView>('summary');
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const selectedWeekStart = getWeekStartDateKey(
    parseLocalDateKey(selectedDateKey)
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#111827]">
            Lifestyle
          </h1>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Summary, stats, history, and weekly check-ins.
          </p>
        </div>
      </header>

      {/* Segmented switch: Summary & Weekly vs History & Details */}
      <div
        role="tablist"
        aria-label="Lifestyle sections"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'summary'}
          onClick={() => setView('summary')}
          className={`min-h-[38px] rounded-xl py-2 text-xs font-semibold transition-colors ${
            view === 'summary'
              ? 'bg-[#263D5A] text-white'
              : 'text-[#4B5563] hover:bg-white hover:text-[#111827]'
          }`}
        >
          Summary &amp; Weekly
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'history'}
          onClick={() => setView('history')}
          className={`min-h-[38px] rounded-xl py-2 text-xs font-semibold transition-colors ${
            view === 'history'
              ? 'bg-[#263D5A] text-white'
              : 'text-[#4B5563] hover:bg-white hover:text-[#111827]'
          }`}
        >
          History &amp; Details
        </button>
      </div>

      {view === 'summary' ? (
        <div className="space-y-5">
          <LifestyleDashboard stats={dashboard} />

          <WeeklyCheckInCard
            key={selectedWeekStart}
            weekStartDate={selectedWeekStart}
            existingEntry={weeklyEntries[selectedWeekStart]}
            onSave={onSaveWeekly}
            onDelete={onDeleteWeekly}
          />
        </div>
      ) : (
        <div className="space-y-5">
          <LifestyleCalendar
            year={viewYear}
            month={viewMonth}
            selectedDateKey={selectedDateKey}
            todayKey={todayKey}
            entries={dailyEntries}
            onSelectDate={setSelectedDateKey}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />

          <DailyEntryDetailCard
            dateKey={selectedDateKey}
            entry={dailyEntries[selectedDateKey]}
            onDelete={onDeleteDaily}
          />
        </div>
      )}

      <p className="px-1 text-center text-xs leading-relaxed text-[#4B5563]">
        All lifestyle entries are stored locally on this device only.
      </p>
    </div>
  );
}
