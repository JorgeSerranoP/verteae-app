import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
import { RoutineService } from '../../../../shared/services/routine.service';

@Component({
  selector: 'app-home-routine-card',
  imports: [AppButton],
  templateUrl: './routine-card.html',
})
export class HomeRoutineCard {
  private readonly router = inject(Router);
  private readonly routineService = inject(RoutineService);

  // TODO: connect to session state for real per-exercise progress
  protected readonly completedExercises = 0;
  protected readonly progressPercent = 0;
  protected readonly totalExercises = this.routineService.routine().exercises.length;

  protected navigate(): void {
    this.router.navigate(['/routine/session']);
  }
}
