import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { ONBOARDING_TIME_OPTIONS } from '../../onboarding.constants';
import { OptionCard } from '../../../../shared/components/option-card/option-card';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-time-of-day',
  imports: [OptionCard, AppButton],
  templateUrl: './step-time-of-day.html',
})
export class OnboardingStepTimeOfDay {
  readonly value = input<string | null>(null);
  readonly selected = output<string>();

  protected readonly localValue = linkedSignal(() => this.value());
  protected readonly canContinue = computed(() => this.localValue() !== null);
  protected readonly options = ONBOARDING_TIME_OPTIONS;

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
