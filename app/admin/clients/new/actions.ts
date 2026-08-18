"use server";

import { redirect } from "next/navigation";
import { hashPassword } from "@/lib/auth/password";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface NewClientState {
  error?: string;
}

export async function createClientAction(_prevState: NewClientState, formData: FormData): Promise<NewClientState> {
  const clientIdCode = String(formData.get("client_id_code") ?? "").trim().toUpperCase();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const accessStart = String(formData.get("access_start") ?? "");
  const accessEnd = String(formData.get("access_end") ?? "");

  if (!clientIdCode || !fullName || !password || !accessStart || !accessEnd) {
    return { error: "Please fill in all required fields." };
  }

  if (password.length < 4) {
    return { error: "Password must be at least 4 characters." };
  }

  if (accessEnd < accessStart) {
    return { error: "Access end date must be on or after the start date." };
  }

  const passwordHash = await hashPassword(password);
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("clients")
    .insert({
      client_id_code: clientIdCode,
      full_name: fullName,
      email: email || null,
      password_hash: passwordHash,
      access_start: accessStart,
      access_end: accessEnd,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "That client ID is already taken. Choose another." };
    }
    return { error: "Something went wrong creating the client. Please try again." };
  }

  redirect(`/admin/clients/${data.id}`);
}
