"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveDietAction, type DietFormState } from "@/app/admin/clients/[id]/diet/actions";
import type { Meal } from "@/lib/supabase/types";

const emptyMeal: Meal = { time: "08:00", name: "", items: [""], calories: 0, protein: 0, carbs: 0, fats: 0 };

const initialState: DietFormState = {};

export function DietEditor({ clientId, date, initialMeals }: { clientId: string; date: string; initialMeals: Meal[] }) {
  const boundAction = saveDietAction.bind(null, clientId, date);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [meals, setMeals] = useState<Meal[]>(initialMeals.length > 0 ? initialMeals : [{ ...emptyMeal }]);

  function updateMeal(index: number, patch: Partial<Meal>) {
    setMeals((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  function updateItem(mealIndex: number, itemIndex: number, value: string) {
    setMeals((prev) =>
      prev.map((m, i) =>
        i === mealIndex ? { ...m, items: m.items.map((it, j) => (j === itemIndex ? value : it)) } : m,
      ),
    );
  }

  function addItem(mealIndex: number) {
    setMeals((prev) => prev.map((m, i) => (i === mealIndex ? { ...m, items: [...m.items, ""] } : m)));
  }

  function removeItem(mealIndex: number, itemIndex: number) {
    setMeals((prev) =>
      prev.map((m, i) => (i === mealIndex ? { ...m, items: m.items.filter((_, j) => j !== itemIndex) } : m)),
    );
  }

  function removeMeal(index: number) {
    setMeals((prev) => prev.filter((_, i) => i !== index));
  }

  const cleanedMeals = meals.map((m) => ({ ...m, items: m.items.filter((it) => it.trim()) }));

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        {meals.map((meal, index) => (
          <div key={index} className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Meal {index + 1}</span>
              <button
                type="button"
                onClick={() => removeMeal(index)}
                className="text-zinc-400 hover:text-red-600"
                aria-label="Remove meal"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                type="time"
                value={meal.time}
                onChange={(e) => updateMeal(index, { time: e.target.value })}
              />
              <Input
                placeholder="Meal name (e.g. Breakfast)"
                value={meal.name}
                onChange={(e) => updateMeal(index, { name: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              {meal.items.map((item, itemIndex) => (
                <div key={itemIndex} className="flex items-center gap-2">
                  <Input
                    placeholder="Food item"
                    value={item}
                    onChange={(e) => updateItem(index, itemIndex, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(index, itemIndex)}
                    className="text-zinc-400 hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => addItem(index)}>
                <Plus className="h-3.5 w-3.5" />
                Add item
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <Input
                type="number"
                placeholder="kcal"
                value={meal.calories}
                onChange={(e) => updateMeal(index, { calories: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="Protein g"
                value={meal.protein}
                onChange={(e) => updateMeal(index, { protein: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="Carbs g"
                value={meal.carbs}
                onChange={(e) => updateMeal(index, { carbs: Number(e.target.value) })}
              />
              <Input
                type="number"
                placeholder="Fats g"
                value={meal.fats}
                onChange={(e) => updateMeal(index, { fats: Number(e.target.value) })}
              />
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setMeals((prev) => [...prev, { ...emptyMeal, items: [""] }])}
      >
        <Plus className="h-4 w-4" />
        Add meal
      </Button>

      <input type="hidden" name="meals" value={JSON.stringify(cleanedMeals)} />

      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>}

      <Button type="submit" className="self-start" disabled={isPending}>
        {isPending ? "Saving..." : "Save diet plan"}
      </Button>
    </form>
  );
}
