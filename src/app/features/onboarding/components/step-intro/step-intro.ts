import { Component, output } from '@angular/core';
import { OnboardingCenteredStep } from '../centered-step/centered-step';

@Component({
  selector: 'app-onboarding-step-intro',
  imports: [OnboardingCenteredStep],
  templateUrl: './step-intro.html',
})
export class OnboardingStepIntro {
  readonly next = output<void>();
}
