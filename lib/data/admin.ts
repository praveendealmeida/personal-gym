import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Client, DietPlan, PersonalStat, WorkoutSchedule } from "@/lib/supabase/types";

export type ClientStatus = "active" | "upcoming" | "expired";

export function getClientStatus(client: Pick<Client, "access_start" | "access_end">): ClientStatus {
  const today = new Date().toISOString().slice(0, 10);
  if (today < client.access_start) return "upcoming";
  if (today > client.access_end) return "expired";
  return "active";
}

export function daysUntil(dateISO: string) {
  const target = new Date(`${dateISO}T00:00:00`);
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00");
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export async function listClients() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("clients")
    .select("id, client_id_code, full_name, email, access_start, access_end, created_at")
    .order("created_at", { ascending: false });
  return (data ?? []) as Omit<Client, "password_hash">[];
}

export async function getClientById(id: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("clients")
    .select("id, client_id_code, full_name, email, access_start, access_end, created_at")
    .eq("id", id)
    .maybeSingle<Omit<Client, "password_hash">>();
  return data;
}

export async function listStatsForClient(clientId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("personal_stats")
    .select("*")
    .eq("client_id", clientId)
    .order("recorded_at", { ascending: false });
  return (data ?? []) as PersonalStat[];
}

export async function getWorkoutForClientDate(clientId: string, date: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("workout_schedules")
    .select("*")
    .eq("client_id", clientId)
    .eq("date", date)
    .maybeSingle<WorkoutSchedule>();
  return data;
}

export async function getDietForClientDate(clientId: string, date: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("diet_plans")
    .select("*")
    .eq("client_id", clientId)
    .eq("date", date)
    .maybeSingle<DietPlan>();
  return data;
}
