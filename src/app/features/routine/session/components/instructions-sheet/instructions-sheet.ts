import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../../shared/components/button/button';
import {
  AppSheet,
  SheetActionsSlot,
  SheetSubtitleSlot,
  SheetTitleSlot,
} from '../../../../../shared/components/sheet/sheet';
import { Exercise } from '../../../../../shared/models/exercise.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-instructions-sheet',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetSubtitleSlot, SheetActionsSlot],
  templateUrl: './instructions-sheet.html',
})
export class RoutineSessionInstructionsSheet {
  readonly exercise = input<Exercise | null>(null);
  readonly open = input<boolean>(false);

  readonly closed = output<void>();

  protected readonly initials = computed(() => {
    const name = this.exercise()?.name ?? '';
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  });

  protected readonly typeLabel = computed(() => {
    const ex = this.exercise();
    if (!ex) return '';
    return ex.type === 'duration' ? `${ex.durationSeconds} segundos` : `${ex.reps} repeticiones`;
  });

  protected close(): void {
    this.closed.emit();
  }
}
