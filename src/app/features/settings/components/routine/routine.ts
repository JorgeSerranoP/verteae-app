import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { ReminderPreferencesCard } from '../../../../shared/components/reminder-preferences-card/reminder-preferences-card';
import { InstallService } from '../../../../shared/services/install.service';
import { PosthogService } from '../../../../shared/services/posthog.service';
import { PushService } from '../../../../shared/services/push.service';
import { RoutineService } from '../../../../shared/services/routine.service';
import { SettingsService } from '../../../../shared/services/settings.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-routine',
  imports: [ReminderPreferencesCard],
  templateUrl: './routine.html',
})
export class SettingsRoutine {
  protected readonly settings = inject(SettingsService);
  protected readonly push = inject(PushService);
  protected readonly install = inject(InstallService);
  private readonly routines = inject(RoutineService);
  private readonly posthog = inject(PosthogService);

  protected readonly installHint = computed(() =>
    this.settings.remindersEnabled() ? this.install.reminderInstallHint() : null,
  );

  protected async onRemindersToggle(enabled: boolean): Promise<void> {
    if (!enabled) {
      this.settings.setRemindersEnabled(false);
      this.posthog.capture('reminders_declined', { source: 'settings', reason: 'turned_off' });
      await this.push.unsubscribe();
      return;
    }

    this.settings.setRemindersEnabled(true);
    const result = await this.push.requestAndSubscribe();
    if (result === 'granted') {
      this.posthog.capture('reminders_enabled', {
        source: 'settings',
        active_day_count: this.settings.activeDays().filter((day) => day).length,
        reminder_time: this.settings.reminderTime(),
      });
      return;
    }

    this.settings.setRemindersEnabled(false);
    if (result === 'denied') {
      this.posthog.capture('reminders_declined', {
        source: 'settings',
        reason: 'permission_denied',
      });
      return;
    }

    this.posthog.capture('reminders_declined', { source: 'settings', reason: 'unsupported' });
  }

  protected onTimeChange(time: string): void {
    this.settings.setReminderTime(time);
    this.routines.applyRecommendation();
  }

  protected onActiveDayToggle(index: number): void {
    this.settings.toggleDay(index);
  }

  protected async onInstallHintClick(): Promise<void> {
    await this.install.handleInstallAction();
  }
}
