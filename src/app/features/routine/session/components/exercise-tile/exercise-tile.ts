import { Component, computed, input, output } from '@angular/core';
import { Exercise, TileState } from '../../../../../shared/models/exercise.model';
import { ExerciseTimer } from '../exercise-timer/exercise-timer';
import { AppButton } from '../../../../../shared/components/button/button';

@Component({
  selector: 'app-exercise-tile',
  imports: [ExerciseTimer, AppButton],
  templateUrl: './exercise-tile.html',
})
export class ExerciseTile {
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
