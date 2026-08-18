"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Exercise } from "@/lib/supabase/types";

export interface WorkoutFormState {
  error?: string;
  success?: string;
}

export async function saveWorkoutAction(
  clientId: string,
  date: string,
  _prevState: WorkoutFormState,
  formData: FormData,
): Promise<WorkoutFormState> {
  const title = String(formData.get("title") ?? "").trim();
  const exercisesRaw = String(formData.get("exercises") ?? "[]");

  if (!title) return { error: "Give this workout a title." };

  let exercises: Exercise[];
  try {
    exercises = JSON.parse(exercisesRaw);
  } catch {
    return { error: "Could not read exercises." };
  }

  exercises = exercises.filter((e) => e.name?.trim());
  if (exercises.length === 0) return { error: "Add at least one exercise." };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("workout_schedules")
    .upsert({ client_id: clientId, date, title, exercises }, { onConflict: "client_id,date" });

  if (error) return { error: "Could not save workout." };

  revalidatePath(`/admin/clients/${clientId}/workout`);
  revalidatePath("/dashboard/workout");
  revalidatePath("/dashboard");
  return { success: "Workout saved." };
}

export async function deleteWorkoutAction(clientId: string, date: string) {
  const supabase = await createServerSupabaseClient();
  await supabase.from("workout_schedules").delete().eq("client_id", clientId).eq("date", date);
  revalidatePath(`/admin/clients/${clientId}/workout`);
  revalidatePath("/dashboard/workout");
}
