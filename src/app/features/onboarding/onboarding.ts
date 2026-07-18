import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../shared/constants/app-routes.constants';
import { Goal } from '../../shared/models/user.model';
import { NotificationService } from '../../shared/services/notification.service';
import { PushService } from '../../shared/services/push.service';
import { SettingsService } from '../../shared/services/settings.service';
import { SupabaseService } from '../../shared/services/supabase.service';
import { UserService } from '../../shared/services/user.service';
import { OnboardingStepIntro } from './components/step-intro/step-intro';
import { OnboardingStepGoal } from './components/step-goal/step-goal';
import { OnboardingStepTimeOfDay } from './components/step-time-of-day/step-time-of-day';
import { OnboardingStepReminders } from './components/step-reminders/step-reminders';
import { OnboardingStepReady } from './components/step-ready/step-ready';
import {
  isOnboardingProgressStep,
  nextOnboardingStep,
  ONBOARDING_PROGRESS_STEPS,
  ONBOARDING_PROGRESS_TOTAL,
  onboardingProgressIndex,
  previousOnboardingStep,
  type OnboardingStep,
} from './onboarding.constants';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding',
  imports: [
    OnboardingStepIntro,
    OnboardingStepGoal,
    OnboardingStepTimeOfDay,
    OnboardingStepReminders,
    OnboardingStepReady,
  ],
  templateUrl: './onboarding.html',
})
export class Onboarding {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly settings = inject(SettingsService);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);
  private readonly push = inject(PushService);

  protected readonly currentStep = signal<OnboardingStep>('intro');
  protected readonly cloudSaveFailed = signal<boolean>(false);
  protected readonly isConfirming = signal<boolean>(false);

  protected readonly showProgress = computed(() => isOnboardingProgressStep(this.currentStep()));
  protected readonly progressIndex = computed(() => onboardingProgressIndex(this.currentStep()));
  protected readonly progressTotal = ONBOARDING_PROGRESS_TOTAL;
  protected readonly progressSteps = ONBOARDING_PROGRESS_STEPS;

  // Collected data — committed to services only on confirm()
  protected readonly selectedGoal = signal<Goal | null>(null);
  protected readonly reminderTime = signal<string>(this.settings.reminderTime());
  protected readonly remindersEnabled = signal<boolean>(this.settings.remindersEnabled());
  protected readonly activeDays = signal<boolean[]>([...this.settings.activeDays()]);

  protected advance(): void {
    this.currentStep.update((step) => nextOnboardingStep(step));
  }

  protected back(): void {
    this.currentStep.update((step) => previousOnboardingStep(step));
  }

  protected onGoalSelected(goal: Goal): void {
    this.selectedGoal.set(goal);
    this.advance();
  }

  protected onTimeOfDaySelected(time: string): void {
    this.reminderTime.set(time);
    this.advance();
  }

  protected onRemindersEnabledChange(enabled: boolean): void {
    this.remindersEnabled.set(enabled);
  }

  protected onReminderTimeChange(time: string): void {
    this.reminderTime.set(time);
  }

  protected onActiveDayToggle(index: number): void {
    this.activeDays.update((days) => days.map((day, i) => (i === index ? !day : day)));
  }

  protected async confirm(): Promise<void> {
    if (this.isConfirming()) return;

    this.isConfirming.set(true);

    try {
      this.commitLocalOnboardingState();

      const goal = this.selectedGoal();
      const { error } = await this.supabase.saveProfile({
        name: this.userService.name() || null,
        goal: goal ?? null,
        onboarding_completed: true,
      });

      if (error) {
        this.cloudSaveFailed.set(true);
        this.notifications.supabaseError(error);
        return;
      }

      this.cloudSaveFailed.set(false);
      await this.finishOnboarding();
    } finally {
      this.isConfirming.set(false);
    }
  }

  protected async continueLocal(): Promise<void> {
    if (this.isConfirming()) return;

    this.isConfirming.set(true);

    try {
      await this.finishOnboarding();
    } finally {
      this.isConfirming.set(false);
    }
  }

  private commitLocalOnboardingState(): void {
    const goal = this.selectedGoal();
    if (goal) {
      this.userService.setGoal(goal);
    }
    this.settings.setRemindersEnabled(this.remindersEnabled());
    this.settings.setReminderTime(this.reminderTime());
    this.settings.setActiveDays(this.activeDays());
    this.userService.completeOnboarding();
  }

  private async finishOnboarding(): Promise<void> {
    if (this.remindersEnabled()) {
      const result = await this.push.requestAndSubscribe();
      if (result !== 'granted') {
        this.settings.setRemindersEnabled(false);
      }
    }

    await this.router.navigateByUrl(APP_ROUTES.home);
  }
}
