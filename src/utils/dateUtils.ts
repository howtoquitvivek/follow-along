import type { Weekday } from '../types/routine';

const WEEKDAY_MAP: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

/**
 * Formats a Date into a local YYYY-MM-DD key without UTC conversion.
 */
export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a local YYYY-MM-DD key into a local Date at midnight.
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

/**
 * Returns the local weekday name for a Date.
 */
export function getLocalWeekday(date: Date): Weekday {
  return WEEKDAY_MAP[date.getDay()];
}

/**
 * Returns a Date shifted by `days` local calendar days.
 */
export function addLocalDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return next;
}

/**
 * Formats a Date as e.g. "December 8, 2026".
 */
export function formatReadableDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a Date as e.g. "4:15 PM".
 */
export function formatShortTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats an ISO timestamp string into local short time e.g. "8:14 AM".
 */
export function formatTimestampTime(isoString?: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return formatShortTime(date);
}

/**
 * Returns minutes elapsed since local midnight (0 - 1439).
 */
export function getMinutesSinceMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Formats minutes since midnight into "h:mm AM/PM" or "HH:MM" for <input type="time">.
 */
export function minutesToTimeInputValue(minutes: number): string {
  const clamped = Math.max(0, Math.min(1439, minutes));
  const hrs = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mins = String(clamped % 60).padStart(2, '0');
  return `${hrs}:${mins}`;
}

export function timeInputValueToMinutes(value: string): number {
  const [hStr, mStr] = value.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return Math.max(0, Math.min(1439, h * 60 + m));
}

export function formatMinutesReadable(minutes: number): string {
  const d = new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return formatShortTime(d);
}

/**
 * Returns a calm contextual greeting based on local hour.
 */
export function getContextualGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning.';
  if (hour < 17) return 'Good afternoon.';
  return 'Good evening.';
}

export interface CalendarGridCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}

/**
 * Generates a 7-column (Monday-start) calendar grid for the given year & 0-indexed month.
 */
export function getMonthGridDays(year: number, month: number): CalendarGridCell[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const totalDaysInMonth = lastDayOfMonth.getDate();

  const cells: CalendarGridCell[] = [];

  // Leading days from previous month
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    cells.push({
      dateKey: formatLocalDateKey(d),
      dayNumber: d.getDate(),
      isCurrentMonth: false,
    });
  }

  // Current month days
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({
      dateKey: formatLocalDateKey(d),
      dayNumber: day,
      isCurrentMonth: true,
    });
  }

  // Trailing days to complete the final week row
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    for (let i = 1; i <= needed; i++) {
      const d = new Date(year, month + 1, i);
      cells.push({
        dateKey: formatLocalDateKey(d),
        dayNumber: d.getDate(),
        isCurrentMonth: false,
      });
    }
  }

  return cells;
}

/**
 * Returns the 7 local date keys for the current calendar week in Monday–Sunday (M T W T F S S) order.
 */
export function getCurrentWeekLocalDateKeys(referenceDate: Date): string[] {
  // Convert Sun=0..Sat=6 to Mon=0..Sun=6
  const mondayOffset = (referenceDate.getDay() + 6) % 7;
  const monday = addLocalDays(referenceDate, -mondayOffset);
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    keys.push(formatLocalDateKey(addLocalDays(monday, i)));
  }
  return keys;
}

/**
 * Returns the local Monday YYYY-MM-DD key for the week containing `referenceDate`.
 */
export function getWeekStartDateKey(referenceDate: Date): string {
  const mondayOffset = (referenceDate.getDay() + 6) % 7;
  return formatLocalDateKey(addLocalDays(referenceDate, -mondayOffset));
}
