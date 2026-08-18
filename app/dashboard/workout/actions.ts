"use server";

import { revalidatePath } from "next/cache";
import { getClientSession } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Exercise, WorkoutSchedule } from "@/lib/supabase/types";

export async function toggleExerciseAction(workoutId: string, exerciseIndex: number, completed: boolean) {
  const session = await getClientSession();
  if (!session) throw new Error("Not authenticated");

  const supabase = createAdminSupabaseClient();

  const { data: workout } = await supabase
    .from("workout_schedules")
    .select("*")
    .eq("id", workoutId)
    .maybeSingle<WorkoutSchedule>();

  if (!workout || workout.client_id !== session.clientId) {
    throw new Error("Not found");
  }

  const exercises: Exercise[] = workout.exercises.map((exercise, index) =>
    index === exerciseIndex ? { ...exercise, completed } : exercise,
  );

  await supabase.from("workout_schedules").update({ exercises }).eq("id", workoutId);

  revalidatePath("/dashboard/workout");
  revalidatePath("/dashboard");
}
