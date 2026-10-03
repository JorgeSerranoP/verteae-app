import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../../shared/components/button/button';
import { StatCard } from '../../../../../shared/components/stat-card/stat-card';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-session-summary',
  imports: [AppButton, StatCard],
  templateUrl: './session-summary.html',
})
export class RoutineSessionSummary {
  readonly routineName = input.required<string>();
  readonly totalSeconds = input.required<number>();
  readonly completedCount = input.required<number>();
  readonly exercisesTotal = input.required<number>();
  readonly syncFailed = input<boolean>(false);

  readonly finished = output<void>();
  readonly viewProgress = output<void>();

  protected readonly formattedTime = computed(() => {
    const s = this.totalSeconds();
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  });
}
