import "server-only";

import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Client, DietPlan, PersonalStat, WorkoutSchedule } from "@/lib/supabase/types";

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Loads the currently signed-in client. Middleware already enforces that the
 * session exists and the access window is active for /dashboard/*, but we
 * re-verify here too (defense in depth / for pages rendered outside that
 * matcher) before touching any client data.
 */
export async function getCurrentClient(): Promise<Client> {
  const session = await getClientSession();
  if (!session) redirect("/login");

  const supabase = createAdminSupabaseClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", session.clientId)
    .maybeSingle<Client>();

  if (!client) redirect("/login");

  const today = todayISO();
  if (today < client.access_start || today > client.access_end) {
    redirect("/expired");
  }

  return client;
}

export function remainingDays(client: Client) {
  const end = new Date(`${client.access_end}T00:00:00`);
  const today = new Date(`${todayISO()}T00:00:00`);
  return Math.max(0, Math.round((end.getTime() - today.getTime()) / 86_400_000));
}

export async function getWorkoutForDate(clientId: string, date: string) {
  const supabase = createAdminSupabaseClient();
  const { data } = await supabase
    .from("workout_schedules")
    .select("*")
    .eq("client_id", clientId)
    .eq("date", date)
    .maybeSingle<WorkoutSchedule>();
  return data;
}

export async function getDietForDate(clientId: string, date: string) {
  const supabase = createAdminSupabaseClient();
  const { data } = await supabase
    .from("diet_plans")
    .select("*")
    .eq("client_id", clientId)
    .eq("date", date)
    .maybeSingle<DietPlan>();
  return data;
}

export async function getLatestStats(clientId: string, limit = 2) {
  const supabase = createAdminSupabaseClient();
  const { data } = await supabase
    .from("personal_stats")
    .select("*")
    .eq("client_id", clientId)
    .order("recorded_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as PersonalStat[];
}
