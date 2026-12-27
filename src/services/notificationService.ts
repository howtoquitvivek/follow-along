import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { NotificationSettings } from '../types/tracking';

const MORNING_NOTIFICATION_ID = 1001;
const NIGHT_NOTIFICATION_ID = 1002;
const WATER_NOTIFICATION_BASE_ID = 2001;
const MAX_WATER_SLOTS = 12;

function getManagedIds(): { id: number }[] {
  const ids = [
    { id: MORNING_NOTIFICATION_ID },
    { id: NIGHT_NOTIFICATION_ID },
  ];
  for (let i = 0; i < MAX_WATER_SLOTS; i++) {
    ids.push({ id: WATER_NOTIFICATION_BASE_ID + i });
  }
  return ids;
}

export async function requestNotificationPermission(): Promise<
  'granted' | 'denied'
> {
  if (Capacitor.isNativePlatform()) {
    const check = await LocalNotifications.checkPermissions();
    if (check.display === 'granted') return 'granted';
    const req = await LocalNotifications.requestPermissions();
    return req.display === 'granted' ? 'granted' : 'denied';
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (window.Notification.permission === 'granted') return 'granted';
    const res = await window.Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  }
  return 'denied';
}

export async function syncScheduledNotifications(
  settings: NotificationSettings
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await LocalNotifications.cancel({ notifications: getManagedIds() });
  } catch {
    // Ignore if none scheduled
  }

  const anyEnabled =
    settings.morningReminderEnabled ||
    settings.nightReminderEnabled ||
    settings.waterReminderEnabled;
  if (!anyEnabled) return;

  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return;

  const notifications: {
    id: number;
    title: string;
    body: string;
    schedule: { on: { hour: number; minute: number }; allowWhileIdle: boolean };
  }[] = [];

  if (settings.morningReminderEnabled) {
    notifications.push({
      id: MORNING_NOTIFICATION_ID,
      title: 'Morning Skincare Routine',
      body: 'Time for your morning routine in Follow Along.',
      schedule: {
        on: {
          hour: Math.floor(settings.morningReminderMinutes / 60),
          minute: settings.morningReminderMinutes % 60,
        },
        allowWhileIdle: true,
      },
    });
  }

  if (settings.nightReminderEnabled) {
    notifications.push({
      id: NIGHT_NOTIFICATION_ID,
      title: 'Night Skincare Routine',
      body: 'Time for your evening routine and daily check-in.',
      schedule: {
        on: {
          hour: Math.floor(settings.nightReminderMinutes / 60),
          minute: settings.nightReminderMinutes % 60,
        },
        allowWhileIdle: true,
      },
    });
  }

  if (settings.waterReminderEnabled) {
    const stepMinutes = Math.max(1, settings.waterIntervalHours) * 60;
    let slot = 0;
    for (
      let mins = settings.waterStartMinutes;
      mins <= settings.waterEndMinutes && slot < MAX_WATER_SLOTS;
      mins += stepMinutes
    ) {
      notifications.push({
        id: WATER_NOTIFICATION_BASE_ID + slot,
        title: 'Hydration Reminder',
        body: 'Have a glass of water and tap +250 ml in Follow Along.',
        schedule: {
          on: {
            hour: Math.floor(mins / 60),
            minute: mins % 60,
          },
          allowWhileIdle: true,
        },
      });
      slot += 1;
    }
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }
}

export async function sendTestNotification(): Promise<boolean> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return false;

  if (Capacitor.isNativePlatform()) {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 9999,
          title: 'Follow Along',
          body: 'Reminders are working! You will receive routine & water alerts here.',
          schedule: { at: new Date(Date.now() + 2000), allowWhileIdle: true },
        },
      ],
    });
    return true;
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    new window.Notification('Follow Along', {
      body: 'Reminders are working! You will receive alerts here.',
    });
    return true;
  }
  return false;
}
