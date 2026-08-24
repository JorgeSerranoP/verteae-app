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
      'Después de horas en la silla: omóplatos, hombros y un reset de postura sentado, luego rotación dorsal y basculación pélvica. El cuerpo vuelve a alinearse; no es estirar a lo pasivo.',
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
    description: 'Libera cuello, hombros y espalda sin esterilla ni suelo',
    detail:
      'Toda la secuencia se hace sentado: retracción de mentón, inclinación de cuello, hombros y omóplatos, un reset de postura y dos movimientos de dorsal. Cinco minutos en el escritorio, sin levantarte ni esterilla.',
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
      'En el suelo: gato-vaca y rotación para la columna, una descompresión colgando, estiramiento de flexores de cadera y apertura de pecho. El objetivo es rango de movimiento, no fuerza.',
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
    description: 'Refuerza la cadena posterior y el core para sostener una buena postura',
    detail:
      'Seis ejercicios lentos de cadena posterior y core: superhombre, ángel de pared, omóplatos, puente, bird-dog y plancha. Sirven para sostener la postura el resto del día, no para fatigar.',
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
    name: 'Corrección de retroversión pélvica',
    description: 'Fortalece flexores de cadera y lumbares mientras alarga isquiotibiales y abdomen',
    detail:
      'Ocho ejercicios para la retroversión pélvica: activas flexores y lumbares, alargas isquiotibiales y abdomen, y cierras con puente, basculación y bird-dog. Conviene hacerla en el suelo, con calma.',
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
