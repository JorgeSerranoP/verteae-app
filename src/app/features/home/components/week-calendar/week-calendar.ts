import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CalendarDayCell } from '../../../../shared/components/calendar-day/calendar-day';
import { WEEKDAY_LABELS } from '../../../../shared/constants/calendar.constants';
import { CalendarDay } from '../../../../shared/models/progress.model';
import { ProgressService } from '../../../../shared/services/progress.service';
import {
  getCalendarDayAriaLabel,
  getMondayOf,
  getWeekdayName,
} from '../../../../shared/utils/calendar.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-week-calendar',
  imports: [CalendarDayCell],
  templateUrl: './week-calendar.html',
})
export class HomeWeekCalendar {
  private readonly progress = inject(ProgressService);
  private readonly now = signal(new Date());

  protected readonly weekDays = computed<CalendarDay[]>(() => {
    const monday = getMondayOf(this.now());
    return WEEKDAY_LABELS.map((label, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      const state = this.progress.getDayState(day);
      return {
        label,
        dateNum: day.getDate(),
        state,
        ariaLabel: getCalendarDayAriaLabel(getWeekdayName(i), day.getDate(), state),
      };
    });
  });
}
