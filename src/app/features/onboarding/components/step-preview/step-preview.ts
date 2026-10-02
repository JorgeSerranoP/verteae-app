import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { RoutineDetail } from '../../../../shared/components/routine-detail/routine-detail';
import { GOAL_REASON_LABELS, type Goal } from '../../../../shared/models/user.model';
import type { Routine } from '../../../../shared/models/routine.model';
import { getEstimatedMinutes } from '../../../../shared/utils/exercise.utils';
import { onboardingTimeOption } from '../../onboarding.constants';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-preview',
  imports: [AppButton, RoutineDetail],
  templateUrl: './step-preview.html',
})
export class OnboardingStepPreview {
  readonly routine = input.required<Routine>();
  readonly goal = input.required<Goal>();
  readonly reminderTime = input.required<string>();
  readonly cloudSaveFailed = input(false);
  readonly isConfirming = input(false);

  readonly confirm = output<void>();
  readonly startLater = output<void>();
  readonly continueLocal = output<void>();

  protected readonly reason = computed(() => {
    const period = onboardingTimeOption(this.reminderTime())?.periodLabel ?? '';
    return `Elegida para ayudarte a ${GOAL_REASON_LABELS[this.goal()]} ${period}`;
  });

  protected readonly estimatedMinutes = computed(() =>
    getEstimatedMinutes(this.routine().exercises),
  );
}
