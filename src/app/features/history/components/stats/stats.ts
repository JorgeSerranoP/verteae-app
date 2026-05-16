import { Component, inject } from '@angular/core';
import { ProgressService } from '../../../../shared/services/progress.service';

@Component({
  selector: 'app-history-stats',
  templateUrl: './stats.html',
})
export class HistoryStats {
  private readonly progress = inject(ProgressService);

  protected readonly totalDaysThisWeek = 7;
  protected readonly totalDaysThisMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0,
  ).getDate();

  protected readonly daysThisWeek = this.progress.completedThisWeek;
  protected readonly daysThisMonth = this.progress.completedThisMonth;
}
