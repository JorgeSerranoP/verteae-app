import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressService } from '../../../shared/services/progress.service';
import { RoutineService } from '../../../shared/services/routine.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { toDateKey } from '../../../shared/utils/calendar.utils';
import { getEstimatedMinutes } from '../../../shared/utils/exercise.utils';
import { RoutineSessionExerciseStepper } from './components/exercise-stepper/exercise-stepper';
import { RoutineSessionSummary } from './components/session-summary/session-summary';

@Component({
  selector: 'app-routine-session',
  imports: [RoutineSessionExerciseStepper, RoutineSessionSummary],
  templateUrl: './session.html',
})
export class RoutineSession {
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly routineService = inject(RoutineService);
  private readonly supabase = inject(SupabaseService);

  protected readonly routine = this.routineService.routine;
  protected readonly weekCount = this.progress.completedThisWeek;
  protected readonly monthCount = this.progress.completedThisMonth;

  protected readonly showSummary = signal(false);
  protected readonly totalSeconds = signal(0);

  private readonly sessionStart = new Date();

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected onAllCompleted(): void {
    const elapsed = Math.floor((new Date().getTime() - this.sessionStart.getTime()) / 1000);
    this.totalSeconds.set(elapsed);

    const today = toDateKey(new Date());
    this.progress.markSession(today, elapsed);
    this.supabase.saveSession({
      date: today,
      routineId: this.routine().id,
      durationSeconds: elapsed,
    });

    this.showSummary.set(true);
  }

  protected onFinish(): void {
    this.router.navigate(['/home']);
  }

  protected onViewProgress(): void {
    this.router.navigate(['/history']);
  }

  protected onExit(): void {
    this.router.navigate(['/home']);
  }
}
