import type { DayState } from '../models/progress.model';

const WEEKDAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const;

const DAY_STATE_LABELS: Record<Exclude<DayState, 'empty'>, string> = {
  complete: 'completado',
  'today-complete': 'hoy, completado',
  today: 'hoy, pendiente',
  pending: 'pendiente',
  future: 'sin sesión',
};

/** Returns the Spanish weekday name for a Monday-based index (0 = Lunes … 6 = Domingo). */
export function getWeekdayName(index: number): string {
  return WEEKDAY_NAMES[index] ?? WEEKDAY_NAMES[0];
}

/** Returns the Spanish weekday name for a calendar date. */
export function getWeekdayNameForDate(date: Date): string {
  const day = date.getDay();
  const index = day === 0 ? 6 : day - 1;
  return getWeekdayName(index);
}

/** Builds an accessible label for a read-only calendar day cell. */
export function getCalendarDayAriaLabel(
  weekdayName: string,
  dateNum: number,
  state: Exclude<DayState, 'empty'>,
): string {
  return `${weekdayName} ${dateNum}, ${DAY_STATE_LABELS[state]}`;
}

/** Returns a new Date set to the Monday of the week containing `date`. */
export function getMondayOf(date: Date): Date {
  const dayOfWeek = date.getDay(); // 0=Sun
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(date);
  monday.setDate(date.getDate() + offsetToMonday);
  return monday;
}

/** Returns the number of days in the month of `date`. */
export function getDaysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/** Formats a Date as `YYYY-MM-DD` (local time). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
