import { Component, computed, inject, signal } from '@angular/core';
import { CalendarDay, WEEK_LABELS } from '../../../../shared/models/progress.model';
import { ProgressService } from '../../../../shared/services/progress.service';
import { getMondayOf } from '../../../../shared/utils/calendar.utils';

@Component({
  selector: 'app-home-week-calendar',
  templateUrl: './week-calendar.html',
})
export class HomeWeekCalendar {
  private readonly progress = inject(ProgressService);
  private readonly now = signal(new Date());

  protected readonly weekDays = computed<CalendarDay[]>(() => {
    const monday = getMondayOf(this.now());
    return WEEK_LABELS.map((label, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      return { label, dateNum: day.getDate(), state: this.progress.getDayState(day) };
    });
  });
}
