import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { GoalIcon } from '../../../../shared/components/goal-icon/goal-icon';
import { OptionCard } from '../../../../shared/components/option-card/option-card';
import { GOAL_OPTIONS, Goal } from '../../../../shared/models/user.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-goal',
  imports: [OptionCard, GoalIcon, AppButton],
  templateUrl: './step-goal.html',
})
export class OnboardingStepGoal {
  readonly value = input<Goal | null>(null);
  readonly selected = output<Goal>();

  protected readonly localValue = linkedSignal(() => this.value());
  protected readonly canContinue = computed(() => this.localValue() !== null);

  protected readonly goalOptions = GOAL_OPTIONS;

  protected select(goal: Goal): void {
    this.localValue.set(goal);
  }

  protected confirm(): void {
    const goal = this.localValue();
    if (goal) {
      this.selected.emit(goal);
    }
  }
}
