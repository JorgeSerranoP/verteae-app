export type ExerciseType = 'duration' | 'reps';

export interface Exercise {
  id: string;
  name: string;
  category: string;
  cue: string;
  type: ExerciseType;
  durationSeconds?: number;
  reps?: number;
  instructions: string[];
  imageUrl?: string;
}
