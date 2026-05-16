export type DayState = 'complete' | 'today' | 'pending' | 'empty';

export interface CalendarDay {
  dateNum: number;
  state: DayState;
  label?: string;
}

export const WEEK_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
