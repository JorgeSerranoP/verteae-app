import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ExerciseType } from '../../../../../shared/models/exercise.model';
import { SettingsService } from '../../../../../shared/services/settings.service';

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface TimerGlyph {
  id: string;
  prev: string | null;
  curr: string;
}

function toGlyphs(
  previous: string | null,
  current: string,
  seq: number[],
  animate: boolean,
): TimerGlyph[] {
  return [...current].map((char, index) => {
    const prevChar = previous?.[index] ?? null;
    const changed = Boolean(animate && prevChar && prevChar !== char);
    if (changed) {
      seq[index] = (seq[index] ?? 0) + 1;
    }
    return {
      id: `${index}-${seq[index] ?? 0}`,
      prev: changed ? prevChar : null,
      curr: char,
    };
  });
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-timer',
  templateUrl: './exercise-timer.html',
})
export class RoutineSessionExerciseTimer {
  private readonly settings = inject(SettingsService);

  readonly type = input.required<ExerciseType>();
  readonly durationSeconds = input<number>(30);
  readonly reps = input<number>(10);
  readonly running = input(false);
  readonly resetKey = input<string>('');

  readonly timerComplete = output<void>();

  protected readonly remaining = signal(0);
  protected readonly repsLabel = computed(() => `${this.reps()} repeticiones`);
  protected readonly glyphs = signal<TimerGlyph[]>([]);

  private glyphSeq = [0, 0, 0, 0, 0];

  constructor() {
    effect(() => {
      this.resetKey();
      if (this.type() === 'duration') {
        const seconds = this.durationSeconds();
        this.remaining.set(seconds);
        untracked(() => {
          this.glyphSeq = [0, 0, 0, 0, 0];
          this.glyphs.set(toGlyphs(null, formatDuration(seconds), this.glyphSeq, false));
        });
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
        untracked(() => {
          this.glyphs.set(
            toGlyphs(
              formatDuration(current),
              formatDuration(next),
              this.glyphSeq,
              !this.settings.animationsReduced(),
            ),
          );
        });
        if (next <= 0) this.timerComplete.emit();
      }, 1000);

      onCleanup(() => clearInterval(id));
    });
  }
}
