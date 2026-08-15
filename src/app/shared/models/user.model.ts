export const GOAL_VALUES = ['posture', 'mobility', 'stress', 'habits'] as const;

export type Goal = (typeof GOAL_VALUES)[number];

export const GOAL_LABELS: Record<Goal, string> = {
  posture: 'Mejorar mi postura',
  mobility: 'Ganar movilidad',
  stress: 'Reducir tensión',
  habits: 'Crear un hábito',
};

export const GOAL_DESCRIPTIONS: Record<Goal, string> = {
  posture: 'La de estar sentado frente a la pantalla',
  mobility: 'Cuello, hombros y cadera después de horas en la silla',
  stress: 'Soltar lo que se acumula en un día de escritorio',
  habits: 'Que no se me olvide, aunque el día se llene',
};

/** Lowercase fragment for preview copy: “porque elegiste …” */
export const GOAL_REASON_LABELS: Record<Goal, string> = {
  posture: 'mejorar tu postura',
  mobility: 'ganar movilidad',
  stress: 'reducir tensión',
  habits: 'crear el hábito',
};

export const GOAL_OPTIONS = GOAL_VALUES.map((value) => ({
  value,
  label: GOAL_LABELS[value],
  description: GOAL_DESCRIPTIONS[value],
}));

export interface UserProfile {
  name: string | null;
  goal: Goal | null;
  onboardingCompleted: boolean;
}
