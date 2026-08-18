"use server";

import { redirect } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { verifyPassword } from "@/lib/auth/password";
import { createClientSession } from "@/lib/auth/session";
import type { Client } from "@/lib/supabase/types";

export interface LoginState {
  error?: string;
}

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const clientIdCode = String(formData.get("client_id_code") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!clientIdCode || !password) {
    return { error: "Please enter your client ID and password." };
  }

  const supabase = createAdminSupabaseClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("client_id_code", clientIdCode)
    .maybeSingle<Client>();

  if (!client) {
    return { error: "Invalid client ID or password." };
  }

  const passwordOk = await verifyPassword(password, client.password_hash);
  if (!passwordOk) {
    return { error: "Invalid client ID or password." };
  }

  await createClientSession({ clientId: client.id, clientCode: client.client_id_code });

  const today = new Date().toISOString().slice(0, 10);
  if (today < client.access_start || today > client.access_end) {
    redirect("/expired");
  }

  redirect("/dashboard");
}
