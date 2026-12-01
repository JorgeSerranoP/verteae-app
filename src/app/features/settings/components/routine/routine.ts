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
    if (enabled) {
      this.settings.setRemindersEnabled(true);
      const result = await this.push.requestAndSubscribe();
      if (result === 'granted') {
        this.posthog.capture('reminders_enabled', { source: 'settings' });
      } else {
        this.settings.setRemindersEnabled(false);
      }
    } else {
      this.settings.setRemindersEnabled(false);
      await this.push.unsubscribe();
    }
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
