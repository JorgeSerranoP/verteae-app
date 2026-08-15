import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ROUTINE_SETTING_LABELS, type Routine } from '../../models/routine.model';
import { getEstimatedMinutes, getExerciseDose } from '../../utils/exercise.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-ficha',
  templateUrl: './routine-ficha.html',
  host: { class: 'flex flex-col gap-8' },
})
export class RoutineFicha {
  readonly routine = input.required<Routine>();
  readonly badge = input<string | null>(null);
  readonly intro = input<string | null>(null);
  readonly showBack = input(false);

  readonly back = output<void>();

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );

  protected readonly settingLabel = computed(() => ROUTINE_SETTING_LABELS[this.routine().setting]);

  protected readonly doses = computed(() =>
    this.routine().exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      dose: getExerciseDose(exercise),
    })),
  );
}
