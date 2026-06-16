// ============================================================================
// Pulse Fit — Type Definitions
// ============================================================================

export type ExerciseCategory =
  | 'strength'
  | 'cardio'
  | 'flexibility'
  | 'core'
  | 'balance';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  /** Primary target muscle group */
  muscle: string;
  /** Either a number of reps OR duration-based (seconds) */
  metric: 'reps' | 'time';
  /** reps count or seconds, depending on `metric` */
  target: number;
  /** rest period in seconds after completing the set */
  rest: number;
  sets: number;
  /** estimated calories burned per set */
  caloriesPerSet: number;
  /** emoji used as a lightweight visual in the UI */
  emoji: string;
  instructions: string[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  tagline: string;
  description: string;
  difficulty: Difficulty;
  category: ExerciseCategory;
  /** approximate duration in minutes */
  durationMin: number;
  estimatedCalories: number;
  accent: string; // hex color for theming cards
  emoji: string;
  exercises: Exercise[];
}

export interface CompletedSet {
  reps: number;
  completed: boolean;
}

export interface WorkoutSessionRecord {
  id: string;
  planId: string;
  planName: string;
  date: string; // ISO string
  durationSec: number;
  caloriesBurned: number;
  completedExercises: number;
  totalExercises: number;
}

/** A single day's aggregated metrics */
export interface DailyStats {
  date: string; // YYYY-MM-DD
  steps: number;
  caloriesBurned: number;
  activeMinutes: number;
  workouts: number;
  /** goals used to compute ring percentages (0-1) */
  goals: {
    steps: number;
    calories: number;
    activeMinutes: number;
  };
}

export interface HealthSummary {
  steps: number;
  calories: number;
  activeMinutes: number;
  distanceMeters: number;
  source: 'healthkit' | 'googlefit' | 'manual' | 'unavailable';
  connected: boolean;
}
