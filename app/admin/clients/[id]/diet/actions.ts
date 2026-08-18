"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Meal } from "@/lib/supabase/types";

export interface DietFormState {
  error?: string;
  success?: string;
}

export async function saveDietAction(
  clientId: string,
  date: string,
  _prevState: DietFormState,
  formData: FormData,
): Promise<DietFormState> {
  const mealsRaw = String(formData.get("meals") ?? "[]");

  let meals: Meal[];
  try {
    meals = JSON.parse(mealsRaw);
  } catch {
    return { error: "Could not read meals." };
  }

  meals = meals.filter((m) => m.name?.trim());
  if (meals.length === 0) return { error: "Add at least one meal." };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("diet_plans")
    .upsert({ client_id: clientId, date, meals }, { onConflict: "client_id,date" });

  if (error) return { error: "Could not save diet plan." };

  revalidatePath(`/admin/clients/${clientId}/diet`);
  revalidatePath("/dashboard/diet");
  revalidatePath("/dashboard");
  return { success: "Diet plan saved." };
}
