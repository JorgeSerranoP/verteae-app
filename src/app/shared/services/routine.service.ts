import { Injectable, signal } from '@angular/core';
import { Exercise, Routine } from '../models/exercise.model';

// TODO: replace with HTTP resource when API is available
const MOCK_EXERCISES: Exercise[] = [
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
    id: 'chest-opener',
    name: 'Apertura de pecho',
    category: 'Pecho y espalda',
    type: 'duration',
    durationSeconds: 40,
    instructions: [
      'Entrelaza los dedos detrás de la espalda baja.',
      'Estira los brazos y lleva los hombros hacia atrás.',
      'Abre el pecho hacia arriba manteniendo el cuello relajado.',
      'Respira profundamente mientras mantienes la postura.',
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
    id: 'hip-flexor',
    name: 'Flexores de cadera',
    category: 'Cadera y piernas',
    type: 'duration',
    durationSeconds: 45,
    instructions: [
      'Arrodíllate con una rodilla apoyada y la otra adelantada.',
      'La rodilla delantera debe estar justo sobre el tobillo.',
      'Desplaza suavemente la cadera hacia delante hasta sentir tensión.',
      'Mantén la espalda recta y el abdomen ligeramente activado.',
    ],
  },
  {
    id: 'spine-hang',
    name: 'Descompresión de columna',
    category: 'Columna',
    type: 'duration',
    durationSeconds: 60,
    instructions: [
      'Colócate de pie y dobla el tronco hacia delante dejando los brazos caer.',
      'Flexiona ligeramente las rodillas para aliviar tensión en los isquiotibiales.',
      'Deja que el peso de la parte superior del cuerpo estire suavemente la columna.',
      'Respira lento y profundo; cada exhalación alarga un poco más la espalda.',
    ],
  },
];

const MOCK_ROUTINE: Routine = {
  id: 'morning',
  name: 'Rutina de mañana',
  description: 'Activa tu postura para empezar el día',
  exercises: MOCK_EXERCISES,
};

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly _routine = signal<Routine>(MOCK_ROUTINE);
  readonly routine = this._routine.asReadonly();
}
