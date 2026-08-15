export const ONBOARDING_STEPS = ['intro', 'goal', 'time', 'preview'] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** Steps that show the back button + “Paso N de M” progress UI. */
export const ONBOARDING_PROGRESS_STEPS = [
  'goal',
  'time',
  'preview',
] as const satisfies readonly OnboardingStep[];

export const ONBOARDING_PROGRESS_TOTAL = ONBOARDING_PROGRESS_STEPS.length;

export const ONBOARDING_TIME_OPTIONS = [
  {
    id: 'morning',
    label: 'Mañana',
    sublabel: 'Antes de sentarte',
    time: '08:00',
    periodLabel: 'por la mañana',
    icon: 'morning',
  },
  {
    id: 'evening',
    label: 'Tarde / noche',
    sublabel: 'Al soltar el día de pantalla',
    time: '18:00',
    periodLabel: 'por la tarde',
    icon: 'evening',
  },
] as const;

export type OnboardingTimeOption = (typeof ONBOARDING_TIME_OPTIONS)[number];

export function onboardingTimeOption(time: string): OnboardingTimeOption | undefined {
  return ONBOARDING_TIME_OPTIONS.find((option) => option.time === time);
}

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
