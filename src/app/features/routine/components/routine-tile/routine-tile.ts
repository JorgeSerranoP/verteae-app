import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { routinePreviewPath } from '../../../../shared/constants/app-routes.constants';
import { ROUTINE_SETTING_LABELS, Routine } from '../../../../shared/models/routine.model';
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
  readonly today = input(false);

  protected readonly previewLink = computed(() => routinePreviewPath(this.routine().id));

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected readonly settingLabel = computed(() => ROUTINE_SETTING_LABELS[this.routine().setting]);
}
