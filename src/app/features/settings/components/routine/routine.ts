import { Component, inject } from '@angular/core';
import { ReminderPreferencesCard } from '../../../../shared/components/reminder-preferences-card/reminder-preferences-card';
import { SettingsService } from '../../../../shared/services/settings.service';
import { PushService } from '../../../../shared/services/push.service';

@Component({
  selector: 'app-settings-routine',
  imports: [ReminderPreferencesCard],
  templateUrl: './routine.html',
})
export class SettingsRoutine {
  protected readonly settings = inject(SettingsService);
  protected readonly push = inject(PushService);

  protected onRemindersToggle(enabled: boolean): void {
    this.settings.setRemindersEnabled(enabled);
    if (enabled) {
      this.push.requestAndSubscribe();
    } else {
      this.push.unsubscribe();
    }
  }

  protected onActiveDayToggle(index: number): void {
    this.settings.toggleDay(index);
  }
}
