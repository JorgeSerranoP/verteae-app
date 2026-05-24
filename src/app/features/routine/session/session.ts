import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressService } from '../../../shared/services/progress.service';
import { RoutineService } from '../../../shared/services/routine.service';
import { ExerciseStepper } from './components/exercise-stepper/exercise-stepper';
import { SessionSummary } from './components/session-summary/session-summary';

@Component({
  selector: 'app-routine-session',
  imports: [ExerciseStepper, SessionSummary],
  templateUrl: './session.html',
})
export class RoutineSession {
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly routineService = inject(RoutineService);

  protected readonly routine = this.routineService.routine;
  protected readonly weekCount = this.progress.completedThisWeek;
  protected readonly monthCount = this.progress.completedThisMonth;

  protected readonly showSummary = signal(false);
  protected readonly totalSeconds = signal(0);

  private readonly sessionStart = new Date();

  protected readonly estimatedMinutes = computed(() => {
    const exercises = this.routine().exercises;
    const totalSec = exercises.reduce((sum, e) => {
      if (e.type === 'duration') return sum + (e.durationSeconds ?? 30);
      return sum + (e.reps ?? 10) * 4; // ~4s per rep
    }, 0);
    return Math.ceil(totalSec / 60);
  });

  protected onAllCompleted(): void {
    const elapsed = Math.floor((new Date().getTime() - this.sessionStart.getTime()) / 1000);
    this.totalSeconds.set(elapsed);
    this.progress.markToday();
    this.showSummary.set(true);
  }

  protected onFinish(): void {
    this.router.navigate(['/routine']);
  }

  protected onExit(): void {
    this.router.navigate(['/routine']);
  }
}
