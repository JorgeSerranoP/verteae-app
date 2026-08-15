import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
import { APP_ROUTES, routinePreviewPath } from '../../../../shared/constants/app-routes.constants';
import { ProgressService } from '../../../../shared/services/progress.service';
import { RoutineService } from '../../../../shared/services/routine.service';
import { getEstimatedMinutes } from '../../../../shared/utils/exercise.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-routine-card',
  imports: [AppButton, RouterLink],
  templateUrl: './routine-card.html',
})
export class HomeRoutineCard {
  private readonly router = inject(Router);
  private readonly routineService = inject(RoutineService);
  private readonly progress = inject(ProgressService);

  protected readonly routes = APP_ROUTES;
  /** User's current pick (defaults to the recommendation). */
  protected readonly routine = this.routineService.routine;
  protected readonly recommendedRoutine = this.routineService.recommendedRoutine;

  protected readonly isRecommended = computed(
    () => this.routine().id === this.recommendedRoutine().id,
  );

  protected readonly doneToday = computed(() => this.progress.isDayComplete(new Date()));

  protected readonly totalExercises = computed(() => this.routine().exercises.length);

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected readonly progressPercent = computed(() => (this.doneToday() ? 100 : 0));

  protected readonly ctaLabel = computed(() =>
    this.doneToday() ? 'Repetir rutina' : 'Comenzar rutina',
  );

  protected useRecommended(): void {
    this.routineService.selectRoutine(this.recommendedRoutine().id);
  }

  protected startRoutine(): void {
    void this.router.navigateByUrl(routinePreviewPath(this.routine().id), {
      state: { from: 'home' },
    });
  }
}
