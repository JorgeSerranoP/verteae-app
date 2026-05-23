import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-session-summary',
  templateUrl: './session-summary.html',
})
export class SessionSummary {
  readonly totalSeconds = input.required<number>();
  readonly exercisesCount = input.required<number>();
  readonly weekCount = input.required<number>();

  readonly finish = output<void>();

  protected readonly formattedTime = computed(() => {
    const s = this.totalSeconds();
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  });
}
