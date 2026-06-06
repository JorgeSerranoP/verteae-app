import { Injectable } from '@angular/core';
import { Exercise, Routine } from '../models/exercise.model';
import { MOCK_ROUTINES } from '../data/mock-routines.data';

interface RoutineRow {
  id: string;
  name: string;
  description: string;
}

interface ExerciseRow {
  id: string;
  routine_id: string;
  name: string;
  category: string;
  type: Exercise['type'];
  duration_seconds: number | null;
  reps: number | null;
  instructions: string[];
  image_url: string | null;
}

@Injectable({ providedIn: 'root' })
export class RoutineDataService {
  getRoutines(): Routine[] {
    return MOCK_ROUTINES;
  }

  // Future database mapping entry point.
  protected mapRowsToRoutines(routines: RoutineRow[], exercises: ExerciseRow[]): Routine[] {
    return routines.map((routine) => ({
      id: routine.id,
      name: routine.name,
      description: routine.description,
      exercises: exercises
        .filter((exercise) => exercise.routine_id === routine.id)
        .map((exercise) => ({
          id: exercise.id,
          name: exercise.name,
          category: exercise.category,
          type: exercise.type,
          durationSeconds: exercise.duration_seconds ?? undefined,
          reps: exercise.reps ?? undefined,
          instructions: exercise.instructions,
          imageUrl: exercise.image_url ?? undefined,
        })),
    }));
  }
}
