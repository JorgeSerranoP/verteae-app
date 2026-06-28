import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-onboarding-option-card',
  templateUrl: './option-card.html',
})
export class OnboardingOptionCard {
  readonly label = input.required<string>();
  readonly description = input<string>('');
  readonly badge = input<string>('');
  readonly selected = input.required<boolean>();

  readonly optionSelect = output<void>();
}
