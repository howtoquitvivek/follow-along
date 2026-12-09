import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { NextUpCard } from '../../components/RoutineCard/NextUpCard';
import { RoutineCard } from '../../components/RoutineCard/RoutineCard';
import {
  WeeklyConsistencyStrip,
  type WeeklyConsistencyDay,
} from '../../components/ProgressIndicator/ProgressBar';
import { MEDICAL_DISCLAIMER, WEEKDAY_LABELS } from '../../data/routineSchedule';
import { routineService } from '../../services/routineService';
import { computeDayHistoryStatus } from '../../services/trackingService';
import type { RoutineSessionType, Weekday } from '../../types/routine';
import type { AppSettings, RoutineRecord } from '../../types/tracking';
import {
  formatReadableDate,
  formatShortTime,
  formatTimestampTime,
  getContextualGreeting,
  getCurrentWeekLocalDateKeys,
  parseLocalDateKey,
} from '../../utils/dateUtils';

interface TodayPageProps {
  now: Date;
  todayKey: string;
  todayWeekday: Weekday;
  settings: AppSettings;
  records: Record<string, RoutineRecord>;
  todayMorningRecord: RoutineRecord;
  todayNightRecord: RoutineRecord;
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
}

export function TodayPage({
  now,
  todayKey,
  todayWeekday,
  settings,
  records,
  todayMorningRecord,
  todayNightRecord,
  earliestTrackedDateKey,
  onToggleStep,
  onSkipRoutine,
  onUndoSkip,
}: TodayPageProps) {
  const [showLateMorning, setShowLateMorning] = useState(false);

  const context = routineService.getActiveContext(
    now,
    settings.timeWindows,
    todayMorningRecord,
    todayNightRecord,
    settings.scheduleConfig
  );

  const greeting = getContextualGreeting(now);
  const weekdayLabel = WEEKDAY_LABELS[todayWeekday];
  const readableDate = formatReadableDate(now);
  const currentTime = formatShortTime(now);

  const completedRoutinesToday =
    (todayMorningRecord.status === 'completed' ? 1 : 0) +
    (todayNightRecord.status === 'completed' ? 1 : 0);

  // Build current week consistency strip in Monday–Sunday (M T W T F S S) order
  const weekKeys = getCurrentWeekLocalDateKeys(now);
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
      isToday: dateKey === todayKey,
    };
  });

  const isBeforeConfiguredStart =
    Boolean(settings.scheduleConfig.startDateKey) &&
    todayKey < settings.scheduleConfig.startDateKey;

  const primaryRecord =
    context.primarySession === 'morning'
      ? todayMorningRecord
      : context.primarySession === 'night'
        ? todayNightRecord
        : null;

  const showMorningLatePromptInNight =
    context.period === 'night' &&
    todayMorningRecord.status !== 'completed' &&
    todayMorningRecord.status !== 'skipped';

  return (
    <div className="space-y-5">
      {/* Top contextual header */}
      <header className="space-y-3 pt-1">
        <div className="flex items-center justify-between text-xs font-medium tracking-wider text-zinc-400">
          <span className="uppercase">{weekdayLabel}</span>
          <span className="tabular-nums">{currentTime}</span>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            {greeting}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">{readableDate}</p>
        </div>

        {/* Today's progress & 7-day consistency summary */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Today
            </p>
            <p className="mt-0.5 text-sm font-medium text-zinc-800">
              {completedRoutinesToday} of 2 routines done
            </p>
          </div>
          <WeeklyConsistencyStrip days={weeklyDays} />
        </div>

        {isBeforeConfiguredStart && (
          <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-2.5 text-xs text-zinc-600">
            Your routine is scheduled to start on{' '}
            <span className="font-medium text-zinc-900">
              {formatReadableDate(
                parseLocalDateKey(settings.scheduleConfig.startDateKey)
              )}
            </span>
            . You can still follow along today if you&apos;d like.
          </div>
        )}
      </header>

      {/* Primary routine or midday completed summary */}
      {context.primarySession && primaryRecord ? (
        <RoutineCard
          session={context.primarySession}
          label={context.primaryLabel}
          steps={context.primarySteps}
          record={primaryRecord}
          subtitle={
            context.period === 'midday' && context.primarySession === 'morning'
              ? 'Still pending from this morning — complete or mark as skipped.'
              : undefined
          }
          onToggleStep={(stepId) =>
            onToggleStep(
              context.primaryDateKey,
              context.primaryWeekday,
              context.primarySession!,
              stepId
            )
          }
          onSkipRoutine={() =>
            onSkipRoutine(
              context.primaryDateKey,
              context.primaryWeekday,
              context.primarySession!
            )
          }
          onUndoSkip={() =>
            onUndoSkip(
              context.primaryDateKey,
              context.primaryWeekday,
              context.primarySession!
            )
          }
        />
      ) : (
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                {context.period === 'midday'
                  ? todayMorningRecord.status === 'completed'
                    ? 'Morning routine completed.'
                    : 'Morning routine skipped.'
                  : 'Resting hours'}
              </h2>
              <p className="mt-0.5 text-sm text-zinc-500">
                {context.period === 'midday'
                  ? todayMorningRecord.completedAt
                    ? `Completed at ${formatTimestampTime(todayMorningRecord.completedAt)}. Your evening routine is up next.`
                    : 'Your evening routine is scheduled for tonight.'
                  : 'Your next routine starts in the morning.'}
              </p>
            </div>
          </div>

          {context.period === 'midday' && (
            <div className="mt-3 border-t border-zinc-100 pt-3">
              <button
                type="button"
                onClick={() => setShowLateMorning((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-800"
              >
                {showLateMorning ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Hide morning routine
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Review or edit morning routine
                  </>
                )}
              </button>
              {showLateMorning && (
                <div className="mt-3">
                  <RoutineCard
                    session="morning"
                    label={routineService.getLabel(
                      todayWeekday,
                      'morning',
                      settings.scheduleConfig
                    )}
                    steps={routineService.getSteps(
                      todayWeekday,
                      'morning',
                      settings.scheduleConfig
                    )}
                    record={todayMorningRecord}
                    onToggleStep={(stepId) =>
                      onToggleStep(todayKey, todayWeekday, 'morning', stepId)
                    }
                    onSkipRoutine={() =>
                      onSkipRoutine(todayKey, todayWeekday, 'morning')
                    }
                    onUndoSkip={() =>
                      onUndoSkip(todayKey, todayWeekday, 'morning')
                    }
                  />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Optional late morning logging during night window if morning wasn't recorded */}
      {showMorningLatePromptInNight && (
        <section className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-zinc-800">
                Morning routine not recorded
              </p>
              <p className="text-xs text-zinc-500">
                Log what you completed earlier or mark it as skipped.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLateMorning((v) => !v)}
              className="shrink-0 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {showLateMorning ? 'Hide' : 'Record'}
            </button>
          </div>
          {showLateMorning && (
            <div className="mt-3">
              <RoutineCard
                session="morning"
                label={routineService.getLabel(
                  todayWeekday,
                  'morning',
                  settings.scheduleConfig
                )}
                steps={routineService.getSteps(
                  todayWeekday,
                  'morning',
                  settings.scheduleConfig
                )}
                record={todayMorningRecord}
                onToggleStep={(stepId) =>
                  onToggleStep(todayKey, todayWeekday, 'morning', stepId)
                }
                onSkipRoutine={() =>
                  onSkipRoutine(todayKey, todayWeekday, 'morning')
                }
                onUndoSkip={() =>
                  onUndoSkip(todayKey, todayWeekday, 'morning')
                }
              />
            </div>
          )}
        </section>
      )}

      {/* Next Up preview */}
      <NextUpCard
        session={context.nextUp.session}
        weekday={context.nextUp.weekday}
        isTomorrow={context.nextUp.isTomorrow}
        label={context.nextUp.label}
        steps={context.nextUp.steps}
      />

      {/* Subtle medical disclaimer */}
      <p className="px-1 text-center text-[11px] leading-relaxed text-zinc-400">
        {MEDICAL_DISCLAIMER}
      </p>
    </div>
  );
}
