import { Component, input, output } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { ReminderPreferencesCard } from '../../../../shared/components/reminder-preferences-card/reminder-preferences-card';

@Component({
  selector: 'app-onboarding-step-reminders',
  imports: [ReminderPreferencesCard, AppButton],
  templateUrl: './step-reminders.html',
})
export class OnboardingStepReminders {
  readonly remindersEnabled = input.required<boolean>();
  readonly reminderTime = input.required<string>();
  readonly activeDays = input.required<boolean[]>();

  readonly enabledChange = output<boolean>();
  readonly timeChange = output<string>();
  readonly dayToggle = output<number>();
  readonly next = output<void>();
}
