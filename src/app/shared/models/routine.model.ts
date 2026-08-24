import type { Exercise } from './exercise.model';
import type { Goal } from './user.model';

export type RoutineTimeOfDay = 'morning' | 'evening' | 'any';
export type RoutineFocus = 'activacion' | 'movilidad' | 'fortalecimiento' | 'correccion';
export type RoutineSetting = 'chair' | 'floor' | 'mixed';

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

export const ROUTINE_SETTING_LABELS: Record<RoutineSetting, string> = {
  chair: 'En silla',
  floor: 'En el suelo',
  mixed: 'Silla y suelo',
};

export const ROUTINE_SETTING_HINTS: Record<RoutineSetting, string> = {
  chair: 'Solo necesitas una silla estable, preferiblemente sin ruedas.',
  floor: 'Deja algo de espacio libre; usa una esterilla si quieres más comodidad.',
  mixed: 'Ten una silla estable cerca y deja algo de espacio libre a tu alrededor.',
};

export interface Routine {
  id: string;
  name: string;
  description: string;
  detail: string;
  focus: RoutineFocus;
  goals: Goal[];
  timeOfDay: RoutineTimeOfDay;
  setting: RoutineSetting;
  exercises: Exercise[];
}

export interface RoutineFocusGroup {
  focus: RoutineFocus;
  label: string;
  routines: Routine[];
}
