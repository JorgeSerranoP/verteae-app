import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { InstallService } from '../../../shared/services/install.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { ProgressService } from '../../../shared/services/progress.service';
import { RoutineService } from '../../../shared/services/routine.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { toDateKey } from '../../../shared/utils/calendar.utils';
import { getEstimatedMinutes } from '../../../shared/utils/exercise.utils';
import { RoutineSessionExerciseStepper } from './components/exercise-stepper/exercise-stepper';
import { RoutineSessionSummary } from './components/session-summary/session-summary';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session',
  imports: [RoutineSessionExerciseStepper, RoutineSessionSummary],
  templateUrl: './session.html',
})
export class RoutineSession {
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly install = inject(InstallService);
  private readonly routineService = inject(RoutineService);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routine = this.routineService.routine;
  protected readonly weekCount = this.progress.completedThisWeek;
  protected readonly monthCount = this.progress.completedThisMonth;

  protected readonly showSummary = signal(false);
  protected readonly totalSeconds = signal(0);
  protected readonly syncFailed = signal(false);

  private readonly sessionStart = new Date();

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected async onAllCompleted(): Promise<void> {
    const elapsed = Math.floor((new Date().getTime() - this.sessionStart.getTime()) / 1000);
    this.totalSeconds.set(elapsed);

    const today = toDateKey(new Date());
    const isFirst = this.progress.completedDates().size === 0;
    this.progress.markSession(today, elapsed);
    if (isFirst) this.install.markFirstSessionPending();

    const { error } = await this.supabase.saveSession({
      date: today,
      routineId: this.routine().id,
      durationSeconds: elapsed,
    });

    if (error) {
      this.syncFailed.set(true);
      this.notifications.supabaseError(error);
    } else {
      this.syncFailed.set(false);
    }

    this.showSummary.set(true);
  }

  protected onFinish(): void {
    void this.router.navigateByUrl(APP_ROUTES.home);
  }

  protected onViewProgress(): void {
    void this.router.navigateByUrl(APP_ROUTES.history);
  }

  protected onExit(): void {
    void this.router.navigateByUrl(APP_ROUTES.home);
  }
}
