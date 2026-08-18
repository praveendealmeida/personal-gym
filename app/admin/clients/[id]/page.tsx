import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Dumbbell, Salad } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AccessPeriodForm, AddStatForm, ResetPasswordForm } from "@/components/admin/client-detail-forms";
import { getClientById, getClientStatus, listStatsForClient } from "@/lib/data/admin";

const statusBadge = {
  active: { label: "Active", variant: "default" as const },
  upcoming: { label: "Upcoming", variant: "secondary" as const },
  expired: { label: "Expired", variant: "destructive" as const },
};

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClientById(id);
  if (!client) notFound();

  const stats = await listStatsForClient(id);
  const status = statusBadge[getClientStatus(client)];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/clients" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
          <ArrowLeft className="h-4 w-4" />
          Back to clients
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-zinc-900">
            {client.full_name}
            <Badge variant={status.variant}>{status.label}</Badge>
          </h1>
          <p className="text-sm text-zinc-500">
            {client.client_id_code}
            {client.email && ` · ${client.email}`}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={`/admin/clients/${id}/workout`}>
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-3 pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Dumbbell className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-zinc-900">Manage workouts</p>
                <p className="text-xs text-zinc-500">Set today&apos;s exercise schedule</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href={`/admin/clients/${id}/diet`}>
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-3 pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Salad className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-zinc-900">Manage diet plan</p>
                <p className="text-xs text-zinc-500">Set today&apos;s meals &amp; macros</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Membership access</CardTitle>
            <CardDescription>Controls when this client can sign in to their dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <AccessPeriodForm clientId={id} accessStart={client.access_start} accessEnd={client.access_end} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Login credentials</CardTitle>
            <CardDescription>Reset the client&apos;s password if they&apos;ve forgotten it.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm clientId={id} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal stats</CardTitle>
          <CardDescription>Log a new check-in and review history.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <AddStatForm clientId={id} />

          {stats.length > 0 && (
            <ul className="divide-y divide-zinc-200 border-t border-zinc-200">
              {stats.map((stat) => (
                <li key={stat.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="flex gap-4">
                    <span className="font-medium text-zinc-900">
                      {stat.weight_kg != null ? `${stat.weight_kg} kg` : "—"}
                    </span>
                    <span className="text-zinc-500">
                      {stat.body_fat_pct != null ? `${stat.body_fat_pct}% BF` : ""}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400">
                    {new Date(stat.recorded_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  {stat.notes && <p className="w-full text-xs text-zinc-500">{stat.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-zinc-400">
        Workout &amp; diet plans shown to the client are scoped to today ({today}). Use the management pages to set
        each day&apos;s schedule.
      </p>
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/clients">Done</Link>
        </Button>
      </div>
    </div>
  );
}
