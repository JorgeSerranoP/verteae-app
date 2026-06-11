import { Component, computed, input, output } from '@angular/core';
import { Routine } from '../../../../shared/models/exercise.model';
import { getEstimatedMinutes } from '../../../../shared/utils/exercise.utils';

@Component({
  selector: 'app-routine-tile',
  imports: [],
  templateUrl: './routine-tile.html',
  host: { class: 'block' },
})
export class RoutineTile {
  readonly routine = input.required<Routine>();
  readonly recommended = input(false);
  readonly selected = output<void>();

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );
}
