import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { Routine } from '../../../../shared/models/routine.model';
import { getEstimatedMinutes } from '../../../../shared/utils/exercise.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-tile',
  imports: [RouterLink],
  templateUrl: './routine-tile.html',
  host: { class: 'block' },
})
export class RoutineTile {
  readonly routine = input.required<Routine>();
  readonly recommended = input(false);
  readonly selected = output<void>();

  protected readonly routes = APP_ROUTES;

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );
}
