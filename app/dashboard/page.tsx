import Link from "next/link";
import { ArrowRight, Scale, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CountdownBanner } from "@/components/countdown-banner";
import {
  getCurrentClient,
  getDietForDate,
  getLatestStats,
  getWorkoutForDate,
  remainingDays,
  todayISO,
} from "@/lib/data/client-portal";

export default async function DashboardOverviewPage() {
  const client = await getCurrentClient();
  const today = todayISO();

  const [workout, diet, stats] = await Promise.all([
    getWorkoutForDate(client.id, today),
    getDietForDate(client.id, today),
    getLatestStats(client.id, 2),
  ]);

  const latest = stats[0];
  const previous = stats[1];
  const weightDelta =
    latest?.weight_kg != null && previous?.weight_kg != null
      ? +(latest.weight_kg - previous.weight_kg).toFixed(1)
      : null;

  const totalCalories = diet?.meals.reduce((sum, m) => sum + m.calories, 0) ?? 0;
  const completedExercises = workout?.exercises.filter((e) => e.completed).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Welcome back, {client.full_name.split(" ")[0]}</h1>
        <p className="text-sm text-zinc-500">
          Here&apos;s what&apos;s on today,{" "}
          {new Date(`${today}T00:00:00`).toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
          .
        </p>
      </div>

      <CountdownBanner remainingDays={remainingDays(client)} accessEnd={client.access_end} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/workout">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Today&apos;s Workout
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {workout ? (
                <>
                  <p className="font-medium text-zinc-900">{workout.title}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {completedExercises} / {workout.exercises.length} exercises complete
                  </p>
                </>
              ) : (
                <p className="text-sm text-zinc-500">No workout scheduled for today. Rest up!</p>
              )}
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/diet">
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Today&apos;s Diet Plan
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {diet ? (
                <>
                  <p className="font-medium text-zinc-900">{diet.meals.length} meals planned</p>
                  <p className="mt-1 text-sm text-zinc-500">{totalCalories} kcal total</p>
                </>
              ) : (
                <p className="text-sm text-zinc-500">No diet plan set for today.</p>
              )}
            </CardContent>
          </Card>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Stats</CardTitle>
        </CardHeader>
        <CardContent>
          {latest ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Scale className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-zinc-900">
                    {latest.weight_kg != null ? `${latest.weight_kg} kg` : "—"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Weight
                    {weightDelta != null && (
                      <span className={weightDelta <= 0 ? "text-emerald-600" : "text-amber-600"}>
                        {" "}
                        ({weightDelta > 0 ? "+" : ""}
                        {weightDelta} kg)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Percent className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-zinc-900">
                    {latest.body_fat_pct != null ? `${latest.body_fat_pct}%` : "—"}
                  </p>
                  <p className="text-xs text-zinc-500">Body fat</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-500">No stats recorded yet. Your trainer will log these after check-ins.</p>
          )}
          {latest?.notes && <p className="mt-4 text-sm text-zinc-600">&ldquo;{latest.notes}&rdquo;</p>}
        </CardContent>
      </Card>
    </div>
  );
}
