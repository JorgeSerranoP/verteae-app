import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Routine as RoutineModel } from '../../shared/models/exercise.model';
import { RoutineService } from '../../shared/services/routine.service';
import { RoutineTile } from './components/routine-tile/routine-tile';

@Component({
  selector: 'app-routine',
  imports: [PageHeader, RoutineTile],
  templateUrl: './routine.html',
})
export class Routine {
  private readonly routineService = inject(RoutineService);
  private readonly router = inject(Router);

  protected readonly routinesByFocus = this.routineService.routinesByFocus;
  protected readonly recommendedRoutine = this.routineService.recommendedRoutine;

  protected onSelect(routine: RoutineModel): void {
    this.routineService.selectRoutine(routine.id);
    this.router.navigate(['/routine/session']);
  }

  protected isRecommended(routine: RoutineModel): boolean {
    return routine.id === this.recommendedRoutine().id;
  }
}
