import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Exercise } from '../../models/exercise.model';
import { AppButton } from '../button/button';
import { AppSheet, SheetActionsSlot, SheetSubtitleSlot, SheetTitleSlot } from '../sheet/sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-instructions-sheet',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetSubtitleSlot, SheetActionsSlot],
  templateUrl: './routine-instructions-sheet.html',
})
export class RoutineInstructionsSheet {
  readonly exercise = input<Exercise | null>(null);
  readonly open = input.required<boolean>();

  readonly closed = output<void>();

  protected readonly typeLabel = computed(() => {
    const ex = this.exercise();
    if (!ex) return '';
    return ex.type === 'duration' ? `${ex.durationSeconds} segundos` : `${ex.reps} repeticiones`;
  });

  protected close(): void {
    this.closed.emit();
  }
}
