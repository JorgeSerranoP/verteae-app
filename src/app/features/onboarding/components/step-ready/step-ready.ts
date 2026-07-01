import { Component, input, output } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';
import { AppButtonSecondary } from '../../../../shared/components/button-secondary/button-secondary';

@Component({
  selector: 'app-onboarding-step-ready',
  imports: [AppButton, AppButtonSecondary],
  templateUrl: './step-ready.html',
})
export class OnboardingStepReady {
  readonly cloudSaveFailed = input<boolean>(false);
  readonly isConfirming = input<boolean>(false);

  readonly confirm = output<void>();
  readonly continueLocal = output<void>();
}
