export type ExerciseType = 'duration' | 'reps';
export type TileState = 'pending' | 'active' | 'completed';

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

export interface Routine {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
}
