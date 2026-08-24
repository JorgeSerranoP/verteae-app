import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Exercise } from '../../../../../shared/models/exercise.model';
import { AppButton } from '../../../../../shared/components/button/button';
import { RoutineSessionExerciseTimer } from '../exercise-timer/exercise-timer';
import { RoutineInstructionsSheet } from '../../../../../shared/components/routine-instructions-sheet/routine-instructions-sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-stepper',
  imports: [AppButton, RoutineSessionExerciseTimer, RoutineInstructionsSheet],
  templateUrl: './exercise-stepper.html',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
})
export class RoutineSessionExerciseStepper {
  readonly exercises = input.required<Exercise[]>();

  readonly allCompleted = output<void>();

  protected readonly activeIndex = signal(0);
  protected readonly instructionsOpen = signal(false);

  protected readonly activeExercise = computed(() => {
    const exercises = this.exercises();
    return exercises[this.activeIndex()] ?? exercises[0] ?? null;
  });

  protected readonly totalCount = computed(() => this.exercises().length);

  protected readonly stepLabel = computed(
    () => `${this.activeIndex() + 1} de ${this.totalCount()}`,
  );

  protected readonly progressPercent = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return ((this.activeIndex() + 1) / total) * 100;
  });

  protected readonly nextName = computed(() => {
    const next = this.exercises()[this.activeIndex() + 1];
    return next?.name ?? null;
  });

  protected readonly canGoBack = computed(() => this.activeIndex() > 0);

  protected markComplete(): void {
    const nextIndex = this.activeIndex() + 1;
    if (nextIndex >= this.exercises().length) {
      this.allCompleted.emit();
      return;
    }
    this.instructionsOpen.set(false);
    this.activeIndex.set(nextIndex);
  }

  protected goToPrevious(): void {
    if (!this.canGoBack()) return;
    this.instructionsOpen.set(false);
    this.activeIndex.update((index) => index - 1);
  }

  protected openInstructions(): void {
    this.instructionsOpen.set(true);
  }

  protected closeInstructions(): void {
    this.instructionsOpen.set(false);
  }
}
