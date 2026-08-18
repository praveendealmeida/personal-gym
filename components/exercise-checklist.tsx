"use client";

import { useTransition } from "react";
import { CheckCircle2, Circle, Clock, PlayCircle, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Exercise } from "@/lib/supabase/types";
import { toggleExerciseAction } from "@/app/dashboard/workout/actions";

export function ExerciseChecklist({ workoutId, exercises }: { workoutId: string; exercises: Exercise[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <ul className="flex flex-col divide-y divide-zinc-200">
      {exercises.map((exercise, index) => (
        <li key={`${exercise.name}-${index}`} className="flex items-start gap-3 py-4">
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(() => {
                toggleExerciseAction(workoutId, index, !exercise.completed);
              })
            }
            className="mt-0.5 shrink-0 text-emerald-600 disabled:opacity-50"
            aria-label={exercise.completed ? "Mark incomplete" : "Mark complete"}
          >
            {exercise.completed ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6 text-zinc-300" />}
          </button>

          <div className="flex-1">
            <p className={cn("font-medium text-zinc-900", exercise.completed && "text-zinc-400 line-through")}>
              {exercise.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <Repeat className="h-3.5 w-3.5" />
                {exercise.sets} sets &times; {exercise.reps}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {exercise.rest} rest
              </span>
              {exercise.video_url && (
                <a
                  href={exercise.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-emerald-700 hover:underline"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Watch demo
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
