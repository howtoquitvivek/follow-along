import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, ChevronDown, ChevronUp, Download, LogOut, RotateCcw, Trash2 } from 'lucide-react';
import { AlertBanner } from '../../components/Alert/AlertBanner';
import { BrandLogo } from '../../components/Brand/BrandLogo';
import { RoutineCustomizer } from '../../components/Settings/RoutineCustomizer';
import {
  attachGoogleAccountForDrive,
  formatAuthError,
  getDriveAccessToken,
} from '../../services/authService';
import { PRODUCTS } from '../../data/products';
import {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TIME_WINDOWS,
  DEFAULT_TRACKING_PREFERENCES,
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
import type { Product } from '../../types/routine';
import type {
  AppSettings,
  LifestyleTrackingPreferences,
  PersistedDataExport,
} from '../../types/tracking';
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
  authUser?: User | null;
  onSignOut?: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onExportData: () => PersistedDataExport;
  onResetAllData: () => void;
  onResetLifestyleData: () => void;
  onResetSkinProgressData: () => Promise<void>;
}

export function SettingsPage({
  todayKey,
  settings,
  authUser,
  onSignOut,
  onUpdateSettings,
  onExportData,
  onResetAllData,
  onResetLifestyleData,
  onResetSkinProgressData,
}: SettingsPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLifestyleReset, setConfirmLifestyleReset] = useState(false);
  const [confirmSkinReset, setConfirmSkinReset] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [expandedGuide, setExpandedGuide] = useState<
    'aziderm-10' | 'tretin-0025' | null
  >(null);
  const [driveConnected, setDriveConnected] = useState(() =>
    Boolean(getDriveAccessToken())
  );
  const [attachingDrive, setAttachingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  const handleAttachDrive = async () => {
    setDriveError(null);
    setAttachingDrive(true);
    try {
      await attachGoogleAccountForDrive();
      setDriveConnected(true);
    } catch (err) {
      setDriveError(formatAuthError(err));
    } finally {
      setAttachingDrive(false);
    }
  };

  // Derive active products dynamically from the user's current routine & product list
  const productSource =
    settings.scheduleConfig.customProducts ?? Object.values(PRODUCTS);
  const activeProductsMap = new Map<string, Product>();
  for (const day of WEEKDAY_ORDER) {
    const sched = routineService.getScheduleForDay(day, settings.scheduleConfig);
    for (const step of [...sched.morning, ...sched.night]) {
      if (step.category === 'prep') continue;
      const known =
        (step.productId &&
          productSource.find((p) => p.id === step.productId)) ||
        productSource.find(
          (p) => p.name.toLowerCase() === step.productName.toLowerCase()
        );
      const key = known?.id ?? `custom:${step.productName.toLowerCase()}`;
      if (!activeProductsMap.has(key)) {
        activeProductsMap.set(
          key,
          known
            ? { ...known, activeInRoutine: true }
            : {
                id: key,
                name: step.productName,
                category: step.category,
                activeInRoutine: true,
                notes: step.instruction,
              }
        );
      }
    }
  }
  const activeProducts = Array.from(activeProductsMap.values());
  const activeGuideIds = (['aziderm-10', 'tretin-0025'] as const).filter((id) =>
    activeProductsMap.has(id)
  );

  const morningTreatmentName =
    settings.scheduleConfig.customTemplates?.morningTreatment?.find(
      (s) => s.category === 'treatment'
    )?.productName ?? 'Aziderm 10% Gel';
  const nightTreatmentName =
    settings.scheduleConfig.customTemplates?.nightTreatment?.find(
      (s) => s.category === 'treatment'
    )?.productName ?? 'Tretin 0.025%';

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
    <div className="space-y-6">
      <header className="pt-1">
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#111827]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[#4B5563]">
          Schedule reference, routine windows, and local data.
        </p>
      </header>

      {/* Products & Routine Steps (consolidated) */}
      <RoutineCustomizer
        customTemplates={settings.scheduleConfig.customTemplates}
        customProducts={settings.scheduleConfig.customProducts}
        activeProducts={activeProducts}
        onChangeCustomTemplates={(customTemplates) =>
          handleScheduleChange({ customTemplates })
        }
        onChangeCustomProducts={(customProducts) =>
          handleScheduleChange({ customProducts })
        }
      />

      {/* Time Preferences */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Routine Time Windows
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              Controls when Morning and Night routines appear on Today.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTimeWindows}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Defaults
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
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
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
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
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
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
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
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
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
          </label>
        </div>
        {timeError && (
          <AlertBanner variant="danger" title="Invalid time window" className="mt-3">
            {timeError}
          </AlertBanner>
        )}
        <p className="mt-3 text-xs font-medium text-[#4B5563]">
          Current windows: Morning{' '}
          {formatMinutesReadable(settings.timeWindows.morningStartMinutes)} –{' '}
          {formatMinutesReadable(settings.timeWindows.morningEndMinutes)} · Night{' '}
          {formatMinutesReadable(settings.timeWindows.nightStartMinutes)} –{' '}
          {formatMinutesReadable(settings.timeWindows.nightEndMinutes)}
          {settings.timeWindows.nightEndMinutes <
          settings.timeWindows.nightStartMinutes
            ? ' (next day)'
            : ''}
          .
        </p>
      </section>

      {/* Weekly Schedule & Frequency */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Routine Start &amp; Frequency
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              Choose when your routine starts and treatment days per week.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetScheduleConfig}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Initial (3 &amp; 2)
          </button>
        </div>

        {/* Start Date */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#111827]">
            Start routine from
          </label>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={settings.scheduleConfig.startDateKey}
              onChange={(e) =>
                handleScheduleChange({ startDateKey: e.target.value })
              }
              className="flex-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-[15px] text-[#111827]"
            />
            <button
              type="button"
              onClick={() => handleScheduleChange({ startDateKey: todayKey })}
              className="min-h-[42px] rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#263D5A] hover:bg-[#EBF1F6]"
            >
              Today
            </button>
          </div>
          <p className="text-xs text-[#4B5563]">
            {settings.scheduleConfig.startDateKey
              ? `Treatment days are spaced starting from ${settings.scheduleConfig.startDateKey}.`
              : 'Using standard Monday–Sunday week (Mon/Wed/Fri Aziderm, Mon/Thu Tretin).'}
          </p>
        </div>

        {/* Treatment Frequencies */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#111827]">
              {morningTreatmentName} (AM)
            </span>
            <select
              value={settings.scheduleConfig.azidermDaysPerWeek}
              onChange={(e) =>
                handleScheduleChange({
                  azidermDaysPerWeek: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-sm text-[#111827]"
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
            <span className="text-sm font-medium text-[#111827]">
              {nightTreatmentName} (PM)
            </span>
            <select
              value={settings.scheduleConfig.tretinDaysPerWeek}
              onChange={(e) =>
                handleScheduleChange({
                  tretinDaysPerWeek: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-sm text-[#111827]"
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
          <AlertBanner variant="warning" title="Warning">
            Dermatologist approval required: You have increased treatment
            frequency above the initial schedule (Aziderm 3 days/week, Tretin 2
            days/week). Do not increase frequency without your
            dermatologist&apos;s approval.
          </AlertBanner>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#D1D5DB]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1F3F5] text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
              <tr>
                <th className="px-3 py-2.5">Day</th>
                <th className="px-3 py-2.5">Morning</th>
                <th className="px-3 py-2.5">Night</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D1D5DB]">
              {WEEKDAY_ORDER.map((day) => {
                const sched = routineService.getScheduleForDay(
                  day,
                  settings.scheduleConfig
                );
                return (
                  <tr key={day} className="bg-white">
                    <td className="px-3 py-2.5 font-semibold text-[#111827]">
                      {WEEKDAY_LABELS[day]}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        sched.morningLabel !== 'Basic routine'
                          ? 'font-semibold text-[#263D5A]'
                          : 'text-[#4B5563]'
                      }`}
                    >
                      {sched.morningLabel}
                    </td>
                    <td
                      className={`px-3 py-2.5 ${
                        sched.nightLabel !== 'Basic routine'
                          ? 'font-semibold text-[#263D5A]'
                          : 'text-[#4B5563]'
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

      {/* Lifestyle Tracking Preferences */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Tracking Preferences
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              Choose which lifestyle questions appear in your daily check-in.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                hasCompletedOnboarding: false,
              })
            }
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            Setup wizard
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { key: 'sleep', label: 'Sleep' },
              { key: 'wellbeing', label: 'Mood / Wellbeing' },
              { key: 'exercise', label: 'Exercise' },
              { key: 'alcohol', label: 'Alcohol' },
              { key: 'smoking', label: 'Smoking' },
              { key: 'masturbation', label: 'Private tracking' },
            ] as { key: keyof LifestyleTrackingPreferences; label: string }[]
          ).map(({ key, label }) => {
            const currentPrefs = {
              ...DEFAULT_TRACKING_PREFERENCES,
              ...(settings.trackingPreferences ?? {}),
            };
            const enabled = currentPrefs[key];
            return (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    trackingPreferences: {
                      ...currentPrefs,
                      [key]: !enabled,
                    },
                  })
                }
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  enabled
                    ? 'border-[#587A9B] bg-[#EBF2F8]/60 text-[#111827]'
                    : 'border-[#D1D5DB] bg-[#F7F8FA] text-[#4B5563]'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    enabled
                      ? 'border-[#263D5A] bg-[#263D5A] text-white'
                      : 'border-[#D1D5DB] bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[2.5]" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Treatment Application Guides & Important Instructions */}
      {activeGuideIds.length > 0 && (
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">
            Treatment Application Guides
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
            {APPLICATION_GUIDANCE_DISCLAIMER}
          </p>
        </div>

        <div className="space-y-2.5">
          {activeGuideIds.map((id) => {
            const guide = TREATMENT_GUIDES[id];
            const isOpen = expandedGuide === id;
            return (
              <div
                key={id}
                className="rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5]"
              >
                <button
                  type="button"
                  onClick={() => setExpandedGuide(isOpen ? null : id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#111827]">
                      {guide.name}{' '}
                      <span className="font-medium text-[#263D5A]">
                        · {guide.amountSummary}
                      </span>
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      {guide.sessionLabel}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#4B5563]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#4B5563]" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#111827]">
                    <div>
                      <p className="font-semibold text-[#263D5A]">Purpose</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#4B5563]">
                        {guide.purpose.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-[#263D5A]">How much</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#4B5563]">
                        {guide.howMuch.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-[#263D5A]">
                        Where to apply
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[#4B5563]">
                        {guide.whereToApply.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {guide.avoidAreas && (
                      <div>
                        <p className="font-semibold text-[#93372E]">
                          Avoid these areas
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-[#111827]">
                          {guide.avoidAreas.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-[#263D5A]">
                        Application steps
                      </p>
                      <ol className="mt-1 list-decimal space-y-1 pl-4 text-[#4B5563]">
                        {guide.applicationSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    {guide.extraTip && (
                      <AlertBanner variant="info" title="Tip">
                        {guide.extraTip}
                      </AlertBanner>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <AlertBanner variant="warning" title="Warning">
          <span className="font-semibold block mb-1">
            Important instructions
          </span>
          <ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed">
            {IMPORTANT_TREATMENT_INSTRUCTIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </AlertBanner>
      </section>
      )}

      {/* Account & Sync (Android) */}
      {authUser && (
        <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          <h2 className="text-lg font-semibold text-[#111827]">
            Account &amp; Sync
          </h2>
          <p className="text-sm text-[#4B5563]">
            Signed in as{' '}
            <span className="font-semibold text-[#111827]">
              {authUser.email}
            </span>
            . Routines, lifestyle, and settings sync to your account.
          </p>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] px-3.5 py-2.5 text-xs">
            <div>
              <p className="font-semibold text-[#111827]">
                Google Drive Photo Storage
              </p>
              <p className="text-[#4B5563]">
                {driveConnected
                  ? 'Connected — Skin Progress photos save to your Google Drive.'
                  : 'Attach Gmail to save Skin Progress photos privately in Drive.'}
              </p>
            </div>
            {!driveConnected && (
              <button
                type="button"
                disabled={attachingDrive}
                onClick={handleAttachDrive}
                className="shrink-0 rounded-lg bg-[#263D5A] px-2.5 py-1.5 font-semibold text-white hover:bg-[#1E3149] disabled:opacity-60"
              >
                {attachingDrive ? 'Linking...' : 'Attach Gmail'}
              </button>
            )}
          </div>

          {driveError && <AlertBanner variant="danger">{driveError}</AlertBanner>}

          {onSignOut && (
            <div className="pt-1 space-y-1.5">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5]"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
              <p className="text-xs text-[#4B5563]">
                Your local routine and lifestyle data remain saved on this
                device.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Data Management */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <h2 className="text-lg font-semibold text-[#111827]">
          Personal Data
        </h2>
        <p className="text-sm text-[#4B5563]">
          All tracking data is stored locally on this device.
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            <Download className="h-4 w-4" />
            Export routine history (JSON)
          </button>

          {exportMessage && (
            <AlertBanner variant="success">{exportMessage}</AlertBanner>
          )}

          {!confirmLifestyleReset ? (
            <button
              type="button"
              onClick={() => setConfirmLifestyleReset(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5]"
            >
              <Trash2 className="h-4 w-4" />
              Delete lifestyle data only
            </button>
          ) : (
            <div className="rounded-2xl border border-[#DDB5B0] bg-[#F7EAE8] p-3.5 space-y-2.5">
              <p className="text-sm font-medium text-[#93372E]">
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
                  className="min-h-[40px] flex-1 rounded-xl bg-[#93372E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#782B24]"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLifestyleReset(false)}
                  className="min-h-[40px] flex-1 rounded-xl border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F1F3F5]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!confirmSkinReset ? (
            <button
              type="button"
              onClick={() => setConfirmSkinReset(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5]"
            >
              <Trash2 className="h-4 w-4" />
              Delete skin progress data only
            </button>
          ) : (
            <div className="rounded-2xl border border-[#DDB5B0] bg-[#F7EAE8] p-3.5 space-y-2.5">
              <p className="text-sm font-medium text-[#93372E]">
                This will permanently delete all saved skin progress entries and
                local photos. Your skincare and lifestyle history will remain
                intact.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSkinProgressData();
                    setConfirmSkinReset(false);
                  }}
                  className="min-h-[40px] flex-1 rounded-xl bg-[#93372E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#782B24]"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSkinReset(false)}
                  className="min-h-[40px] flex-1 rounded-xl border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F1F3F5]"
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
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DDB5B0] bg-[#F7EAE8] px-4 py-2.5 text-sm font-semibold text-[#93372E] hover:bg-[#EEDAD7]"
            >
              <Trash2 className="h-4 w-4" />
              Reset local data
            </button>
          ) : (
            <div className="rounded-2xl border border-[#DDB5B0] bg-[#F7EAE8] p-3.5 space-y-2.5">
              <p className="text-sm font-medium text-[#93372E]">
                This will permanently clear all your saved routine history and
                settings on this device.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="min-h-[40px] flex-1 rounded-xl bg-[#93372E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#782B24]"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] flex-1 rounded-xl border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F1F3F5]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* About & Disclaimer */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center gap-3">
          <BrandLogo size="md" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#263D5A]">
              Follow Along
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
              Skin · Lifestyle · Progress
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[#4B5563]">
          A simple, private space to take better care of your skin, lifestyle,
          and overall wellbeing — one day at a time.
        </p>
        <p className="text-xs leading-relaxed text-[#4B5563]">
          {MEDICAL_DISCLAIMER}
        </p>
      </section>
    </div>
  );
}
