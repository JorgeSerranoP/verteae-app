import { Routine } from '../models/routine.model';
import { getExercises } from './exercises.data';

export const ROUTINES: Routine[] = [
  {
    id: 'activacion-manana',
    name: 'Activación matinal',
    description: 'Despierta la postura y activa la cadena muscular para empezar el día',
    detail:
      'Empiezas por cuello y hombros para colocar la cabeza sobre el tronco, sigues con gato-vaca y rotación dorsal, y cierras con un puente de glúteos. Unos cuatro minutos, parte sentado y parte en el suelo.',
    focus: 'activacion',
    goals: ['posture', 'habits', 'mobility'],
    timeOfDay: 'morning',
    setting: 'mixed',
    exercises: getExercises([
      'chin-tuck',
      'shoulder-roll',
      'cat-cow',
      'thoracic-rotation',
      'glute-bridge',
    ]),
  },
  {
    id: 'activacion-tarde',
    name: 'Activación vespertina',
    description: 'Reactiva la postura tras horas sentado sin relajación pasiva',
    detail:
      'Después de horas en la silla: omóplatos, hombros y la postura sentado, luego rotación dorsal y báscula pélvica. Vuelves a alinearte, con movimiento y no solo con un estiramiento.',
    focus: 'activacion',
    goals: ['posture', 'habits', 'stress'],
    timeOfDay: 'evening',
    setting: 'mixed',
    exercises: getExercises([
      'scapular-retraction',
      'shoulder-roll',
      'seated-posture-reset',
      'thoracic-rotation',
      'pelvic-tilt',
    ]),
  },
  {
    id: 'movilidad-silla',
    name: 'En la silla',
    description: 'Cuello, hombros y espalda, sentado y sin esterilla',
    detail:
      'Toda la secuencia se hace sentado: retracción de mentón, inclinación de cuello, hombros, omóplatos, la postura sentado y dos movimientos de la espalda alta. Cinco minutos en el escritorio, sin levantarte ni esterilla.',
    focus: 'activacion',
    goals: ['posture', 'stress', 'habits'],
    timeOfDay: 'any',
    setting: 'chair',
    exercises: getExercises([
      'chin-tuck',
      'neck-tilt',
      'shoulder-roll',
      'scapular-retraction',
      'seated-posture-reset',
      'thoracic-rotation',
      'thoracic-extension-chair',
    ]),
  },
  {
    id: 'movilidad-columna',
    name: 'Movilidad de columna y cadera',
    description: 'Recupera el rango de movimiento en columna, cadera y pecho',
    detail:
      'En el suelo: gato-vaca y rotación para la columna, una descompresión colgando, flexores de cadera y apertura de pecho. Busca recorrido, no fuerza.',
    focus: 'movilidad',
    goals: ['mobility', 'posture', 'stress'],
    timeOfDay: 'any',
    setting: 'floor',
    exercises: getExercises([
      'cat-cow',
      'thoracic-rotation',
      'spine-hang',
      'hip-flexor-stretch',
      'chest-opener',
    ]),
  },
  {
    id: 'fortalecimiento-postural',
    name: 'Fortalecimiento postural',
    description: 'Ejercicios lentos de espalda y abdomen, para sostenerte el resto del día',
    detail:
      'Seis ejercicios lentos de espalda y abdomen: Superman, ángel de pared, omóplatos, puente, bird-dog y plancha. Sirven para sostenerte el resto del día, sin buscar el cansancio.',
    focus: 'fortalecimiento',
    goals: ['posture', 'habits'],
    timeOfDay: 'any',
    setting: 'floor',
    exercises: getExercises([
      'superman',
      'wall-angel',
      'scapular-retraction',
      'glute-bridge',
      'bird-dog',
      'plank',
    ]),
  },
  {
    id: 'correccion-retroversion',
    name: 'Cadera y lumbar',
    description: 'Cadera, lumbar y la parte posterior del muslo, en el suelo',
    detail:
      'Ocho ejercicios en el suelo: elevación de piernas, cobra y Superman, y al final puente, báscula pélvica, isquiotibiales y bird-dog. Conviene hacerla con calma.',
    focus: 'correccion',
    goals: ['posture', 'mobility'],
    timeOfDay: 'any',
    setting: 'floor',
    exercises: getExercises([
      'straight-leg-raise',
      'seated-leg-lift',
      'cobra',
      'superman',
      'glute-bridge',
      'pelvic-tilt',
      'hamstring-stretch',
      'bird-dog',
    ]),
  },
];
