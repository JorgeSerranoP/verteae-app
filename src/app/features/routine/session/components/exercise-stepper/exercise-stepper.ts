import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Exercise, TileState } from '../../../../../shared/models/exercise.model';
import { RoutineSessionExerciseTile } from '../exercise-tile/exercise-tile';
import { RoutineSessionInstructionsSheet } from '../instructions-sheet/instructions-sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-stepper',
  imports: [RoutineSessionExerciseTile, RoutineSessionInstructionsSheet],
  templateUrl: './exercise-stepper.html',
})
export class RoutineSessionExerciseStepper {
  readonly exercises = input.required<Exercise[]>();

  readonly allCompleted = output<void>();

  protected readonly activeIndex = signal(0);
  protected readonly completedIds = signal<ReadonlySet<string>>(new Set());
  protected readonly sheetExercise = signal<Exercise | null>(null);

  protected readonly completedCount = computed(() => this.completedIds().size);
  protected readonly progressPercent = computed(
    () => (this.completedIds().size / (this.exercises().length || 1)) * 100,
  );

  protected getState(index: number): TileState {
    const exercise = this.exercises()[index];
    if (!exercise) return 'pending';
    if (this.completedIds().has(exercise.id)) return 'completed';
    if (index === this.activeIndex()) return 'active';
    return 'pending';
  }

  protected markComplete(exerciseId: string): void {
    const exercises = this.exercises();
    const newCompleted = new Set(this.completedIds());
    newCompleted.add(exerciseId);
    this.completedIds.set(newCompleted);

    if (newCompleted.size === exercises.length) {
      this.allCompleted.emit();
      return;
    }

    // Advance to next incomplete exercise, wrapping around if needed
    const current = this.activeIndex();
    let next = exercises.findIndex((e, i) => i > current && !newCompleted.has(e.id));
    if (next === -1) {
      next = exercises.findIndex((e) => !newCompleted.has(e.id));
    }
    if (next !== -1) {
      this.activeIndex.set(next);
    }
  }

  protected markUncomplete(exerciseId: string): void {
    this.completedIds.update((set) => {
      const next = new Set(set);
      next.delete(exerciseId);
      return next;
    });
    const index = this.exercises().findIndex((e) => e.id === exerciseId);
    if (index !== -1) this.activeIndex.set(index);
  }

  protected jumpTo(index: number): void {
    const exercise = this.exercises()[index];
    if (!exercise || this.completedIds().has(exercise.id)) return;
    this.activeIndex.set(index);
  }

  protected openInstructions(exercise: Exercise): void {
    this.sheetExercise.set(exercise);
  }

  protected closeInstructions(): void {
    this.sheetExercise.set(null);
  }
}
