import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { ProgressService } from '../../../../shared/services/progress.service';
import { StatCard } from '../../../../shared/components/stat-card/stat-card';
import { getDaysInMonth } from '../../../../shared/utils/calendar.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-history-stats',
  imports: [StatCard],
  templateUrl: './stats.html',
})
export class HistoryStats {
  private readonly progress = inject(ProgressService);

  protected readonly totalDaysThisWeek = 7;
  protected readonly totalDaysThisMonth = computed(() => getDaysInMonth(new Date()));

  protected readonly daysThisWeek = this.progress.completedThisWeek;
  protected readonly daysThisMonth = this.progress.completedThisMonth;
}
