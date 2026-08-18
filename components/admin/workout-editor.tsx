"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveWorkoutAction, type WorkoutFormState } from "@/app/admin/clients/[id]/workout/actions";
import type { Exercise } from "@/lib/supabase/types";

const emptyExercise: Exercise = { name: "", sets: 3, reps: "10-12", rest: "60s", video_url: null, completed: false };

const initialState: WorkoutFormState = {};

export function WorkoutEditor({
  clientId,
  date,
  initialTitle,
  initialExercises,
}: {
  clientId: string;
  date: string;
  initialTitle: string;
  initialExercises: Exercise[];
}) {
  const boundAction = saveWorkoutAction.bind(null, clientId, date);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [title, setTitle] = useState(initialTitle);
  const [exercises, setExercises] = useState<Exercise[]>(
    initialExercises.length > 0 ? initialExercises : [emptyExercise],
  );

  function updateExercise(index: number, patch: Partial<Exercise>) {
    setExercises((prev) => prev.map((ex, i) => (i === index ? { ...ex, ...patch } : ex)));
  }

  function removeExercise(index: number) {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="title">Workout title</Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Push Day — Chest & Triceps"
          required
        />
      </div>

      <div className="flex flex-col gap-4">
        {exercises.map((exercise, index) => (
          <div key={index} className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Exercise {index + 1}</span>
              <button
                type="button"
                onClick={() => removeExercise(index)}
                className="text-zinc-400 hover:text-red-600"
                aria-label="Remove exercise"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <Input
              placeholder="Exercise name"
              value={exercise.name}
              onChange={(e) => updateExercise(index, { name: e.target.value })}
            />
            <div className="grid grid-cols-3 gap-3">
              <Input
                type="number"
                min={1}
                placeholder="Sets"
                value={exercise.sets}
                onChange={(e) => updateExercise(index, { sets: Number(e.target.value) })}
              />
              <Input
                placeholder="Reps (e.g. 8-10)"
                value={exercise.reps}
                onChange={(e) => updateExercise(index, { reps: e.target.value })}
              />
              <Input
                placeholder="Rest (e.g. 60s)"
                value={exercise.rest}
                onChange={(e) => updateExercise(index, { rest: e.target.value })}
              />
            </div>
            <Input
              placeholder="Demo video URL (optional)"
              value={exercise.video_url ?? ""}
              onChange={(e) => updateExercise(index, { video_url: e.target.value || null })}
            />
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setExercises((prev) => [...prev, { ...emptyExercise }])}
      >
        <Plus className="h-4 w-4" />
        Add exercise
      </Button>

      <input type="hidden" name="exercises" value={JSON.stringify(exercises)} />

      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>}

      <Button type="submit" className="self-start" disabled={isPending}>
        {isPending ? "Saving..." : "Save workout"}
      </Button>
    </form>
  );
}
