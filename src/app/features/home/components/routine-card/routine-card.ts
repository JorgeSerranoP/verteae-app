import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
import { ProgressService } from '../../../../shared/services/progress.service';
import { RoutineService } from '../../../../shared/services/routine.service';
import { getEstimatedMinutes } from '../../../../shared/utils/exercise.utils';

@Component({
  selector: 'app-home-routine-card',
  imports: [AppButton],
  templateUrl: './routine-card.html',
})
export class HomeRoutineCard {
  private readonly router = inject(Router);
  private readonly routineService = inject(RoutineService);
  private readonly progress = inject(ProgressService);

  protected readonly routine = this.routineService.recommendedRoutine;

  protected readonly doneToday = computed(() => this.progress.isDayComplete(new Date()));

  protected readonly totalExercises = computed(() => this.routine().exercises.length);

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected readonly progressPercent = computed(() => (this.doneToday() ? 100 : 0));

  protected readonly ctaLabel = computed(() =>
    this.doneToday() ? 'Repetir rutina' : 'Comenzar rutina',
  );

  protected navigate(): void {
    this.routineService.selectRoutine(this.routine().id);
    this.router.navigate(['/routine/session']);
  }

  protected changeRoutine(): void {
    this.router.navigate(['/routine']);
  }
}
