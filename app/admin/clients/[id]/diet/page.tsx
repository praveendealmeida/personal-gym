import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DateSelector } from "@/components/admin/date-selector";
import { DietEditor } from "@/components/admin/diet-editor";
import { getClientById, getDietForClientDate } from "@/lib/data/admin";

export default async function ClientDietPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const { id } = await params;
  const { date: dateParam } = await searchParams;
  const date = dateParam ?? new Date().toISOString().slice(0, 10);

  const client = await getClientById(id);
  if (!client) notFound();

  const diet = await getDietForClientDate(id, date);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/admin/clients/${id}`}
          className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {client.full_name}
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Diet plan</h1>
          <p className="text-sm text-zinc-500">{client.full_name}</p>
        </div>
        <DateSelector date={date} />
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{date}</CardTitle>
          <CardDescription>This is exactly what the client sees on their dashboard for this date.</CardDescription>
        </CardHeader>
        <CardContent>
          <DietEditor clientId={id} date={date} initialMeals={diet?.meals ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
