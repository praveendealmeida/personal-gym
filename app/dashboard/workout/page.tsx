import { Dumbbell } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExerciseChecklist } from "@/components/exercise-checklist";
import { getCurrentClient, getWorkoutForDate, todayISO } from "@/lib/data/client-portal";

export default async function WorkoutPage() {
  const client = await getCurrentClient();
  const today = todayISO();
  const workout = await getWorkoutForDate(client.id, today);

  const completed = workout?.exercises.filter((e) => e.completed).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Today&apos;s Workout</h1>
        <p className="text-sm text-zinc-500">
          {new Date(`${today}T00:00:00`).toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {workout ? (
        <Card>
          <CardHeader>
            <CardTitle>{workout.title}</CardTitle>
            <CardDescription>
              {completed} / {workout.exercises.length} exercises complete
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExerciseChecklist workoutId={workout.id} exercises={workout.exercises} />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Dumbbell className="h-10 w-10 text-zinc-300" />
            <p className="text-sm text-zinc-500">No workout scheduled for today. Enjoy your rest day!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
