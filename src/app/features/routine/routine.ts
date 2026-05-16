import { Component, inject } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { ProgressService } from '../../shared/services/progress.service';

@Component({
  selector: 'app-routine',
  imports: [PageHeader],
  templateUrl: './routine.html',
})
export class Routine {
  private readonly progress = inject(ProgressService);

  protected markComplete(): void {
    this.progress.markToday();
  }
}
