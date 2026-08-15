import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { InstallService } from '../../../shared/services/install.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { ProgressService } from '../../../shared/services/progress.service';
import { PushService } from '../../../shared/services/push.service';
import { RoutineService } from '../../../shared/services/routine.service';
import { SettingsService } from '../../../shared/services/settings.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { toDateKey } from '../../../shared/utils/calendar.utils';
import { getEstimatedMinutes } from '../../../shared/utils/exercise.utils';
import { RoutineSessionExerciseStepper } from './components/exercise-stepper/exercise-stepper';
import { RoutineSessionReminderSheet } from './components/reminder-sheet/reminder-sheet';
import { RoutineSessionSummary } from './components/session-summary/session-summary';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session',
  imports: [RoutineSessionExerciseStepper, RoutineSessionReminderSheet, RoutineSessionSummary],
  templateUrl: './session.html',
})
export class RoutineSession {
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly install = inject(InstallService);
  private readonly routineService = inject(RoutineService);
  private readonly settings = inject(SettingsService);
  private readonly push = inject(PushService);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routine = this.routineService.routine;
  protected readonly weekCount = this.progress.completedThisWeek;
  protected readonly monthCount = this.progress.completedThisMonth;
  protected readonly reminderTime = this.settings.reminderTime;

  protected readonly showSummary = signal(false);
  protected readonly totalSeconds = signal(0);
  protected readonly syncFailed = signal(false);
  protected readonly reminderSheetOpen = signal(false);
  protected readonly reminderBusy = signal(false);

  private readonly sessionStart = new Date();
  private offerReminders = false;
  private pendingNav: string | null = null;

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected async onAllCompleted(): Promise<void> {
    const elapsed = Math.floor((new Date().getTime() - this.sessionStart.getTime()) / 1000);
    this.totalSeconds.set(elapsed);

    const today = toDateKey(new Date());
    const isFirst = this.progress.completedDates().size === 0;
    this.offerReminders = isFirst && !this.settings.remindersEnabled();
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
    this.leaveSummary(APP_ROUTES.home);
  }

  protected onViewProgress(): void {
    this.leaveSummary(APP_ROUTES.history);
  }

  protected onExit(): void {
    void this.router.navigateByUrl(APP_ROUTES.home);
  }

  protected async onRemindersAccepted(): Promise<void> {
    if (this.reminderBusy()) return;

    this.reminderBusy.set(true);
    try {
      this.settings.setRemindersEnabled(true);
      const result = await this.push.requestAndSubscribe();
      if (result !== 'granted') {
        this.settings.setRemindersEnabled(false);
      }
      this.closeReminderSheetAndLeave();
    } finally {
      this.reminderBusy.set(false);
    }
  }

  protected onRemindersDeclined(): void {
    if (this.reminderBusy() || !this.reminderSheetOpen()) return;
    this.closeReminderSheetAndLeave();
  }

  private leaveSummary(url: string): void {
    if (this.offerReminders) {
      this.pendingNav = url;
      this.reminderSheetOpen.set(true);
      return;
    }

    void this.router.navigateByUrl(url);
  }

  private closeReminderSheetAndLeave(): void {
    this.offerReminders = false;
    this.reminderSheetOpen.set(false);
    const url = this.pendingNav ?? APP_ROUTES.home;
    this.pendingNav = null;
    void this.router.navigateByUrl(url);
  }
}
