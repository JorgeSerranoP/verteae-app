export const GOAL_VALUES = ['posture', 'mobility', 'stress', 'habits'] as const;

export type Goal = (typeof GOAL_VALUES)[number];

export interface UserProfile {
  name: string | null;
  goal: Goal | null;
  onboardingCompleted: boolean;
}
