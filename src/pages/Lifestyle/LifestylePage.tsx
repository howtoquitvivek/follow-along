import { useState } from 'react';
import { DailyCheckInCard } from '../../components/Lifestyle/DailyCheckInCard';
import { LifestyleCalendar } from '../../components/Lifestyle/LifestyleCalendar';
import { LifestyleDashboard } from '../../components/Lifestyle/LifestyleDashboard';
import { WeeklyCheckInCard } from '../../components/Lifestyle/WeeklyCheckInCard';
import type {
  DailyLifestyleEntry,
  LifestyleDashboardStats,
  WeeklyLifestyleEntry,
} from '../../types/lifestyle';
import { getWeekStartDateKey, parseLocalDateKey } from '../../utils/dateUtils';

interface LifestylePageProps {
  now: Date;
  todayKey: string;
  dailyEntries: Record<string, DailyLifestyleEntry>;
  weeklyEntries: Record<string, WeeklyLifestyleEntry>;
  dashboard: LifestyleDashboardStats;
  onSaveDaily: (
    dateKey: string,
    patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
  ) => void;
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

type LifestyleView = 'checkin' | 'overview';

export function LifestylePage({
  now,
  todayKey,
  dailyEntries,
  weeklyEntries,
  dashboard,
  onSaveDaily,
  onDeleteDaily,
  onSaveWeekly,
  onDeleteWeekly,
}: LifestylePageProps) {
  const [view, setView] = useState<LifestyleView>('checkin');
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
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Lifestyle
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Private, optional daily and weekly check-ins.
          </p>
        </div>
      </header>

      {/* Segmented switch: Check-in vs Overview */}
      <div
        role="tablist"
        aria-label="Lifestyle sections"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-100/80 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'checkin'}
          onClick={() => setView('checkin')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            view === 'checkin'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          Check-in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'overview'}
          onClick={() => setView('overview')}
          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
            view === 'overview'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          Overview &amp; History
        </button>
      </div>

      {view === 'checkin' ? (
        <div className="space-y-5">
          <DailyCheckInCard
            key={selectedDateKey}
            dateKey={selectedDateKey}
            isToday={selectedDateKey === todayKey}
            existingEntry={dailyEntries[selectedDateKey]}
            onSave={onSaveDaily}
            onDelete={onDeleteDaily}
          />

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
          <LifestyleDashboard stats={dashboard} />

          <LifestyleCalendar
            year={viewYear}
            month={viewMonth}
            selectedDateKey={selectedDateKey}
            todayKey={todayKey}
            entries={dailyEntries}
            onSelectDate={(dateKey) => {
              setSelectedDateKey(dateKey);
              setView('checkin');
            }}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />
        </div>
      )}

      <p className="px-1 text-center text-[11px] leading-relaxed text-zinc-400">
        All lifestyle entries are stored locally on this device only.
      </p>
    </div>
  );
}
