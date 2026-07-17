export const ONBOARDING_STEPS = ['intro', 'goal', 'time', 'reminders', 'ready'] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** Steps that show the back button + “Paso N de M” progress UI. */
export const ONBOARDING_PROGRESS_STEPS = [
  'goal',
  'time',
  'reminders',
] as const satisfies readonly OnboardingStep[];

export const ONBOARDING_PROGRESS_TOTAL = ONBOARDING_PROGRESS_STEPS.length;

export function onboardingStepIndex(step: OnboardingStep): number {
  return ONBOARDING_STEPS.indexOf(step);
}

export function onboardingProgressIndex(step: OnboardingStep): number {
  return (ONBOARDING_PROGRESS_STEPS as readonly OnboardingStep[]).indexOf(step) + 1;
}

export function nextOnboardingStep(step: OnboardingStep): OnboardingStep {
  const index = onboardingStepIndex(step);
  return ONBOARDING_STEPS[Math.min(index + 1, ONBOARDING_STEPS.length - 1)]!;
}

export function previousOnboardingStep(step: OnboardingStep): OnboardingStep {
  const index = onboardingStepIndex(step);
  return ONBOARDING_STEPS[Math.max(index - 1, 0)]!;
}

export function isOnboardingProgressStep(step: OnboardingStep): boolean {
  return (ONBOARDING_PROGRESS_STEPS as readonly OnboardingStep[]).includes(step);
}
