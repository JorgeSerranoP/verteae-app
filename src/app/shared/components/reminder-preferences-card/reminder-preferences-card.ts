import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { WEEKDAY_LABELS, WEEKDAY_NAMES } from '../../constants/calendar.constants';
import { TimePicker } from '../time-picker/time-picker';
import { Toggle } from '../toggle/toggle';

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

  protected readonly dayLabels = WEEKDAY_LABELS;
  protected readonly dayNames = WEEKDAY_NAMES;
}
