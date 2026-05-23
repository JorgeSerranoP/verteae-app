import { Component, computed, input, output } from '@angular/core';
import { Exercise } from '../../../../../shared/models/exercise.model';
import { AppButton } from '../../../../../shared/components/button/button';

@Component({
  selector: 'app-instructions-sheet',
  imports: [AppButton],
  templateUrl: './instructions-sheet.html',
})
export class InstructionsSheet {
  readonly exercise = input<Exercise | null>(null);
  readonly open = input<boolean>(false);

  readonly closed = output<void>();

  protected readonly initials = computed(() => {
    const name = this.exercise()?.name ?? '';
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  });

  protected readonly typeLabel = computed(() => {
    const ex = this.exercise();
    if (!ex) return '';
    return ex.type === 'duration' ? `${ex.durationSeconds} segundos` : `${ex.reps} repeticiones`;
  });
}
