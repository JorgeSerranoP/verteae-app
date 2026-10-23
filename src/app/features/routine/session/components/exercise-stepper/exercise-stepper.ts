import { DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Exercise } from '../../../../../shared/models/exercise.model';
import { SettingsService } from '../../../../../shared/services/settings.service';
import { RoutineSessionExerciseTimer } from '../exercise-timer/exercise-timer';
import { RoutineInstructionsSheet } from '../../../../../shared/components/routine-instructions-sheet/routine-instructions-sheet';
import {
  slideEnterClass,
  slideLeaveClass,
  type SlideMotion,
} from '../../../../../shared/utils/slide-motion.utils';

type ExercisePhase = 'preparing' | 'active' | 'paused' | 'completed' | 'reviewed';
type ExerciseOutcome = 'pending' | 'done';
type SegmentTone = 'done' | 'current' | 'pending';

export interface SessionOutcome {
  completedCount: number;
  totalCount: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-exercise-stepper',
  imports: [RoutineSessionExerciseTimer, RoutineInstructionsSheet],
  templateUrl: './exercise-stepper.html',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
})
export class RoutineSessionExerciseStepper {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly settings = inject(SettingsService);

  readonly exercises = input.required<Exercise[]>();
  readonly suspended = input(false);

  readonly sessionEnded = output<SessionOutcome>();
  readonly leaveRequested = output<void>();

  protected readonly activeIndex = signal(0);
  protected readonly instructionsOpen = signal(false);
  protected readonly phase = signal<ExercisePhase>('preparing');
  protected readonly slideMotion = signal<SlideMotion>('forward');
  protected readonly outcomes = linkedSignal((): ExerciseOutcome[] =>
    this.exercises().map(() => 'pending'),
  );

  private wakeLock: WakeLockSentinel | null = null;
  private sessionStarted = false;
  private sessionFinished = false;

  protected readonly activeExercise = computed(() => {
    const exercises = this.exercises();
    return exercises[this.activeIndex()] ?? exercises[0] ?? null;
  });

  protected readonly totalCount = computed(() => this.exercises().length);

  protected readonly stepLabel = computed(
    () => `${this.activeIndex() + 1} de ${this.totalCount()}`,
  );

  protected readonly progressLabel = computed(() => {
    const done = this.outcomes().filter((outcome) => outcome === 'done').length;
    const doneText = done === 1 ? '1 hecho' : `${done} hechos`;
    return `Ejercicio ${this.stepLabel()}. ${doneText}.`;
  });

  protected readonly canCycle = computed(() => this.exercises().length > 1);

  protected readonly nextName = computed(() => {
    const exercises = this.exercises();
    if (exercises.length < 2) return null;
    return exercises[(this.activeIndex() + 1) % exercises.length]?.name ?? null;
  });

  protected readonly exerciseEnterClass = computed(() =>
    slideEnterClass(this.slideMotion(), this.settings.animationsReduced()),
  );
  protected readonly exerciseLeaveClass = computed(() =>
    slideLeaveClass(this.slideMotion(), this.settings.animationsReduced()),
  );

  protected exerciseOrdinal(exercise: Exercise): number {
    return this.exercises().findIndex((item) => item.id === exercise.id) + 1;
  }

  protected titleLead(name: string): string {
    const index = name.lastIndexOf(' ');
    return index === -1 ? '' : name.slice(0, index + 1);
  }

  protected titleTail(name: string): string {
    const index = name.lastIndexOf(' ');
    return index === -1 ? name : name.slice(index + 1);
  }

  protected readonly invitePlay = computed(
    () => this.phase() === 'preparing' && !this.settings.animationsReduced(),
  );

  protected readonly timerRunning = computed(
    () => this.phase() === 'active' && !this.instructionsOpen() && !this.suspended(),
  );

  protected readonly primaryAriaLabel = computed(() => {
    switch (this.phase()) {
      case 'preparing':
        return `Empezar ${this.activeExercise()?.name ?? 'ejercicio'}`;
      case 'active':
        if (this.activeExercise()?.type === 'duration') return 'Pausar ejercicio';
        return this.isOnlyExerciseLeft() ? 'Terminar sesión' : 'Marcar ejercicio como completado';
      case 'paused':
        return 'Reanudar ejercicio';
      case 'completed':
        return 'Continuar al siguiente ejercicio';
      case 'reviewed':
        return 'Ejercicio completado';
    }
  });

  protected readonly forwardAriaLabel = computed(() =>
    this.phase() === 'reviewed' ? 'Siguiente ejercicio' : 'Saltar este ejercicio',
  );

  completedExerciseCount(): number {
    return this.outcomes().filter((outcome) => outcome === 'done').length;
  }

  protected segmentTone(index: number, outcome: ExerciseOutcome): SegmentTone {
    if (outcome === 'done') return 'done';
    if (index === this.activeIndex()) return 'current';
    return 'pending';
  }

  constructor() {
    const handleVisibilityChange = (): void => {
      if (this.sessionStarted && this.document.visibilityState === 'visible') {
        void this.requestWakeLock();
      }
    };

    this.document.addEventListener('visibilitychange', handleVisibilityChange);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('visibilitychange', handleVisibilityChange);
      void this.releaseWakeLock();
    });
  }

  protected handlePrimaryAction(): void {
    const exercise = this.activeExercise();
    if (!exercise) return;

    switch (this.phase()) {
      case 'preparing':
        this.sessionStarted = true;
        void this.requestWakeLock();
        this.phase.set('active');
        return;
      case 'paused':
        this.phase.set('active');
        return;
      case 'active':
        if (exercise.type === 'duration') {
          this.phase.set('paused');
          return;
        }
        this.markCurrent('done');
        if (this.finishesSession()) {
          this.endSession();
          return;
        }
        this.advance();
        return;
      case 'completed':
        this.advance();
        return;
      case 'reviewed':
        return;
    }
  }

  protected onTimerComplete(): void {
    this.markCurrent('done');
    if (this.finishesSession()) {
      this.endSession();
      return;
    }
    this.phase.set('completed');
  }

  protected skipExercise(): void {
    if (!this.sessionStarted) {
      this.sessionStarted = true;
      void this.requestWakeLock();
    }
    this.advance();
  }

  protected requestLeave(): void {
    this.leaveRequested.emit();
  }

  private finishesSession(): boolean {
    const total = this.exercises().length;
    return total > 0 && this.completedExerciseCount() === total;
  }

  private isOnlyExerciseLeft(): boolean {
    const index = this.activeIndex();
    const outcomes = this.outcomes();
    return outcomes.length > 0 && outcomes.every((outcome, i) => i === index || outcome === 'done');
  }

  private endSession(): void {
    if (this.sessionFinished) return;
    this.sessionFinished = true;
    this.sessionEnded.emit(this.snapshot());
  }

  private markCurrent(outcome: 'done'): void {
    const index = this.activeIndex();
    this.outcomes.update((list) => {
      const next = [...list];
      next[index] = outcome;
      return next;
    });
    if (!this.sessionStarted) {
      this.sessionStarted = true;
      void this.requestWakeLock();
    }
  }

  private snapshot(): SessionOutcome {
    return {
      completedCount: this.completedExerciseCount(),
      totalCount: this.exercises().length,
    };
  }

  private advance(): void {
    this.move(1);
  }

  protected goToPrevious(): void {
    this.move(-1);
  }

  private move(direction: 1 | -1): void {
    const total = this.exercises().length;
    if (total < 2) return;
    const nextIndex = (this.activeIndex() + direction + total) % total;
    const nextPhase: ExercisePhase =
      this.outcomes()[nextIndex] === 'done' ? 'reviewed' : 'preparing';
    this.instructionsOpen.set(false);
    this.slideMotion.set(direction === 1 ? 'forward' : 'back');
    this.activeIndex.set(nextIndex);
    this.phase.set(nextPhase);
  }

  protected openInstructions(): void {
    this.instructionsOpen.set(true);
  }

  protected closeInstructions(): void {
    this.instructionsOpen.set(false);
  }

  private async requestWakeLock(): Promise<void> {
    if (
      this.wakeLock ||
      this.document.visibilityState !== 'visible' ||
      !('wakeLock' in navigator)
    ) {
      return;
    }

    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener(
        'release',
        () => {
          this.wakeLock = null;
        },
        { once: true },
      );
    } catch {
      this.wakeLock = null;
    }
  }

  private async releaseWakeLock(): Promise<void> {
    const wakeLock = this.wakeLock;
    this.wakeLock = null;
    await wakeLock?.release();
  }
}
