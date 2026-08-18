import { Salad } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentClient, getDietForDate, todayISO } from "@/lib/data/client-portal";

export default async function DietPage() {
  const client = await getCurrentClient();
  const today = todayISO();
  const diet = await getDietForDate(client.id, today);

  const totals = diet?.meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Today&apos;s Diet Plan</h1>
        <p className="text-sm text-zinc-500">
          {new Date(`${today}T00:00:00`).toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {diet && diet.meals.length > 0 && totals ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Daily Totals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3 text-center">
                <Macro label="Calories" value={`${totals.calories}`} unit="kcal" />
                <Macro label="Protein" value={`${totals.protein}`} unit="g" />
                <Macro label="Carbs" value={`${totals.carbs}`} unit="g" />
                <Macro label="Fats" value={`${totals.fats}`} unit="g" />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            {diet.meals
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((meal, index) => (
                <Card key={`${meal.name}-${index}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{meal.name}</span>
                      <Badge variant="secondary">{meal.time}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="mb-3 list-inside list-disc text-sm text-zinc-600">
                      {meal.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
                      <Badge>{meal.calories} kcal</Badge>
                      <Badge variant="secondary">{meal.protein}g protein</Badge>
                      <Badge variant="secondary">{meal.carbs}g carbs</Badge>
                      <Badge variant="secondary">{meal.fats}g fats</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Salad className="h-10 w-10 text-zinc-300" />
            <p className="text-sm text-zinc-500">No diet plan set for today.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Macro({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <p className="text-lg font-semibold text-zinc-900">{value}</p>
      <p className="text-xs text-zinc-500">
        {unit} {label}
      </p>
    </div>
  );
}
