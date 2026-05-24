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

  protected readonly routines = this.routineService.routines;

  protected onSelect(routine: RoutineModel): void {
    this.routineService.selectRoutine(routine.id);
    this.router.navigate(['/routine/session']);
  }
}
