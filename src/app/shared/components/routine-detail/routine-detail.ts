import { Component, computed, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { ROUTINE_SETTING_HINTS, type Routine } from '../../models/routine.model';
import type { Exercise } from '../../models/exercise.model';
import { getExerciseDose } from '../../utils/exercise.utils';
import { RoutineInstructionsSheet } from '../routine-instructions-sheet/routine-instructions-sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-detail',
  imports: [RoutineInstructionsSheet],
  templateUrl: './routine-detail.html',
  host: { class: 'flex flex-col gap-8' },
})
export class RoutineDetail {
  readonly routine = input.required<Routine>();

  protected readonly inspected = signal<Exercise | null>(null);
  protected readonly sheetOpen = signal(false);

  protected readonly settingHint = computed(() => ROUTINE_SETTING_HINTS[this.routine().setting]);

  protected readonly items = computed(() =>
    this.routine().exercises.map((exercise, index) => ({
      exercise,
      dose: getExerciseDose(exercise),
      ordinal: String(index + 1).padStart(2, '0'),
    })),
  );

  protected openExercise(exercise: Exercise): void {
    this.inspected.set(exercise);
    this.sheetOpen.set(true);
  }

  protected closeExercise(): void {
    this.sheetOpen.set(false);
  }
}
