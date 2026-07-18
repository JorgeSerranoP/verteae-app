import { Component, computed, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { ReminderPreferencesCard } from '../../../../shared/components/reminder-preferences-card/reminder-preferences-card';
import { InstallService } from '../../../../shared/services/install.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-reminders',
  imports: [ReminderPreferencesCard, AppButton],
  templateUrl: './step-reminders.html',
})
export class OnboardingStepReminders {
  private readonly install = inject(InstallService);

  readonly remindersEnabled = input.required<boolean>();
  readonly reminderTime = input.required<string>();
  readonly activeDays = input.required<boolean[]>();

  readonly enabledChange = output<boolean>();
  readonly timeChange = output<string>();
  readonly dayToggle = output<number>();
  readonly next = output<void>();

  protected readonly installHint = computed(() =>
    this.remindersEnabled() ? this.install.reminderInstallHint() : null,
  );

  protected async onInstallHintClick(): Promise<void> {
    await this.install.handleInstallAction();
  }
}
