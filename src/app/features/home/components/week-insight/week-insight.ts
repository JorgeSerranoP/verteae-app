import { Component, inject } from '@angular/core';
import { ProgressService } from '../../../../shared/services/progress.service';

@Component({
  selector: 'app-home-week-insight',
  templateUrl: './week-insight.html',
})
export class HomeWeekInsight {
  private readonly progress = inject(ProgressService);

  protected readonly minutes = this.progress.minutesThisWeek;
}
