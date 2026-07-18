import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Exercise, TileState } from '../../../../../shared/models/exercise.model';
import { RoutineSessionExerciseTimer } from '../exercise-timer/exercise-timer';
import { AppButton } from '../../../../../shared/components/button/button';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-tile',
  imports: [RoutineSessionExerciseTimer, AppButton],
  templateUrl: './exercise-tile.html',
})
export class RoutineSessionExerciseTile {
  readonly exercise = input.required<Exercise>();
  readonly state = input.required<TileState>();

  readonly completed = output<void>();
  readonly uncompleted = output<void>();
  readonly showInstructions = output<void>();
  readonly activated = output<void>();

  protected readonly isActive = computed(() => this.state() === 'active');
  protected readonly isCompleted = computed(() => this.state() === 'completed');

  protected readonly typeLabel = computed(() => {
    const ex = this.exercise();
    return ex.type === 'duration' ? `${ex.durationSeconds} seg` : `${ex.reps} reps`;
  });
}
