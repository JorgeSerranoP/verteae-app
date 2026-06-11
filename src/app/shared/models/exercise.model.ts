export type ExerciseType = 'duration' | 'reps';
export type TileState = 'pending' | 'active' | 'completed';

export type Goal = 'posture' | 'mobility' | 'stress' | 'habits';
export type RoutineTimeOfDay = 'morning' | 'evening' | 'any';
export type RoutineFocus = 'activacion' | 'movilidad' | 'fortalecimiento' | 'correccion';

export const ROUTINE_FOCUS_ORDER: RoutineFocus[] = [
  'activacion',
  'movilidad',
  'fortalecimiento',
  'correccion',
];

export const ROUTINE_FOCUS_LABELS: Record<RoutineFocus, string> = {
  activacion: 'Activación',
  movilidad: 'Movilidad',
  fortalecimiento: 'Fortalecimiento',
  correccion: 'Corrección',
};

export interface Exercise {
  id: string;
  name: string;
  category: string;
  type: ExerciseType;
  durationSeconds?: number;
  reps?: number;
  instructions: string[];
  imageUrl?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  focus: RoutineFocus;
  goals: Goal[];
  timeOfDay: RoutineTimeOfDay;
  exercises: Exercise[];
}
