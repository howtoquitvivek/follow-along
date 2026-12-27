import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  Check,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  User as UserIcon,
} from 'lucide-react';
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
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TIME_WINDOWS,
  DEFAULT_TRACKING_PREFERENCES,
  DEFAULT_WATER_GOAL_ML,
  MEDICAL_DISCLAIMER,
  WEEKDAY_LABELS,
  WEEKDAY_ORDER,
} from '../../data/routineSchedule';
import { sendTestNotification } from '../../services/notificationService';
import { routineService } from '../../services/routineService';
import type { Product } from '../../types/routine';
import type {
  AppSettings,
  AppThemeMode,
  LifestyleTrackingPreferences,
  NotificationSettings,
} from '../../types/tracking';
import {
  formatMinutesReadable,
  formatTimestampTime,
  minutesToTimeInputValue,
  timeInputValueToMinutes,
} from '../../utils/dateUtils';
import { validateTimeWindows } from '../../utils/scheduleUtils';

interface SettingsPageProps {
  todayKey: string;
  settings: AppSettings;
  authUser?: User | null;
  lastSyncedAt?: string | null;
  onSyncNow?: () => Promise<void>;
  onSignOut?: () => void;
  onUpdateSettings: (next: AppSettings) => void;
}

export function SettingsPage({
  todayKey,
  settings,
  authUser,
  lastSyncedAt,
  onSyncNow,
  onSignOut,
  onUpdateSettings,
}: SettingsPageProps) {
  const [timeError, setTimeError] = useState<string | null>(null);
  const [driveConnected, setDriveConnected] = useState(() =>
    Boolean(getDriveAccessToken())
  );
  const [attachingDrive, setAttachingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [notifNotice, setNotifNotice] = useState<string | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const notificationSettings: NotificationSettings = {
    ...DEFAULT_NOTIFICATION_SETTINGS,
    ...(settings.notifications ?? {}),
  };

  const updateNotifications = (patch: Partial<NotificationSettings>) => {
    onUpdateSettings({
      ...settings,
      notifications: {
        ...notificationSettings,
        ...patch,
      },
    });
  };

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

  const morningTreatmentName =
    settings.scheduleConfig.customTemplates?.morningTreatment?.find(
      (s) => s.category === 'treatment'
    )?.productName ?? 'Morning Treatment';
  const nightTreatmentName =
    settings.scheduleConfig.customTemplates?.nightTreatment?.find(
      (s) => s.category === 'treatment'
    )?.productName ?? 'Night Treatment';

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

  const displayName =
    settings.profileName ??
    authUser?.displayName ??
    (authUser?.email ? authUser.email.split('@')[0] : 'Personal Profile');

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'FA';

  return (
    <div className="space-y-6">
      <header className="pt-1">
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#111827]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[#4B5563]">
          Profile, routine setup, appearance, and reminders.
        </p>
      </header>

      {/* Profile */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#263D5A] text-base font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-[#111827]">
                {displayName}
              </h2>
              <span className="rounded-md border border-[#B5CBBF] bg-[#EAF1ED] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2E5A44]">
                {authUser ? 'Cloud Sync' : 'Local Dev'}
              </span>
            </div>
            <p className="truncate text-xs text-[#4B5563]">
              {authUser?.email ?? 'Browser development session (auth-free)'}
            </p>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
            <UserIcon className="h-3.5 w-3.5" />
            Display name
          </span>
          <input
            type="text"
            value={settings.profileName ?? authUser?.displayName ?? ''}
            placeholder="Your name"
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                profileName: e.target.value,
              })
            }
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-sm text-[#111827]"
          />
        </label>

        {/* Cloud Sync status & manual Sync now */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] px-3.5 py-2.5 text-xs">
          <div>
            <p className="font-semibold text-[#111827]">Cloud Sync</p>
            <p className="text-[#4B5563]">
              {authUser
                ? lastSyncedAt
                  ? `Synced at ${formatTimestampTime(lastSyncedAt)}`
                  : 'Connected to your account'
                : 'Local mode (sign in on Android or ?auth=1 to sync)'}
            </p>
          </div>
          {onSyncNow && (
            <button
              type="button"
              disabled={syncingNow}
              onClick={async () => {
                setSyncingNow(true);
                setSyncNotice(null);
                try {
                  await onSyncNow();
                  setSyncNotice('Synced.');
                  window.setTimeout(() => setSyncNotice(null), 2500);
                } catch {
                  setSyncNotice('Sync failed — will retry when online.');
                } finally {
                  setSyncingNow(false);
                }
              }}
              className="shrink-0 rounded-lg border border-[#D1D5DB] bg-white px-2.5 py-1.5 font-semibold text-[#263D5A] hover:bg-[#EBF1F6] disabled:opacity-60"
            >
              {syncingNow ? 'Syncing...' : 'Sync now'}
            </button>
          )}
        </div>

        {syncNotice && <AlertBanner variant="info">{syncNotice}</AlertBanner>}

        {authUser && (
          <>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] px-3.5 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-[#111827]">
                  Google Drive Photo Storage
                </p>
                <p className="text-[#4B5563]">
                  {driveConnected
                    ? 'Connected — Skin Progress photos back up to Drive.'
                    : 'Attach Gmail to back up Skin Progress photos to Drive.'}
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

            {driveError && (
              <AlertBanner variant="danger">{driveError}</AlertBanner>
            )}

            {onSignOut && (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#DDB5B0] bg-[#F7EAE8] px-4 py-2 text-sm font-semibold text-[#93372E] hover:bg-[#EEDAD7]"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
                <p className="text-xs text-[#4B5563]">
                  Your local routine and lifestyle data remain saved on this
                  device.
                </p>
              </div>
            )}
          </>
        )}
      </section>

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

      {/* Appearance (Light / Night / System) */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">Appearance</h2>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Switch between Light mode, Night mode, or follow your device.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Night', icon: Moon },
              { value: 'system', label: 'System', icon: Monitor },
            ] as { value: AppThemeMode; label: string; icon: typeof Sun }[]
          ).map(({ value, label, icon: Icon }) => {
            const active = (settings.theme ?? 'light') === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    theme: value,
                  })
                }
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#263D5A] bg-[#263D5A] text-white'
                    : 'border-[#D1D5DB] bg-[#F1F3F5] text-[#111827] hover:bg-[#EBF1F6]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications & Water Goal */}
      <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Reminders &amp; Hydration Goal
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              Schedule routine and water intake notifications.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              const ok = await sendTestNotification();
              setNotifNotice(
                ok
                  ? 'Test notification sent!'
                  : 'Notification permission was denied.'
              );
              window.setTimeout(() => setNotifNotice(null), 3000);
            }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            <Bell className="h-3.5 w-3.5" />
            Test
          </button>
        </div>

        {notifNotice && <AlertBanner variant="info">{notifNotice}</AlertBanner>}

        {/* Water Goal */}
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#4B5563]">
            Daily water goal (ml)
          </span>
          <input
            type="number"
            min={500}
            max={10000}
            step={250}
            value={settings.waterGoalMl ?? DEFAULT_WATER_GOAL_ML}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val >= 250 && val <= 10000) {
                onUpdateSettings({ ...settings, waterGoalMl: val });
              }
            }}
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2 text-sm text-[#111827]"
          />
        </label>

        {/* Morning & Night Routine Reminders */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#111827]">
                Morning reminder
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={notificationSettings.morningReminderEnabled}
                onClick={() =>
                  updateNotifications({
                    morningReminderEnabled:
                      !notificationSettings.morningReminderEnabled,
                  })
                }
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  notificationSettings.morningReminderEnabled
                    ? 'bg-[#263D5A] text-white'
                    : 'border border-[#D1D5DB] bg-white text-[#4B5563]'
                }`}
              >
                {notificationSettings.morningReminderEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <input
              type="time"
              value={minutesToTimeInputValue(
                notificationSettings.morningReminderMinutes
              )}
              onChange={(e) =>
                updateNotifications({
                  morningReminderMinutes: timeInputValueToMinutes(
                    e.target.value
                  ),
                })
              }
              className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
            />
          </div>

          <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#111827]">
                Night reminder
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={notificationSettings.nightReminderEnabled}
                onClick={() =>
                  updateNotifications({
                    nightReminderEnabled:
                      !notificationSettings.nightReminderEnabled,
                  })
                }
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  notificationSettings.nightReminderEnabled
                    ? 'bg-[#263D5A] text-white'
                    : 'border border-[#D1D5DB] bg-white text-[#4B5563]'
                }`}
              >
                {notificationSettings.nightReminderEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <input
              type="time"
              value={minutesToTimeInputValue(
                notificationSettings.nightReminderMinutes
              )}
              onChange={(e) =>
                updateNotifications({
                  nightReminderMinutes: timeInputValueToMinutes(e.target.value),
                })
              }
              className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
            />
          </div>
        </div>

        {/* Water Intake Reminders */}
        <div className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Water intake reminders
              </p>
              <p className="text-xs text-[#4B5563]">
                Periodic reminders during active hours.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationSettings.waterReminderEnabled}
              onClick={() =>
                updateNotifications({
                  waterReminderEnabled:
                    !notificationSettings.waterReminderEnabled,
                })
              }
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                notificationSettings.waterReminderEnabled
                  ? 'bg-[#263D5A] text-white'
                  : 'border border-[#D1D5DB] bg-white text-[#4B5563]'
              }`}
            >
              {notificationSettings.waterReminderEnabled ? 'On' : 'Off'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#4B5563]">
                Every
              </span>
              <select
                value={notificationSettings.waterIntervalHours}
                onChange={(e) =>
                  updateNotifications({
                    waterIntervalHours: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#D1D5DB] bg-white px-2 py-1.5 text-xs text-[#111827]"
              >
                {[1, 2, 3, 4].map((h) => (
                  <option key={h} value={h}>
                    {h} {h === 1 ? 'hr' : 'hrs'}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#4B5563]">
                From
              </span>
              <input
                type="time"
                value={minutesToTimeInputValue(
                  notificationSettings.waterStartMinutes
                )}
                onChange={(e) =>
                  updateNotifications({
                    waterStartMinutes: timeInputValueToMinutes(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#D1D5DB] bg-white px-2 py-1.5 text-xs text-[#111827]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#4B5563]">To</span>
              <input
                type="time"
                value={minutesToTimeInputValue(
                  notificationSettings.waterEndMinutes
                )}
                onChange={(e) =>
                  updateNotifications({
                    waterEndMinutes: timeInputValueToMinutes(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#D1D5DB] bg-white px-2 py-1.5 text-xs text-[#111827]"
              />
            </label>
          </div>
        </div>
      </section>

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
            Defaults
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
              : 'Set treatment days per week below, or customize steps above.'}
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
                </option>
              ))}
            </select>
          </label>
        </div>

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
              { key: 'water', label: 'Water Intake' },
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
