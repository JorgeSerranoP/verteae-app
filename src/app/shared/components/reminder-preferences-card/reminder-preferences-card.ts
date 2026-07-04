import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TimePicker } from '../time-picker/time-picker';
import { Toggle } from '../toggle/toggle';

const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
const DAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const;

@Component({
  selector: 'app-reminder-preferences-card',
  imports: [Toggle, TimePicker],
  templateUrl: './reminder-preferences-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReminderPreferencesCard {
  readonly enabled = input.required<boolean>();
  readonly time = input.required<string>();
  readonly activeDays = input.required<boolean[]>();
  readonly showPermissionDenied = input<boolean>(false);
  readonly installHint = input<string | null>(null);

  readonly enabledChange = output<boolean>();
  readonly timeChange = output<string>();
  readonly dayToggle = output<number>();
  readonly installHintClick = output<void>();

  protected readonly dayLabels = DAY_LABELS;
  protected readonly dayNames = DAY_NAMES;
}
