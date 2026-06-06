import { Component, inject } from '@angular/core';
import { TimePicker } from '../../../../shared/components/time-picker/time-picker';
import { Toggle } from '../../../../shared/components/toggle/toggle';
import { Difficulty, SettingsService } from '../../../../shared/services/settings.service';
import { PushService } from '../../../../shared/services/push.service';

const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
// const DURATIONS = [10, 15, 20, 30] as const;

// interface DifficultyOption {
//   value: Difficulty;
//   label: string;
// }

@Component({
  selector: 'app-settings-routine',
  imports: [Toggle, TimePicker],
  templateUrl: './routine.html',
})
export class SettingsRoutine {
  protected readonly settings = inject(SettingsService);
  protected readonly push = inject(PushService);

  protected readonly dayLabels = DAY_LABELS;
  // protected readonly durations = DURATIONS;
  // protected readonly difficultyOptions: DifficultyOption[] = [
  //   { value: 'easy', label: 'Suave' },
  //   { value: 'medium', label: 'Moderado' },
  //   { value: 'hard', label: 'Intenso' },
  // ];

  protected onRemindersToggle(enabled: boolean): void {
    this.settings.setRemindersEnabled(enabled);
    if (enabled) {
      this.push.requestAndSubscribe();
    } else {
      this.push.unsubscribe();
    }
  }
}
