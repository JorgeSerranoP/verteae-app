import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { Goal } from '../../../../shared/models/user.model';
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

  protected readonly localValue = signal<Goal | null>(null);
  protected readonly canContinue = computed(() => this.localValue() !== null);

  protected readonly goalOptions: GoalOption[] = [
    {
      value: 'posture',
      label: 'Mejorar mi postura',
      description: 'Corrijo hábitos posturales del día a día',
      icon: 'posture',
    },
    {
      value: 'mobility',
      label: 'Ganar movilidad',
      description: 'Amplío mi rango de movimiento',
      icon: 'mobility',
    },
    {
      value: 'stress',
      label: 'Reducir tensión',
      description: 'Libero el cuerpo del estrés acumulado',
      icon: 'stress',
    },
    {
      value: 'habits',
      label: 'Crear un hábito',
      description: 'Quiero moverme todos los días',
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
