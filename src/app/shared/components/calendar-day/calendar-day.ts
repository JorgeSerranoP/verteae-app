import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { DayState } from '../../models/progress.model';

const CELL_CLASS: Record<DayState, string> = {
  empty: 'h-9 w-9',
  complete: 'bg-primary flex h-9 w-9 items-center justify-center rounded-full',
  'today-complete':
    'bg-primary ring-primary ring-offset-neutral flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-offset-2',
  today: 'border-primary flex h-9 w-9 items-center justify-center rounded-full border-2',
  pending: 'flex h-9 w-9 items-center justify-center',
  future: 'flex h-9 w-9 items-center justify-center',
};

const TEXT_CLASS: Record<Exclude<DayState, 'empty'>, string> = {
  complete: 'font-body text-label text-primary-fg font-semibold',
  'today-complete': 'font-body text-label text-primary-fg font-semibold',
  today: 'font-body text-label text-primary font-semibold',
  pending: 'font-body text-label text-on-surface',
  future: 'font-body text-label text-muted-fg',
};

@Component({
  selector: 'app-calendar-day',
  templateUrl: './calendar-day.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarDayCell {
  readonly state = input.required<DayState>();
  readonly dateNum = input.required<number>();
  readonly ariaLabel = input<string>();

  protected readonly cellClass = computed(() => CELL_CLASS[this.state()]);
  protected readonly textClass = computed(() => {
    const state = this.state();
    return state === 'empty' ? '' : TEXT_CLASS[state];
  });
}
