import { useState } from 'react';
import { ChevronDown, ChevronUp, Download, RotateCcw, Trash2 } from 'lucide-react';
import {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TIME_WINDOWS,
  MEDICAL_DISCLAIMER,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
} from '../../data/routineSchedule';
import {
  APPLICATION_GUIDANCE_DISCLAIMER,
  IMPORTANT_TREATMENT_INSTRUCTIONS,
  TREATMENT_GUIDES,
} from '../../data/treatmentGuides';
import { routineService } from '../../services/routineService';
import type { AppSettings, PersistedDataExport } from '../../types/tracking';
import {
  formatLocalDateKey,
  formatMinutesReadable,
  minutesToTimeInputValue,
  timeInputValueToMinutes,
} from '../../utils/dateUtils';
import { validateTimeWindows } from '../../utils/scheduleUtils';

interface SettingsPageProps {
  todayKey: string;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onExportData: () => PersistedDataExport;
  onResetAllData: () => void;
  onResetLifestyleData: () => void;
}

export function SettingsPage({
  todayKey,
  settings,
  onUpdateSettings,
  onExportData,
  onResetAllData,
  onResetLifestyleData,
}: SettingsPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLifestyleReset, setConfirmLifestyleReset] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [expandedGuide, setExpandedGuide] = useState<
    'aziderm-10' | 'tretin-0025' | null
  >(null);

  const activeProducts = routineService.getActiveProducts();
  const inactiveProducts = routineService.getInactiveProducts();

  const isFrequencyIncreased =
    settings.scheduleConfig.azidermDaysPerWeek > 3 ||
    settings.scheduleConfig.tretinDaysPerWeek > 2;

  const handleTimeChange = (
    field: keyof AppSettings['timeWindows'],
    value: string
  ) => {
    const minutes = timeInputValueToMinutes(value);
    const nextWindows = {
      ...settings.timeWindows,
      [field]: minutes,
    };
    const validationError = validateTimeWindows(nextWindows);
    if (validationError) {
      setTimeError(validationError);
      return;
    }
    setTimeError(null);
    onUpdateSettings({
      ...settings,
      timeWindows: nextWindows,
    });
  };

  const handleResetTimeWindows = () => {
    setTimeError(null);
    onUpdateSettings({
      ...settings,
      timeWindows: { ...DEFAULT_TIME_WINDOWS },
    });
  };

  const handleScheduleChange = (
    patch: Partial<AppSettings['scheduleConfig']>
  ) => {
    onUpdateSettings({
      ...settings,
      scheduleConfig: {
        ...settings.scheduleConfig,
        ...patch,
      },
    });
  };

  const handleResetScheduleConfig = () => {
    onUpdateSettings({
      ...settings,
      scheduleConfig: { ...DEFAULT_SCHEDULE_CONFIG },
    });
  };

  const handleExport = () => {
    const data = onExportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `follow-along-history-${formatLocalDateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportMessage('Routine history exported as JSON.');
    window.setTimeout(() => setExportMessage(null), 3000);
  };

  const handleConfirmReset = () => {
    onResetAllData();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-5">
      <header className="pt-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          Schedule reference, routine windows, and local data.
        </p>
      </header>

      {/* Time Preferences */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Routine Time Windows
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Controls when Morning and Night routines appear on Today.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTimeWindows}
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            <RotateCcw className="h-3 w-3" />
            Defaults
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Morning starts
            </span>
            <input
              type="time"
              value={minutesToTimeInputValue(
                settings.timeWindows.morningStartMinutes
              )}
              onChange={(e) =>
                handleTimeChange('morningStartMinutes', e.target.value)
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Morning ends
            </span>
            <input
              type="time"
              value={minutesToTimeInputValue(
                settings.timeWindows.morningEndMinutes
              )}
              onChange={(e) =>
                handleTimeChange('morningEndMinutes', e.target.value)
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Night starts
            </span>
            <input
              type="time"
              value={minutesToTimeInputValue(
                settings.timeWindows.nightStartMinutes
              )}
              onChange={(e) =>
                handleTimeChange('nightStartMinutes', e.target.value)
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Night ends
            </span>
            <input
              type="time"
              value={minutesToTimeInputValue(
                settings.timeWindows.nightEndMinutes
              )}
              onChange={(e) =>
                handleTimeChange('nightEndMinutes', e.target.value)
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
          </label>
        </div>
        {timeError && (
          <p
            role="alert"
            className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
          >
            {timeError}
          </p>
        )}
        <p className="mt-3 text-[11px] text-zinc-400">
          Current windows: Morning{' '}
          {formatMinutesReadable(settings.timeWindows.morningStartMinutes)} –{' '}
          {formatMinutesReadable(settings.timeWindows.morningEndMinutes)} · Night{' '}
          {formatMinutesReadable(settings.timeWindows.nightStartMinutes)} –{' '}
          {formatMinutesReadable(settings.timeWindows.nightEndMinutes)}.
        </p>
      </section>

      {/* Weekly Schedule & Frequency */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Routine Start &amp; Frequency
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Choose when your routine starts and treatment days per week.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetScheduleConfig}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            <RotateCcw className="h-3 w-3" />
            Initial (3 &amp; 2)
          </button>
        </div>

        {/* Start Date */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-zinc-600">
            Start routine from
          </label>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={settings.scheduleConfig.startDateKey}
              onChange={(e) =>
                handleScheduleChange({ startDateKey: e.target.value })
              }
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            />
            <button
              type="button"
              onClick={() => handleScheduleChange({ startDateKey: todayKey })}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Today
            </button>
          </div>
          <p className="text-[11px] text-zinc-400">
            {settings.scheduleConfig.startDateKey
              ? `Treatment days are spaced starting from ${settings.scheduleConfig.startDateKey}.`
              : 'Using standard Monday–Sunday week (Mon/Wed/Fri Aziderm, Mon/Thu Tretin).'}
          </p>
        </div>

        {/* Treatment Frequencies */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Aziderm 10% Gel (AM)
            </span>
            <select
              value={settings.scheduleConfig.azidermDaysPerWeek}
              onChange={(e) =>
                handleScheduleChange({
                  azidermDaysPerWeek: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'day' : 'days'} / week
                  {n === 3 ? ' (Initial)' : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-600">
              Tretin 0.025% (PM)
            </span>
            <select
              value={settings.scheduleConfig.tretinDaysPerWeek}
              onChange={(e) =>
                handleScheduleChange({
                  tretinDaysPerWeek: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'day' : 'days'} / week
                  {n === 2 ? ' (Initial)' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isFrequencyIncreased && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
          >
            <span className="font-semibold">
              Dermatologist approval required:{' '}
            </span>
            You have increased treatment frequency above the initial schedule
            (Aziderm 3 days/week, Tretin 2 days/week). Do not increase
            frequency without your dermatologist&apos;s approval.
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-zinc-200/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-3 py-2.5">Day</th>
                <th className="px-3 py-2.5">Morning</th>
                <th className="px-3 py-2.5">Night</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {WEEKDAY_ORDER.map((day) => {
                const sched = routineService.getScheduleForDay(
                  day,
                  settings.scheduleConfig
                );
                return (
                  <tr key={day} className="bg-white">
                    <td className="px-3 py-2.5 font-medium text-zinc-800">
                      {WEEKDAY_LABELS[day]}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        sched.morningLabel.includes('Aziderm')
                          ? 'font-medium text-emerald-800'
                          : 'text-zinc-500'
                      }`}
                    >
                      {sched.morningLabel}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        sched.nightLabel.includes('Tretin')
                          ? 'font-medium text-emerald-800'
                          : 'text-zinc-500'
                      }`}
                    >
                      {sched.nightLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Product Information */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Product Information
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Active products in your current routine.
          </p>
        </div>

        <ul className="divide-y divide-zinc-100">
          {activeProducts.map((product) => (
            <li key={product.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-zinc-900">
                  {product.name}
                  {product.subtitle ? ` – ${product.subtitle}` : ''}
                </span>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                  {product.category}
                </span>
              </div>
              {product.notes && (
                <p className="mt-0.5 text-xs text-zinc-500">{product.notes}</p>
              )}
            </li>
          ))}
        </ul>

        <div className="border-t border-zinc-100 pt-3">
          <p className="text-xs font-medium text-zinc-600">
            Excluded from active routine
          </p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            {inactiveProducts.map((p) => p.name).join(' · ')}
          </p>
        </div>
      </section>

      {/* Treatment Application Guides & Important Instructions */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Treatment Application Guides
          </h2>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
            {APPLICATION_GUIDANCE_DISCLAIMER}
          </p>
        </div>

        <div className="space-y-2.5">
          {(['aziderm-10', 'tretin-0025'] as const).map((id) => {
            const guide = TREATMENT_GUIDES[id];
            const isOpen = expandedGuide === id;
            return (
              <div
                key={id}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60"
              >
                <button
                  type="button"
                  onClick={() => setExpandedGuide(isOpen ? null : id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      {guide.name}{' '}
                      <span className="font-normal text-zinc-500">
                        · {guide.amountSummary}
                      </span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {guide.sessionLabel}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-zinc-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-zinc-200/70 px-4 py-3 text-xs text-zinc-600">
                    <div>
                      <p className="font-semibold text-zinc-900">Purpose</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {guide.purpose.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-zinc-900">How much</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {guide.howMuch.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-zinc-900">
                        Where to apply
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {guide.whereToApply.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {guide.avoidAreas && (
                      <div>
                        <p className="font-semibold text-rose-800">
                          Avoid these areas
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4">
                          {guide.avoidAreas.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-zinc-900">
                        Application steps
                      </p>
                      <ol className="mt-1 list-decimal space-y-0.5 pl-4">
                        {guide.applicationSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {guide.extraTip && (
                      <p className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2 text-[11px] leading-relaxed text-zinc-600">
                        <span className="font-semibold text-zinc-800">
                          Tip:{' '}
                        </span>
                        {guide.extraTip}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5">
          <p className="text-xs font-semibold text-amber-950">
            Important instructions
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-900">
            {IMPORTANT_TREATMENT_INSTRUCTIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-3">
        <h2 className="text-base font-semibold text-zinc-900">
          Personal Data
        </h2>
        <p className="text-xs text-zinc-500">
          All tracking data is stored locally on this device.
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            <Download className="h-4 w-4" />
            Export routine history (JSON)
          </button>

          {exportMessage && (
            <p className="text-center text-xs font-medium text-emerald-700">
              {exportMessage}
            </p>
          )}

          {!confirmLifestyleReset ? (
            <button
              type="button"
              onClick={() => setConfirmLifestyleReset(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete lifestyle data only
            </button>
          ) : (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 space-y-2.5">
              <p className="text-xs font-medium text-rose-900">
                This will permanently delete all saved daily and weekly
                lifestyle entries. Your skincare history will remain intact.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetLifestyleData();
                    setConfirmLifestyleReset(false);
                  }}
                  className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLifestyleReset(false)}
                  className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Reset local data
            </button>
          ) : (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 space-y-2.5">
              <p className="text-xs font-medium text-rose-900">
                This will permanently clear all your saved routine history and
                settings on this device.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* About & Disclaimer */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-2">
        <h2 className="text-base font-semibold text-zinc-900">About</h2>
        <p className="text-xs leading-relaxed text-zinc-500">
          Follow Along is a personal daily routine companion designed to help
          you follow your scheduled morning and night skincare steps offline.
        </p>
        <p className="text-xs leading-relaxed text-zinc-400">
          {MEDICAL_DISCLAIMER}
        </p>
      </section>
    </div>
  );
}
