import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-step-ready',
  imports: [AppButton],
  templateUrl: './step-ready.html',
})
export class OnboardingStepReady {
  readonly cloudSaveFailed = input<boolean>(false);
  readonly isConfirming = input<boolean>(false);

  readonly confirm = output<void>();
  readonly continueLocal = output<void>();
}
