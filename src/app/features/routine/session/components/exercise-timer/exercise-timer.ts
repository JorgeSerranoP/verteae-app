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
  readonly paused = input(false);
  readonly resetKey = input<string>('');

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
    effect(() => {
      this.resetKey();
      if (this.type() === 'duration') {
        const t = this.durationSeconds();
        this.total.set(t);
        this.remaining.set(t);
      } else {
        this.remaining.set(this.reps());
      }
    });

    effect((onCleanup) => {
      if (this.type() !== 'duration' || this.paused()) return;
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
