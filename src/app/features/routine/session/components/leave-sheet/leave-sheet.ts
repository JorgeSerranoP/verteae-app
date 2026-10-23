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
  selector: 'app-routine-session-leave-sheet',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetSubtitleSlot, SheetActionsSlot],
  templateUrl: './leave-sheet.html',
})
export class RoutineSessionLeaveSheet {
  readonly open = input.required<boolean>();
  readonly completedCount = input.required<number>();
  readonly totalCount = input.required<number>();

  readonly saved = output<void>();
  readonly continued = output<void>();
  readonly discarded = output<void>();

  protected readonly progressLabel = computed(() => {
    const total = this.totalCount();
    const noun = total === 1 ? 'ejercicio' : 'ejercicios';
    return `Has completado ${this.completedCount()} de ${total} ${noun}.`;
  });
}
