export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  video_url: string | null;
  completed: boolean;
}

export interface Meal {
  time: string;
  name: string;
  items: string[];
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface Client {
  id: string;
  client_id_code: string;
  full_name: string;
  email: string | null;
  password_hash: string;
  access_start: string;
  access_end: string;
  created_at: string;
}

export type ClientPublic = Omit<Client, "password_hash">;

export interface PersonalStat {
  id: string;
  client_id: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  notes: string | null;
  recorded_at: string;
}

export interface WorkoutSchedule {
  id: string;
  client_id: string;
  date: string;
  title: string;
  exercises: Exercise[];
  created_at: string;
}

export interface DietPlan {
  id: string;
  client_id: string;
  date: string;
  meals: Meal[];
  created_at: string;
}
