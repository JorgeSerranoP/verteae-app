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
  chair:
    'Sin esterilla. Puedes hacerla en el salón o en incluso en el escritorio. Mejor con una silla sin ruedas.',
  floor:
    'Necesitas suelo libre o una esterilla para mayor comodidad, así como espacio a tu alrededor.',
  mixed:
    'Ten una silla lista cerca de ti, y asegúrate de que hay espacio libre alrededor para hacer los ejercicios.',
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
