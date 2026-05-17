import { Component, input, output } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { Toggle } from '../../../../shared/components/toggle/toggle';
import { TimePicker } from '../../../../shared/components/time-picker/time-picker';

@Component({
  selector: 'app-onboarding-step-reminders',
  imports: [Toggle, TimePicker, AppButton],
  templateUrl: './step-reminders.html',
})
export class OnboardingStepReminders {
  readonly remindersEnabled = input.required<boolean>();
  readonly reminderTime = input.required<string>();

  readonly enabledChange = output<boolean>();
  readonly timeChange = output<string>();
  readonly next = output<void>();
}
