import { computed, inject, Injectable, signal } from '@angular/core';
import { Exercise, Routine } from '../models/exercise.model';
import { SettingsService } from './settings.service';

// TODO: replace with HTTP resource when API is available
const MOCK_EVENING_EXERCISES: Exercise[] = [
  {
    id: 'chin-tuck',
    name: 'Retracción de mentón',
    category: 'Cuello y hombros',
    type: 'reps',
    reps: 12,
    instructions: [
      'Siéntate o ponte de pie con la espalda apoyada en la pared.',
      'Sin mover los hombros, desliza la cabeza hacia atrás como si quisieras hacer doble mentón.',
      'Mantén la posición 2 segundos y vuelve al inicio suavemente.',
      'Mantén la mirada al frente durante todo el ejercicio.',
    ],
  },
  {
    id: 'wrist-circle',
    name: 'Círculos de muñeca',
    category: 'Muñecas y antebrazos',
    type: 'reps',
    reps: 10,
    instructions: [
      'Estira los brazos frente a ti con los codos ligeramente flexionados.',
      'Cierra los puños con suavidad.',
      'Gira las muñecas describiendo círculos amplios en sentido horario.',
      'Repite el mismo número de repeticiones en sentido antihorario.',
    ],
  },
  {
    id: 'doorway-pec',
    name: 'Estiramiento en marco de puerta',
    category: 'Pecho y espalda',
    type: 'duration',
    durationSeconds: 30,
    instructions: [
      'Colócate en el marco de una puerta con los codos a 90°.',
      'Apoya los antebrazos en los laterales del marco.',
      'Da un pequeño paso adelante hasta sentir tensión en el pecho.',
      'Mantén la posición respirando profundo y sin arquear la zona lumbar.',
    ],
  },
  {
    id: 'seated-pigeon',
    name: 'Paloma sentado',
    category: 'Cadera y piernas',
    type: 'duration',
    durationSeconds: 45,
    instructions: [
      'Siéntate en el borde de una silla con los pies apoyados en el suelo.',
      'Coloca el tobillo derecho sobre la rodilla izquierda.',
      'Mantén la espalda recta e inclínate ligeramente hacia adelante.',
      'Siente el estiramiento en la cadera y el glúteo del lado elevado.',
    ],
  },
  {
    id: 'hamstring-stretch',
    name: 'Isquiotibiales tumbado',
    category: 'Cadera y piernas',
    type: 'duration',
    durationSeconds: 40,
    instructions: [
      'Túmbate boca arriba con las piernas estiradas.',
      'Sujeta la parte posterior del muslo derecho con ambas manos.',
      'Eleva la pierna derecha hacia el techo tan lejos como puedas sin doblar la rodilla.',
      'Mantén el talón izquierdo apoyado en el suelo durante todo el estiramiento.',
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
];

// TODO: replace with HTTP resource when API is available
const MOCK_MORNING_EXERCISES: Exercise[] = [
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

const MOCK_MORNING: Routine = {
  id: 'morning',
  name: 'Rutina de mañana',
  description: 'Activa tu postura para empezar el día',
  exercises: MOCK_MORNING_EXERCISES,
};

const MOCK_EVENING: Routine = {
  id: 'evening',
  name: 'Rutina de noche',
  description: 'Relaja y estira el cuerpo antes de dormir',
  exercises: MOCK_EVENING_EXERCISES,
};

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly settings = inject(SettingsService);
  private readonly _routines = signal<Routine[]>([MOCK_MORNING, MOCK_EVENING]);
  readonly routines = this._routines.asReadonly();

  private readonly _selectedRoutine = signal<Routine>(MOCK_MORNING);
  readonly routine = this._selectedRoutine.asReadonly();

  /** Routine that best matches the user's preferred workout time. */
  readonly recommendedRoutine = computed(() => {
    const hour = Number(this.settings.reminderTime().split(':')[0]);
    const preferEvening = hour >= 14;
    const routines = this._routines();
    return preferEvening
      ? (routines.find((r) => r.id === 'evening') ?? routines[0])
      : (routines.find((r) => r.id === 'morning') ?? routines[0]);
  });

  selectRoutine(id: string): void {
    const found = this._routines().find((r) => r.id === id);
    if (found) this._selectedRoutine.set(found);
  }
}
