export type ExerciseType = 'duration' | 'reps';

export interface Exercise {
  id: string;
  name: string;
  category: string;
  type: ExerciseType;
  durationSeconds?: number;
  reps?: number;
  instructions: string[];
  imageUrl?: string;
}
