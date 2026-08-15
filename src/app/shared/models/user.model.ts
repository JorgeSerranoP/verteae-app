export const GOAL_VALUES = ['posture', 'mobility', 'stress', 'habits'] as const;

export type Goal = (typeof GOAL_VALUES)[number];

export const GOAL_LABELS: Record<Goal, string> = {
  posture: 'Mejorar mi postura',
  mobility: 'Ganar movilidad',
  stress: 'Reducir tensión',
  habits: 'Crear un hábito',
};

/** Lowercase fragment for preview copy: “porque elegiste …” */
export const GOAL_REASON_LABELS: Record<Goal, string> = {
  posture: 'mejorar tu postura',
  mobility: 'ganar movilidad',
  stress: 'reducir tensión',
  habits: 'crear el hábito',
};

export interface UserProfile {
  name: string | null;
  goal: Goal | null;
  onboardingCompleted: boolean;
}
