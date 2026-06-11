import { Exercise } from '../models/exercise.model';

/** Biblioteca curada de ejercicios posturales sin material (suelo/esterilla o silla). */
export const EXERCISES: Exercise[] = [
  {
    id: 'chin-tuck',
    name: 'Retracción de mentón',
    category: 'Cuello y hombros',
    type: 'reps',
    reps: 12,
    instructions: [
      'Siéntate o ponte de pie con la espalda recta.',
      'Sin mover los hombros, desliza la cabeza hacia atrás como si quisieras hacer doble mentón.',
      'Mantén la posición 2 segundos y vuelve al inicio suavemente.',
      'Mantén la mirada al frente durante todo el ejercicio.',
    ],
  },
  {
    id: 'wall-angel',
    name: 'Ángel de pared',
    category: 'Cuello y hombros',
    type: 'reps',
    reps: 8,
    instructions: [
      'Apoya la espalda, la cabeza, los codos y las muñecas contra la pared.',
      'Los brazos deben estar en forma de "W" con los codos a la altura de los hombros.',
      'Desliza los brazos hacia arriba hasta formar una "Y" manteniendo el contacto con la pared.',
      'Vuelve lentamente a la posición inicial sin despegar los brazos.',
    ],
  },
  {
    id: 'shoulder-roll',
    name: 'Rotación de hombros',
    category: 'Cuello y hombros',
    type: 'reps',
    reps: 10,
    instructions: [
      'Mantén los brazos relajados a los lados del cuerpo.',
      'Eleva los hombros hacia las orejas.',
      'Llévalos hacia atrás y luego hacia abajo describiendo un círculo.',
      'Repite en sentido contrario.',
    ],
  },
  {
    id: 'neck-tilt',
    name: 'Inclinación lateral de cuello',
    category: 'Cuello y hombros',
    type: 'duration',
    durationSeconds: 30,
    instructions: [
      'Siéntate o ponte de pie con la espalda recta.',
      'Inclina lentamente la cabeza hacia el hombro derecho.',
      'Mantén la posición sin forzar el cuello.',
      'Vuelve al centro y repite hacia el lado izquierdo.',
    ],
  },
  {
    id: 'scapular-retraction',
    name: 'Retracción escapular',
    category: 'Cuello y hombros',
    type: 'reps',
    reps: 12,
    instructions: [
      'Siéntate o ponte de pie con los brazos a los lados.',
      'Junta los omóplatos como si quisieras sujetar una moneda entre ellos.',
      'Mantén 2 segundos sin encoger los hombros hacia las orejas.',
      'Relaja y repite con movimiento controlado.',
    ],
  },
  {
    id: 'chest-opener',
    name: 'Apertura de pecho',
    category: 'Pecho y espalda',
    type: 'duration',
    durationSeconds: 40,
    instructions: [
      'Siéntate en una silla con la espalda recta o túmbate boca arriba en la esterilla.',
      'Entrelaza los dedos detrás de la espalda baja o abre los brazos a los lados.',
      'Lleva los hombros hacia atrás y abre el pecho sin arquear la zona lumbar.',
      'Respira profundamente mientras mantienes la postura.',
    ],
  },
  {
    id: 'wall-chest-stretch',
    name: 'Estiramiento de pecho en la pared',
    category: 'Pecho y espalda',
    type: 'duration',
    durationSeconds: 30,
    instructions: [
      'Colócate de pie junto a una pared.',
      'Apoya el antebrazo en la pared con el codo a 90°.',
      'Da un pequeño paso adelante hasta sentir tensión en el pecho.',
      'Mantén la posición respirando profundo y repite con el otro brazo.',
    ],
  },
  {
    id: 'cobra',
    name: 'Cobra',
    category: 'Columna',
    type: 'duration',
    durationSeconds: 20,
    instructions: [
      'Túmbate boca abajo en la esterilla con las palmas bajo los hombros.',
      'Presiona suavemente el suelo con las manos y eleva el pecho.',
      'Mantén la pelvis apoyada y los codos ligeramente flexionados.',
      'Siente el alargamiento del abdomen y mantén la respiración fluida.',
    ],
  },
  {
    id: 'superman',
    name: 'Superman',
    category: 'Columna',
    type: 'duration',
    durationSeconds: 20,
    instructions: [
      'Túmbate boca abajo en la esterilla con los brazos extendidos hacia delante.',
      'Eleva suavemente el pecho y las piernas del suelo a la vez.',
      'Mantén el cuello en línea con la columna, mirando hacia el suelo.',
      'Baja con control y repite.',
    ],
  },
  {
    id: 'cat-cow',
    name: 'Gato-vaca',
    category: 'Columna',
    type: 'reps',
    reps: 8,
    instructions: [
      'Colócate a cuatro patas con las muñecas bajo los hombros y las rodillas bajo las caderas.',
      'Inhala y arquea la espalda hundiéndola hacia el suelo (postura vaca).',
      'Exhala y redondea la espalda hacia el techo (postura gato).',
      'Realiza el movimiento de forma fluida siguiendo tu respiración.',
    ],
  },
  {
    id: 'thoracic-rotation',
    name: 'Rotación dorsal sentado',
    category: 'Columna',
    type: 'reps',
    reps: 6,
    instructions: [
      'Siéntate en una silla con la espalda recta y los pies apoyados en el suelo.',
      'Cruza los brazos sobre el pecho.',
      'Gira el torso hacia la derecha tan lejos como puedas de forma cómoda.',
      'Mantén 2 segundos, vuelve al centro y repite hacia el lado izquierdo.',
    ],
  },
  {
    id: 'spine-hang',
    name: 'Descompresión de columna',
    category: 'Columna',
    type: 'duration',
    durationSeconds: 45,
    instructions: [
      'Colócate de pie y dobla el tronco hacia delante dejando los brazos caer.',
      'Flexiona ligeramente las rodillas para aliviar tensión en los isquiotibiales.',
      'Deja que el peso de la parte superior del cuerpo alargue suavemente la columna.',
      'Respira lento y profundo; cada exhalación alarga un poco más la espalda.',
    ],
  },
  {
    id: 'straight-leg-raise',
    name: 'Elevación de pierna recta',
    category: 'Core y cadera',
    type: 'reps',
    reps: 10,
    instructions: [
      'Túmbate boca arriba en la esterilla con una rodilla flexionada y el pie apoyado.',
      'Mantén la otra pierna estirada y elévala hasta formar un ángulo de unos 45°.',
      'Evita que la zona lumbar se aplaste contra el suelo.',
      'Baja con control y repite; cambia de pierna.',
    ],
  },
  {
    id: 'seated-leg-lift',
    name: 'Elevación de pierna sentado',
    category: 'Core y cadera',
    type: 'reps',
    reps: 10,
    instructions: [
      'Siéntate en una silla o en el suelo con las piernas estiradas.',
      'Mantén la espalda recta y el pecho erguido.',
      'Eleva una pierna recta del suelo lo más alto que puedas sin inclinarte hacia atrás.',
      'Mantén 2 segundos, baja con control y repite con la otra pierna.',
    ],
  },
  {
    id: 'glute-bridge',
    name: 'Puente de glúteos',
    category: 'Core y cadera',
    type: 'reps',
    reps: 10,
    instructions: [
      'Túmbate boca arriba con las rodillas flexionadas y los pies apoyados en el suelo.',
      'Activa el abdomen y aprieta los glúteos antes de mover.',
      'Eleva la cadera hasta alinear rodillas, cadera y hombros.',
      'Mantén 2 segundos y baja con control.',
    ],
  },
  {
    id: 'bird-dog',
    name: 'Bird-dog',
    category: 'Core y cadera',
    type: 'reps',
    reps: 8,
    instructions: [
      'Colócate a cuatro patas con la espalda neutra.',
      'Extiende el brazo derecho y la pierna izquierda al mismo tiempo.',
      'Mantén la cadera estable sin rotar el tronco.',
      'Vuelve al inicio y repite con el brazo y pierna opuestos.',
    ],
  },
  {
    id: 'pelvic-tilt',
    name: 'Báscula pélvica',
    category: 'Core y cadera',
    type: 'reps',
    reps: 12,
    instructions: [
      'Túmbate boca arriba con las rodillas flexionadas y los pies apoyados.',
      'Aplana suavemente la zona lumbar contra el suelo activando el abdomen.',
      'Luego arquea ligeramente la lumbar sin levantar la cadera del suelo.',
      'Alterna entre ambas posiciones con movimiento lento y controlado.',
    ],
  },
  {
    id: 'hamstring-stretch',
    name: 'Isquiotibiales tumbado',
    category: 'Core y cadera',
    type: 'duration',
    durationSeconds: 40,
    instructions: [
      'Túmbate boca arriba con las piernas estiradas.',
      'Flexiona una rodilla hacia el pecho y sujeta la parte posterior del muslo con ambas manos.',
      'Eleva la pierna hacia el techo manteniendo la rodilla lo más extendida posible.',
      'Mantén la otra pierna apoyada en el suelo y repite con la otra pierna.',
    ],
  },
  {
    id: 'hip-flexor-stretch',
    name: 'Flexores de cadera',
    category: 'Core y cadera',
    type: 'duration',
    durationSeconds: 45,
    instructions: [
      'Arrodíllate en la esterilla con una rodilla apoyada y la otra adelantada.',
      'La rodilla delantera debe estar justo sobre el tobillo.',
      'Desplaza suavemente la cadera hacia delante hasta sentir tensión en la parte anterior del muslo.',
      'Mantén la espalda recta y el abdomen ligeramente activado; cambia de pierna.',
    ],
  },
  {
    id: 'chair-lunge',
    name: 'Desplante con apoyo de silla',
    category: 'Core y cadera',
    type: 'reps',
    reps: 8,
    instructions: [
      'Colócate de pie junto a una silla y apoya una mano en el respaldo para equilibrio.',
      'Da un paso atrás con una pierna y baja la rodilla hacia el suelo.',
      'Mantén el torso erguido y la rodilla delantera sobre el tobillo.',
      'Empuja con el pie delantero para volver arriba y repite; cambia de pierna.',
    ],
  },
  {
    id: 'dead-bug',
    name: 'Dead bug',
    category: 'Core y cadera',
    type: 'reps',
    reps: 8,
    instructions: [
      'Túmbate boca arriba con los brazos extendidos hacia el techo y las rodillas a 90°.',
      'Presiona la zona lumbar contra el suelo activando el abdomen.',
      'Extiende lentamente el brazo y la pierna opuestos sin perder el contacto lumbar.',
      'Vuelve al centro y repite con el otro lado.',
    ],
  },
  {
    id: 'plank',
    name: 'Plancha',
    category: 'Core y cadera',
    type: 'duration',
    durationSeconds: 30,
    instructions: [
      'Apoya los antebrazos y las puntas de los pies en la esterilla.',
      'Activa el abdomen y mantén el cuerpo en línea recta de cabeza a talones.',
      'No dejes caer la cadera ni eleves demasiado los glúteos.',
      'Respira con normalidad mientras mantienes la posición.',
    ],
  },
  {
    id: 'seated-posture-reset',
    name: 'Encogimiento y corrección',
    category: 'Columna',
    type: 'reps',
    reps: 10,
    instructions: [
      'Siéntate en una silla con los pies apoyados en el suelo.',
      'Encoge deliberadamente los hombros y redondea la espalda (postura encorvada).',
      'Mantén 2 segundos y luego siéntate lo más erguido posible.',
      'Relaja a una postura neutra y repite el ciclo.',
    ],
  },
  {
    id: 'thoracic-extension-chair',
    name: 'Extensión dorsal en silla',
    category: 'Columna',
    type: 'reps',
    reps: 8,
    instructions: [
      'Siéntate en una silla con la espalda baja apoyada en el respaldo.',
      'Coloca las manos detrás de la cabeza con los codos abiertos.',
      'Extiende suavemente la parte alta de la espalda sobre el respaldo.',
      'Vuelve al inicio sin forzar el cuello hacia atrás.',
    ],
  },
];

export const EXERCISE_MAP = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

export function getExercise(id: string): Exercise {
  const exercise = EXERCISE_MAP.get(id);
  if (!exercise) {
    throw new Error(`Ejercicio no encontrado: ${id}`);
  }
  return exercise;
}

export function getExercises(ids: string[]): Exercise[] {
  return ids.map(getExercise);
}
