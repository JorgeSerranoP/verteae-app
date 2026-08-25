import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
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
  readonly running = input(false);
  readonly resetKey = input<string>('');

  readonly timerComplete = output<void>();

  protected readonly remaining = signal(0);
  protected readonly formattedTime = computed(() => {
    const remaining = this.remaining();
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });
  protected readonly repsLabel = computed(() => `${this.reps()} repeticiones`);

  constructor() {
    effect(() => {
      this.resetKey();
      if (this.type() === 'duration') {
        this.remaining.set(this.durationSeconds());
      } else {
        this.remaining.set(this.reps());
      }
    });

    effect((onCleanup) => {
      if (this.type() !== 'duration' || !this.running()) return;
      this.resetKey();

      const id = setInterval(() => {
        const current = untracked(() => this.remaining());
        if (current <= 0) {
          clearInterval(id);
          return;
        }
        const next = current - 1;
        this.remaining.set(next);
        if (next <= 0) this.timerComplete.emit();
      }, 1000);

      onCleanup(() => clearInterval(id));
    });
  }
}
