import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding-centered-step',
  imports: [AppButton],
  templateUrl: './centered-step.html',
})
export class OnboardingCenteredStep {
  readonly headline = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly ctaLabel = input.required<string>();
  /** 'surface' → bg-surface circle (intro), 'primary' → bg-primary circle (ready) */
  readonly iconVariant = input<'surface' | 'primary'>('surface');

  readonly ctaAction = output<void>();
}
