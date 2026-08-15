import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { RoutineService } from '../../shared/services/routine.service';
import { RoutineTile } from './components/routine-tile/routine-tile';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine',
  imports: [PageHeader, RoutineTile],
  templateUrl: './routine.html',
})
export class Routine {
  private readonly routineService = inject(RoutineService);

  protected readonly routinesByFocus = this.routineService.routinesByFocus;
  protected readonly recommendedRoutine = this.routineService.recommendedRoutine;
  protected readonly selectedRoutine = this.routineService.routine;
}
