export type DayState = 'complete' | 'today' | 'today-complete' | 'pending' | 'future' | 'empty';

export interface CalendarDay {
  dateNum: number;
  state: DayState;
  label?: string;
  ariaLabel?: string;
}
