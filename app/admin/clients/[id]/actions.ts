"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "@/lib/auth/password";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface FormActionState {
  error?: string;
  success?: string;
}

export async function updateAccessAction(
  clientId: string,
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const accessStart = String(formData.get("access_start") ?? "");
  const accessEnd = String(formData.get("access_end") ?? "");

  if (!accessStart || !accessEnd) {
    return { error: "Both dates are required." };
  }
  if (accessEnd < accessStart) {
    return { error: "Access end date must be on or after the start date." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("clients")
    .update({ access_start: accessStart, access_end: accessEnd })
    .eq("id", clientId);

  if (error) return { error: "Could not update access period." };

  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/admin/clients");
  revalidatePath("/admin");
  return { success: "Access period updated." };
}

export async function resetPasswordAction(
  clientId: string,
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 4) {
    return { error: "Password must be at least 4 characters." };
  }

  const passwordHash = await hashPassword(password);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("clients").update({ password_hash: passwordHash }).eq("id", clientId);

  if (error) return { error: "Could not reset password." };

  return { success: "Password updated." };
}

export async function addStatAction(
  clientId: string,
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const weightRaw = String(formData.get("weight_kg") ?? "");
  const bodyFatRaw = String(formData.get("body_fat_pct") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();

  const weight_kg = weightRaw ? Number(weightRaw) : null;
  const body_fat_pct = bodyFatRaw ? Number(bodyFatRaw) : null;

  if (weight_kg == null && body_fat_pct == null && !notes) {
    return { error: "Add at least a weight, body fat % or note." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("personal_stats").insert({
    client_id: clientId,
    weight_kg,
    body_fat_pct,
    notes: notes || null,
  });

  if (error) return { error: "Could not save stat entry." };

  revalidatePath(`/admin/clients/${clientId}`);
  return { success: "Stat entry logged." };
}
