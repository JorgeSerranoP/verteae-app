import { Component, computed, input, output } from '@angular/core';
import { Routine } from '../../../../shared/models/exercise.model';

@Component({
  selector: 'app-routine-tile',
  imports: [],
  templateUrl: './routine-tile.html',
  host: { class: 'block' },
})
export class RoutineTile {
  readonly routine = input.required<Routine>();
  readonly selected = output<void>();

  protected readonly estimatedMinutes = computed(() => {
    const totalSeconds = this.routine().exercises.reduce((acc, e) => {
      return acc + (e.type === 'duration' ? (e.durationSeconds ?? 0) : (e.reps ?? 0) * 4);
    }, 0);
    return Math.ceil(totalSeconds / 60);
  });
}
