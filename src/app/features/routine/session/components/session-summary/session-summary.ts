import { Component, computed, input, output } from '@angular/core';
import { AppButton } from '../../../../../shared/components/button/button';
import { AppButtonSecondary } from '../../../../../shared/components/button-secondary/button-secondary';
import { StatCard } from '../../../../../shared/components/stat-card/stat-card';

@Component({
  selector: 'app-routine-session-summary',
  imports: [AppButton, AppButtonSecondary, StatCard],
  templateUrl: './session-summary.html',
})
export class RoutineSessionSummary {
  readonly totalSeconds = input.required<number>();
  readonly exercisesCount = input.required<number>();
  readonly weekCount = input.required<number>();
  readonly monthCount = input.required<number>();
  readonly syncFailed = input<boolean>(false);

  readonly goBack = output<void>();
  readonly viewProgress = output<void>();

  protected readonly formattedTime = computed(() => {
    const s = this.totalSeconds();
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  });
}
