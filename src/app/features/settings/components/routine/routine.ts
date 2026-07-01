import { Component, inject } from '@angular/core';
import { ReminderPreferencesCard } from '../../../../shared/components/reminder-preferences-card/reminder-preferences-card';
import { PushService } from '../../../../shared/services/push.service';
import { SettingsService } from '../../../../shared/services/settings.service';

@Component({
  selector: 'app-settings-routine',
  imports: [ReminderPreferencesCard],
  templateUrl: './routine.html',
})
export class SettingsRoutine {
  protected readonly settings = inject(SettingsService);
  protected readonly push = inject(PushService);

  protected async onRemindersToggle(enabled: boolean): Promise<void> {
    if (enabled) {
      this.settings.setRemindersEnabled(true);
      const result = await this.push.requestAndSubscribe();
      if (result !== 'granted') {
        this.settings.setRemindersEnabled(false);
      }
    } else {
      this.settings.setRemindersEnabled(false);
      await this.push.unsubscribe();
    }
  }

  protected onActiveDayToggle(index: number): void {
    this.settings.toggleDay(index);
  }
}
