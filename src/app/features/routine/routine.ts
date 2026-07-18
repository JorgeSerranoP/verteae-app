import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Routine as RoutineModel } from '../../shared/models/routine.model';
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

  protected onSelect(routine: RoutineModel): void {
    this.routineService.selectRoutine(routine.id);
  }

  protected isRecommended(routine: RoutineModel): boolean {
    return routine.id === this.recommendedRoutine().id;
  }
}
