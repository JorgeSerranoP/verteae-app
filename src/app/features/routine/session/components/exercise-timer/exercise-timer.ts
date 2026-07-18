import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ExerciseType } from '../../../../../shared/models/exercise.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-timer',
  templateUrl: './exercise-timer.html',
})
export class RoutineSessionExerciseTimer {
  readonly type = input.required<ExerciseType>();
  readonly durationSeconds = input<number>(30);
  readonly reps = input<number>(10);

  readonly timerComplete = output<void>();

  protected readonly remaining = signal(0);
  protected readonly total = signal(1);
  protected readonly progress = computed(() => this.remaining() / this.total());
  protected readonly circumference = 2 * Math.PI * 38;
  protected readonly dashOffset = computed(() => this.circumference * (1 - this.progress()));
  protected readonly timerAnnouncement = computed(() => {
    if (this.type() !== 'duration') return '';
    const remaining = this.remaining();
    return remaining === 0 ? 'Tiempo completado' : `Quedan ${remaining} segundos`;
  });
  protected readonly repsLabel = computed(() => `${this.remaining()} repeticiones`);

  constructor() {
    // Initialize values when inputs are resolved
    effect(() => {
      if (this.type() === 'duration') {
        const t = this.durationSeconds();
        this.total.set(t);
        this.remaining.set(t);
      } else {
        this.remaining.set(this.reps());
      }
    });

    // Countdown for duration exercises
    effect((onCleanup) => {
      if (this.type() !== 'duration') return;

      const t = this.durationSeconds();
      let current = t;

      const id = setInterval(() => {
        current--;
        if (current <= 0) {
          clearInterval(id);
          this.remaining.set(0);
          this.timerComplete.emit();
        } else {
          this.remaining.set(current);
        }
      }, 1000);

      onCleanup(() => clearInterval(id));
    });
  }
}
