import { Component, computed, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { OnboardingOptionCard } from '../option-card/option-card';

interface TimeOfDayOption {
  label: string;
  sublabel: string;
  time: string;
  icon: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-time-of-day',
  imports: [OnboardingOptionCard, AppButton],
  templateUrl: './step-time-of-day.html',
})
export class OnboardingStepTimeOfDay {
  readonly selected = output<string>();

  protected readonly localValue = signal<string | null>(null);
  protected readonly canContinue = computed(() => this.localValue() !== null);

  protected readonly options: TimeOfDayOption[] = [
    { label: 'Mañana', sublabel: 'Antes de empezar el día', time: '08:00', icon: 'morning' },
    { label: 'Tarde', sublabel: 'En el descanso del mediodía', time: '13:00', icon: 'afternoon' },
    { label: 'Noche', sublabel: 'Para cerrar la jornada', time: '20:00', icon: 'evening' },
  ];

  protected select(time: string): void {
    this.localValue.set(time);
  }

  protected confirm(): void {
    const time = this.localValue();
    if (time) {
      this.selected.emit(time);
    }
  }
}
