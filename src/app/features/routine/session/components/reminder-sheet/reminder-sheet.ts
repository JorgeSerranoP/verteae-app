import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppButton } from '../../../../../shared/components/button/button';
import {
  AppSheet,
  SheetActionsSlot,
  SheetSubtitleSlot,
  SheetTitleSlot,
} from '../../../../../shared/components/sheet/sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-reminder-sheet',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetSubtitleSlot, SheetActionsSlot],
  templateUrl: './reminder-sheet.html',
})
export class RoutineSessionReminderSheet {
  readonly open = input.required<boolean>();
  readonly reminderTime = input.required<string>();
  readonly busy = input(false);

  readonly accepted = output<void>();
  readonly declined = output<void>();

  protected readonly timeLabel = computed(() => {
    const [hours = '00', minutes = '00'] = this.reminderTime().split(':');
    return `${Number(hours)}:${minutes}`;
  });
}
