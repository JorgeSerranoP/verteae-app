import type { Exercise } from './exercise.model';
import type { Goal } from './user.model';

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

export interface Routine {
  id: string;
  name: string;
  description: string;
  focus: RoutineFocus;
  goals: Goal[];
  timeOfDay: RoutineTimeOfDay;
  exercises: Exercise[];
}

export interface RoutineFocusGroup {
  focus: RoutineFocus;
  label: string;
  routines: Routine[];
}
