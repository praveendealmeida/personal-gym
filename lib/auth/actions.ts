"use server";

import { redirect } from "next/navigation";
import { clearClientSession } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function clientLogoutAction() {
  await clearClientSession();
  redirect("/login");
}

export async function adminLogoutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
