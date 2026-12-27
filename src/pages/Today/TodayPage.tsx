import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { AlertBanner } from '../../components/Alert/AlertBanner';
import { DailyCheckInCard } from '../../components/Lifestyle/DailyCheckInCard';
import { DailyOverviewCard } from '../../components/Overview/DailyOverviewCard';
import {
  WeeklyConsistencyStrip,
  type WeeklyConsistencyDay,
} from '../../components/ProgressIndicator/ProgressBar';
import { RoutineCard } from '../../components/RoutineCard/RoutineCard';
import { QuickTrackWidgets } from '../../components/Widgets/QuickTrackWidgets';
import { MEDICAL_DISCLAIMER, WEEKDAY_LABELS } from '../../data/routineSchedule';
import { computeDailyOverview } from '../../services/insightsService';
import { routineService } from '../../services/routineService';
import {
  buildRecordId,
  computeDayHistoryStatus,
  createEmptyRecord,
} from '../../services/trackingService';
import type { DailyLifestyleEntry } from '../../types/lifestyle';
import type { RoutineSessionType, Weekday } from '../../types/routine';
import type { AppSettings, RoutineRecord } from '../../types/tracking';
import {
  addLocalDays,
  formatLocalDateKey,
  formatMinutesReadable,
  formatReadableDate,
  getContextualGreeting,
  getCurrentWeekLocalDateKeys,
  getLocalWeekday,
  getMinutesSinceMidnight,
  parseLocalDateKey,
} from '../../utils/dateUtils';

interface TodayPageProps {
  now: Date;
  todayKey: string;
  settings: AppSettings;
  records: Record<string, RoutineRecord>;
  dailyEntries: Record<string, DailyLifestyleEntry>;
  earliestTrackedDateKey: string | null;
  onToggleStep: (
    dateKey: string,
    weekday: Weekday,
    session: RoutineSessionType,
    stepId: string
  ) => void;
  onSkipRoutine: (
    dateKey: string,
    weekday: Weekday,
    session: RoutineSessionType
  ) => void;
  onUndoSkip: (
    dateKey: string,
    weekday: Weekday,
    session: RoutineSessionType
  ) => void;
  onSaveDaily: (
    dateKey: string,
    patch: Omit<DailyLifestyleEntry, 'dateKey' | 'createdAt' | 'updatedAt'>
  ) => void;
  onDeleteDaily: (dateKey: string) => void;
}

export function TodayPage({
  now,
  todayKey,
  settings,
  records,
  dailyEntries,
  earliestTrackedDateKey,
  onToggleStep,
  onSkipRoutine,
  onUndoSkip,
  onSaveDaily,
  onDeleteDaily,
}: TodayPageProps) {
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const selectedDate = parseLocalDateKey(selectedDateKey);
  const selectedWeekday = getLocalWeekday(selectedDate);
  const isToday = selectedDateKey === todayKey;
  const isPastDate = selectedDateKey < todayKey;
  const isFutureDate = selectedDateKey > todayKey;

  const greeting = getContextualGreeting(now);
  const weekdayLabel = WEEKDAY_LABELS[selectedWeekday];
  const readableDate = formatReadableDate(selectedDate);

  const nowIso = now.toISOString();
  const morningRecord =
    records[buildRecordId(selectedDateKey, 'morning')] ??
    createEmptyRecord(
      selectedDateKey,
      selectedWeekday,
      'morning',
      nowIso,
      settings.scheduleConfig
    );
  const nightRecord =
    records[buildRecordId(selectedDateKey, 'night')] ??
    createEmptyRecord(
      selectedDateKey,
      selectedWeekday,
      'night',
      nowIso,
      settings.scheduleConfig
    );

  const selectedLifestyleEntry = dailyEntries[selectedDateKey];

  const completedRoutinesForDay =
    (morningRecord.status === 'completed' ? 1 : 0) +
    (nightRecord.status === 'completed' ? 1 : 0);

  const dailyOverview = computeDailyOverview(
    selectedWeekday,
    settings.scheduleConfig,
    morningRecord,
    nightRecord,
    selectedLifestyleEntry
  );

  const weekKeys = getCurrentWeekLocalDateKeys(selectedDate);
  const weeklyDays: WeeklyConsistencyDay[] = weekKeys.map((dateKey) => {
    const d = parseLocalDateKey(dateKey);
    const shortLabel = d
      .toLocaleDateString('en-US', { weekday: 'narrow' })
      .toUpperCase();
    return {
      dateKey,
      shortLabel,
      status: computeDayHistoryStatus(
        dateKey,
        records,
        todayKey,
        earliestTrackedDateKey
      ),
      isToday: dateKey === selectedDateKey,
    };
  });

  const isBeforeConfiguredStart =
    Boolean(settings.scheduleConfig.startDateKey) &&
    selectedDateKey < settings.scheduleConfig.startDateKey;

  const currentMinutes = getMinutesSinceMidnight(now);
  const morningTimeLabel = `${formatMinutesReadable(
    settings.timeWindows.morningStartMinutes
  )} – ${formatMinutesReadable(settings.timeWindows.morningEndMinutes)}`;
  const nightTimeLabel = `${formatMinutesReadable(
    settings.timeWindows.nightStartMinutes
  )} – ${formatMinutesReadable(settings.timeWindows.nightEndMinutes)}${
    settings.timeWindows.nightEndMinutes <
    settings.timeWindows.nightStartMinutes
      ? ' (next day)'
      : ''
  }`;

  // Past dates and past/current time windows are editable; future dates/times are viewable-only.
  const isMorningFuture =
    isFutureDate ||
    (isToday && currentMinutes < settings.timeWindows.morningStartMinutes);
  const isNightFuture =
    isFutureDate ||
    (isToday && currentMinutes < settings.timeWindows.nightStartMinutes);

  const morningSteps = routineService.getSteps(
    selectedWeekday,
    'morning',
    settings.scheduleConfig
  );
  const morningLabel = routineService.getLabel(
    selectedWeekday,
    'morning',
    settings.scheduleConfig
  );
  const nightSteps = routineService.getSteps(
    selectedWeekday,
    'night',
    settings.scheduleConfig
  );
  const nightLabel = routineService.getLabel(
    selectedWeekday,
    'night',
    settings.scheduleConfig
  );

  const handlePrevDay = () => {
    setSelectedDateKey(formatLocalDateKey(addLocalDays(selectedDate, -1)));
  };

  const handleNextDay = () => {
    setSelectedDateKey(formatLocalDateKey(addLocalDays(selectedDate, 1)));
  };

  const handleJumpToday = () => {
    setSelectedDateKey(todayKey);
  };

  return (
    <div className="space-y-5">
      {/* Top contextual header + date switcher */}
      <header className="space-y-4 pt-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#111827]">
              {isToday ? greeting : isPastDate ? 'Past routine.' : 'Upcoming.'}
            </h1>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              {isToday
                ? 'Follow your morning, night, and daily check-in.'
                : isPastDate
                  ? 'Review or edit this day’s routines and check-in.'
                  : 'Preview scheduled routines for this upcoming date.'}
            </p>
          </div>
          {!isToday && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="mt-1 inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#263D5A] bg-[#263D5A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3149]"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Today
            </button>
          )}
        </div>

        {/* Date change control */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#D1D5DB] bg-white px-2.5 py-2 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          <button
            type="button"
            onClick={handlePrevDay}
            aria-label="Previous day"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-[15px] font-semibold text-[#111827]">
                {readableDate}
              </span>
              <span className="text-sm font-medium text-[#4B5563]">
                · {weekdayLabel}
              </span>
            </div>
            <p className="text-[11px] font-normal text-[#6B7280]">
              {isToday
                ? 'Today'
                : isPastDate
                  ? 'Past · Editable'
                  : 'Future · Viewable'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextDay}
            aria-label="Next day"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Day progress & 7-day consistency summary */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#D1D5DB] bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
              {isToday ? 'Today' : isPastDate ? 'Recorded' : 'Scheduled'}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#111827]">
              {completedRoutinesForDay} of 2 routines done
            </p>
          </div>
          <WeeklyConsistencyStrip days={weeklyDays} />
        </div>

        <DailyOverviewCard
          overview={dailyOverview}
          trackingPreferences={settings.trackingPreferences}
        />

        <QuickTrackWidgets
          dateKey={selectedDateKey}
          existingEntry={selectedLifestyleEntry}
          trackingPreferences={settings.trackingPreferences}
          waterGoalMl={settings.waterGoalMl}
          readOnly={isFutureDate}
          onSaveDaily={onSaveDaily}
        />

        {isBeforeConfiguredStart && (
          <AlertBanner variant="info" title="Upcoming start">
            Your routine is scheduled to start on{' '}
            <span className="font-semibold">
              {formatReadableDate(
                parseLocalDateKey(settings.scheduleConfig.startDateKey)
              )}
            </span>
            . You can still follow along if you&apos;d like.
          </AlertBanner>
        )}
      </header>

      {/* Morning routine */}
      <RoutineCard
        session="morning"
        label={morningLabel}
        steps={morningSteps}
        record={morningRecord}
        timeWindowLabel={morningTimeLabel}
        readOnly={isMorningFuture}
        statusBadgeOverride={isMorningFuture ? 'Upcoming' : undefined}
        customProducts={settings.scheduleConfig.customProducts}
        subtitle={
          isMorningFuture
            ? isToday
              ? `Starts at ${formatMinutesReadable(
                  settings.timeWindows.morningStartMinutes
                )}. Preview steps below.`
              : 'Future routine — viewable only.'
            : undefined
        }
        onToggleStep={(stepId) =>
          onToggleStep(selectedDateKey, selectedWeekday, 'morning', stepId)
        }
        onSkipRoutine={() =>
          onSkipRoutine(selectedDateKey, selectedWeekday, 'morning')
        }
        onUndoSkip={() =>
          onUndoSkip(selectedDateKey, selectedWeekday, 'morning')
        }
      />

      {/* Night routine */}
      <RoutineCard
        session="night"
        label={nightLabel}
        steps={nightSteps}
        record={nightRecord}
        timeWindowLabel={nightTimeLabel}
        readOnly={isNightFuture}
        statusBadgeOverride={isNightFuture ? 'Upcoming' : undefined}
        customProducts={settings.scheduleConfig.customProducts}
        subtitle={
          isNightFuture
            ? isToday
              ? `Starts at ${formatMinutesReadable(
                  settings.timeWindows.nightStartMinutes
                )}. Preview steps below.`
              : 'Future routine — viewable only.'
            : undefined
        }
        onToggleStep={(stepId) =>
          onToggleStep(selectedDateKey, selectedWeekday, 'night', stepId)
        }
        onSkipRoutine={() =>
          onSkipRoutine(selectedDateKey, selectedWeekday, 'night')
        }
        onUndoSkip={() =>
          onUndoSkip(selectedDateKey, selectedWeekday, 'night')
        }
      />

      {/* Daily Lifestyle Check-in right after Night routine */}
      {Object.values(settings.trackingPreferences ?? { default: true }).some(
        Boolean
      ) &&
        (isFutureDate ? (
          <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
              Daily Check-in
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#263D5A]">
              {readableDate}
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Lifestyle check-in will be available on or after {readableDate}.
            </p>
          </section>
        ) : (
          <DailyCheckInCard
            key={selectedDateKey}
            dateKey={selectedDateKey}
            isToday={isToday}
            existingEntry={selectedLifestyleEntry}
            trackingPreferences={settings.trackingPreferences}
            onSave={onSaveDaily}
            onDelete={onDeleteDaily}
          />
        ))}

      {/* Subtle medical disclaimer */}
      <p className="px-1 text-center text-xs leading-relaxed text-[#4B5563]">
        {MEDICAL_DISCLAIMER}
      </p>
    </div>
  );
}
