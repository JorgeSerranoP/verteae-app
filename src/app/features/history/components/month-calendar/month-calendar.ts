import { Component, computed, inject, signal } from '@angular/core';
import { CalendarDay, WEEK_LABELS } from '../../../../shared/models/progress.model';
import { ProgressService } from '../../../../shared/services/progress.service';
import { getDaysInMonth } from '../../../../shared/utils/calendar.utils';

@Component({
  selector: 'app-history-month-calendar',
  templateUrl: './month-calendar.html',
})
export class HistoryMonthCalendar {
  private readonly progress = inject(ProgressService);
  private readonly now = signal(new Date());

  protected readonly weekLabels = WEEK_LABELS;

  protected readonly monthLabel = computed(() => {
    return new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(this.now());
  });

  protected readonly monthDays = computed<CalendarDay[]>(() => {
    const today = this.now();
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
      days.push({ dateNum: d, state: this.progress.getDayState(day) });
    }

    return days;
  });
}
