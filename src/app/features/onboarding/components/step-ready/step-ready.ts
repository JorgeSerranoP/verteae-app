import { Component, output } from '@angular/core';
import { OnboardingCenteredStep } from '../centered-step/centered-step';

@Component({
  selector: 'app-onboarding-step-ready',
  imports: [OnboardingCenteredStep],
  templateUrl: './step-ready.html',
})
export class OnboardingStepReady {
  readonly confirm = output<void>();
}
