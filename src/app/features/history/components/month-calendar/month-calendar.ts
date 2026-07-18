import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CalendarDayCell } from '../../../../shared/components/calendar-day/calendar-day';
import { WEEKDAY_LABELS } from '../../../../shared/constants/calendar.constants';
import { CalendarDay } from '../../../../shared/models/progress.model';
import { ProgressService } from '../../../../shared/services/progress.service';
import {
  getCalendarDayAriaLabel,
  getDaysInMonth,
  getWeekdayNameForDate,
} from '../../../../shared/utils/calendar.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-history-month-calendar',
  imports: [CalendarDayCell],
  templateUrl: './month-calendar.html',
})
export class HistoryMonthCalendar {
  private readonly progress = inject(ProgressService);
  private readonly viewedMonth = signal(new Date());

  protected readonly weekLabels = WEEKDAY_LABELS;

  protected readonly monthLabel = computed(() => {
    const date = this.viewedMonth();
    const month = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(date);
    return `${month} ${date.getFullYear()}`;
  });

  protected goToPrevMonth(): void {
    const d = this.viewedMonth();
    this.viewedMonth.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  protected goToNextMonth(): void {
    const d = this.viewedMonth();
    this.viewedMonth.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  protected readonly monthDays = computed<CalendarDay[]>(() => {
    const today = this.viewedMonth();
    const year = today.getFullYear();
    const month = today.getMonth();

    // Offset so the grid starts on Monday (0=Mon … 6=Sun)
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const leadingEmpties = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    const days: CalendarDay[] = Array.from({ length: leadingEmpties }, () => ({
      dateNum: 0,
      state: 'empty' as const,
    }));

    for (let d = 1; d <= getDaysInMonth(today); d++) {
      const day = new Date(year, month, d);
      const state = this.progress.getDayState(day);
      days.push({
        dateNum: d,
        state,
        ariaLabel: getCalendarDayAriaLabel(getWeekdayNameForDate(day), d, state),
      });
    }

    return days;
  });
}
