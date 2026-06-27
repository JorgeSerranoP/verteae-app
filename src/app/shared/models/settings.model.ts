export const DIFFICULTY_VALUES = ['easy', 'medium', 'hard'] as const;

export type Difficulty = (typeof DIFFICULTY_VALUES)[number];
