import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Goal } from '../../shared/models/user.model';
import { SettingsService } from '../../shared/services/settings.service';
import { SupabaseService } from '../../shared/services/supabase.service';
import { UserService } from '../../shared/services/user.service';
import { OnboardingStepIntro } from './components/step-intro/step-intro';
import { OnboardingStepGoal } from './components/step-goal/step-goal';
import { OnboardingStepTimeOfDay } from './components/step-time-of-day/step-time-of-day';
import { OnboardingStepReminders } from './components/step-reminders/step-reminders';
import { OnboardingStepReady } from './components/step-ready/step-ready';

@Component({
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

  protected readonly currentStep = signal<number>(0);

  // Collected data — committed to services only on confirm()
  protected readonly selectedGoal = signal<Goal | null>(null);
  protected readonly reminderTime = signal<string>(this.settings.reminderTime());
  protected readonly remindersEnabled = signal<boolean>(this.settings.remindersEnabled());
  protected readonly activeDays = signal<boolean[]>([...this.settings.activeDays()]);

  protected advance(): void {
    this.currentStep.update((s) => s + 1);
  }

  protected back(): void {
    this.currentStep.update((s) => Math.max(0, s - 1));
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

  protected confirm(): void {
    const goal = this.selectedGoal();
    if (goal) {
      this.userService.setGoal(goal);
    }
    this.settings.setRemindersEnabled(this.remindersEnabled());
    this.settings.setReminderTime(this.reminderTime());
    this.settings.setActiveDays(this.activeDays());
    this.userService.completeOnboarding();

    this.supabase.saveProfile({ goal: goal ?? null, onboarding_completed: true });

    this.router.navigateByUrl('/home');
  }
}
