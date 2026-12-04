import {
  Component,
  computed,
  inject,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { InstallService } from '../../../shared/services/install.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { PosthogService } from '../../../shared/services/posthog.service';
import { ProgressService } from '../../../shared/services/progress.service';
import { PushService } from '../../../shared/services/push.service';
import { RoutineService } from '../../../shared/services/routine.service';
import { SettingsService } from '../../../shared/services/settings.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { UserService } from '../../../shared/services/user.service';
import { toDateKey } from '../../../shared/utils/calendar.utils';
import {
  RoutineSessionExerciseStepper,
  type SessionOutcome,
} from './components/exercise-stepper/exercise-stepper';
import { RoutineSessionLeaveSheet } from './components/leave-sheet/leave-sheet';
import { RoutineSessionReminderSheet } from './components/reminder-sheet/reminder-sheet';
import { RoutineSessionSummary } from './components/session-summary/session-summary';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session',
  imports: [
    RoutineSessionExerciseStepper,
    RoutineSessionLeaveSheet,
    RoutineSessionReminderSheet,
    RoutineSessionSummary,
  ],
  templateUrl: './session.html',
})
export class RoutineSession {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly progress = inject(ProgressService);
  private readonly install = inject(InstallService);
  private readonly routineService = inject(RoutineService);
  private readonly settings = inject(SettingsService);
  private readonly push = inject(PushService);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);
  private readonly posthog = inject(PosthogService);
  private readonly user = inject(UserService);
  private readonly stepper = viewChild(RoutineSessionExerciseStepper);

  protected readonly routine = this.routineService.routine;
  protected readonly reminderTime = this.settings.reminderTime;
  protected readonly summaryEnterClass = computed(() =>
    this.settings.animationsReduced() ? undefined : 'animate-fade-in',
  );

  protected readonly showSummary = signal(false);
  protected readonly completedExercises = signal(0);
  protected readonly totalSeconds = signal(0);
  protected readonly syncFailed = signal(false);
  protected readonly reminderSheetOpen = signal(false);
  protected readonly reminderBusy = signal(false);
  protected readonly leaveSheetOpen = signal(false);
  protected readonly leaveCompletedCount = signal(0);

  private readonly sessionStart = new Date();
  private offerReminders = false;
  private pendingNav: string | null = null;
  private savePromise: Promise<void> | null = null;
  private discarding = false;
  private leaveGate: Promise<boolean> | null = null;
  private leaveResolver: ((allow: boolean) => void) | null = null;

  canLeave(): boolean | Promise<boolean> {
    if (this.showSummary() || this.discarding) return true;
    const earned = this.stepper()?.completedExerciseCount() ?? 0;
    if (earned < 1) return true;
    this.openLeaveSheet();
    this.leaveGate ??= new Promise((resolve) => {
      this.leaveResolver = resolve;
    });
    return this.leaveGate;
  }

  protected onLeaveRequested(): void {
    if (this.showSummary() || this.discarding) return;
    const earned = this.stepper()?.completedExerciseCount() ?? 0;
    if (earned < 1) {
      this.location.back();
      return;
    }
    this.openLeaveSheet();
  }

  protected onSessionEnded(result: SessionOutcome): void {
    if (this.savePromise || this.showSummary() || this.discarding) return;
    if (result.completedCount < 1) return;
    this.settleLeave(false);
    void this.persist(result.completedCount);
  }

  protected onLeaveSaved(): void {
    if (!this.leaveSheetOpen()) return;
    const earned = this.stepper()?.completedExerciseCount() ?? this.leaveCompletedCount();
    this.settleLeave(false);
    void this.persist(earned);
  }

  protected onLeaveContinued(): void {
    if (!this.leaveSheetOpen()) return;
    this.settleLeave(false);
  }

  protected onLeaveDiscarded(): void {
    if (!this.leaveSheetOpen() || this.discarding) return;
    const completedCount = this.stepper()?.completedExerciseCount() ?? this.leaveCompletedCount();
    if (completedCount >= 1) {
      this.captureSessionDiscarded(completedCount);
    }
    const navigationPending = this.leaveResolver !== null;
    this.discarding = true;
    this.settleLeave(true);
    if (!navigationPending) this.location.back();
  }

  private persist(completedCount: number): Promise<void> {
    if (completedCount < 1) return Promise.resolve();
    this.savePromise ??= this.writeSession(completedCount);
    return this.savePromise;
  }

  private async writeSession(completedCount: number): Promise<void> {
    const elapsed = Math.floor((new Date().getTime() - this.sessionStart.getTime()) / 1000);
    this.totalSeconds.set(elapsed);
    this.completedExercises.set(completedCount);

    const today = toDateKey(new Date());
    const isFirst = this.progress.completedDates().size === 0;
    this.offerReminders = isFirst && !this.settings.remindersEnabled();
    const durationSeconds = Math.max(elapsed, this.progress.storedDuration(today));
    this.progress.markSession(today, durationSeconds);
    this.captureSessionCompleted(isFirst, completedCount, elapsed);
    if (isFirst) this.install.markFirstSessionPending();

    this.showSummary.set(true);

    const { error } = await this.supabase.saveSession({
      date: today,
      routineId: this.routine().id,
      durationSeconds,
    });

    if (error) {
      this.syncFailed.set(true);
      this.notifications.supabaseError(error);
    } else {
      this.syncFailed.set(false);
    }
  }

  private captureSessionCompleted(isFirst: boolean, completedCount: number, elapsed: number): void {
    const measured = {
      is_first: isFirst,
      routine_id: this.routine().id,
      completed_count: completedCount,
      exercise_total: this.routine().exercises.length,
      duration_seconds: elapsed,
    };
    const goal = this.user.goal();
    if (!goal) {
      this.posthog.capture('session_completed', measured);
      return;
    }
    this.posthog.capture('session_completed', { ...measured, goal });
  }

  private captureSessionDiscarded(completedCount: number): void {
    const measured = {
      routine_id: this.routine().id,
      completed_count: completedCount,
      exercise_total: this.routine().exercises.length,
    };
    const goal = this.user.goal();
    if (!goal) {
      this.posthog.capture('session_discarded', measured);
      return;
    }
    this.posthog.capture('session_discarded', { ...measured, goal });
  }

  private openLeaveSheet(): void {
    if (this.leaveSheetOpen()) return;
    this.leaveCompletedCount.set(this.stepper()?.completedExerciseCount() ?? 0);
    this.leaveSheetOpen.set(true);
  }

  private settleLeave(allow: boolean): void {
    this.leaveSheetOpen.set(false);
    const resolve = this.leaveResolver;
    this.leaveResolver = null;
    this.leaveGate = null;
    resolve?.(allow);
  }

  protected onFinish(): void {
    this.leaveSummary(APP_ROUTES.home);
  }

  protected onViewProgress(): void {
    this.leaveSummary(APP_ROUTES.history);
  }

  protected async onRemindersAccepted(): Promise<void> {
    if (this.reminderBusy()) return;

    this.reminderBusy.set(true);
    try {
      this.settings.setRemindersEnabled(true);
      const result = await this.push.requestAndSubscribe();
      if (result === 'granted') {
        this.posthog.capture('reminders_enabled', {
          source: 'session_summary',
          active_day_count: this.settings.activeDays().filter((day) => day).length,
          reminder_time: this.settings.reminderTime(),
        });
      } else if (result === 'denied') {
        this.settings.setRemindersEnabled(false);
        this.posthog.capture('reminders_declined', {
          source: 'session_summary',
          reason: 'permission_denied',
        });
      } else {
        this.settings.setRemindersEnabled(false);
        this.posthog.capture('reminders_declined', {
          source: 'session_summary',
          reason: 'unsupported',
        });
      }
      this.closeReminderSheetAndLeave();
    } finally {
      this.reminderBusy.set(false);
    }
  }

  protected onRemindersDeclined(): void {
    if (this.reminderBusy() || !this.reminderSheetOpen()) return;
    this.posthog.capture('reminders_declined', {
      source: 'session_summary',
      reason: 'dismissed',
    });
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
