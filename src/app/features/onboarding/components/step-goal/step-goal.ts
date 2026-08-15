import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { GOAL_LABELS, Goal } from '../../../../shared/models/user.model';
import { OnboardingOptionCard } from '../option-card/option-card';

interface GoalOption {
  value: Goal;
  label: string;
  description: string;
  icon: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-goal',
  imports: [OnboardingOptionCard, AppButton],
  templateUrl: './step-goal.html',
})
export class OnboardingStepGoal {
  readonly value = input<Goal | null>(null);
  readonly selected = output<Goal>();

  protected readonly localValue = linkedSignal(() => this.value());
  protected readonly canContinue = computed(() => this.localValue() !== null);

  protected readonly goalOptions: GoalOption[] = [
    {
      value: 'posture',
      label: GOAL_LABELS.posture,
      description: 'La de estar sentado frente a la pantalla',
      icon: 'posture',
    },
    {
      value: 'mobility',
      label: GOAL_LABELS.mobility,
      description: 'Cuello, hombros y cadera después de horas en la silla',
      icon: 'mobility',
    },
    {
      value: 'stress',
      label: GOAL_LABELS.stress,
      description: 'Soltar lo que se acumula en un día de escritorio',
      icon: 'stress',
    },
    {
      value: 'habits',
      label: GOAL_LABELS.habits,
      description: 'Que no se me olvide, aunque el día se llene',
      icon: 'habits',
    },
  ];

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
