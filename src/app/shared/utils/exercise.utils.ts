import { Exercise } from '../models/exercise.model';

/** Estimates the total duration of a list of exercises in minutes. */
export function getEstimatedMinutes(exercises: Exercise[]): number {
  const totalSeconds = exercises.reduce((sum, e) => {
    if (e.type === 'duration') return sum + (e.durationSeconds ?? 30);
    return sum + (e.reps ?? 10) * 4; // ~4s per rep
  }, 0);
  return Math.ceil(totalSeconds / 60);
}
