import Link from "next/link";
import { AlertTriangle, CalendarClock, UserPlus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { daysUntil, getClientStatus, listClients } from "@/lib/data/admin";

export default async function AdminOverviewPage() {
  const clients = await listClients();

  const active = clients.filter((c) => getClientStatus(c) === "active");
  const upcoming = clients.filter((c) => getClientStatus(c) === "upcoming");
  const expired = clients.filter((c) => getClientStatus(c) === "expired");
  const expiringSoon = active
    .filter((c) => daysUntil(c.access_end) <= 7)
    .sort((a, b) => daysUntil(a.access_end) - daysUntil(b.access_end));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Overview</h1>
          <p className="text-sm text-zinc-500">Snapshot of your client roster.</p>
        </div>
        <Button asChild>
          <Link href="/admin/clients/new">
            <UserPlus className="h-4 w-4" />
            Add client
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total clients" value={clients.length} />
        <StatCard icon={Users} label="Active access" value={active.length} accent="emerald" />
        <StatCard icon={AlertTriangle} label="Expired access" value={expired.length} accent="red" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-amber-600" />
            Expiring within 7 days
          </CardTitle>
        </CardHeader>
        <CardContent>
          {expiringSoon.length === 0 ? (
            <p className="text-sm text-zinc-500">No memberships expiring soon.</p>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {expiringSoon.map((client) => (
                <li key={client.id} className="flex items-center justify-between py-3">
                  <div>
                    <Link href={`/admin/clients/${client.id}`} className="font-medium text-zinc-900 hover:underline">
                      {client.full_name}
                    </Link>
                    <p className="text-xs text-zinc-500">{client.client_id_code}</p>
                  </div>
                  <Badge variant="warning">{daysUntil(client.access_end)} days left</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {upcoming.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming access ({upcoming.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-zinc-200">
              {upcoming.map((client) => (
                <li key={client.id} className="flex items-center justify-between py-3">
                  <Link href={`/admin/clients/${client.id}`} className="font-medium text-zinc-900 hover:underline">
                    {client.full_name}
                  </Link>
                  <span className="text-xs text-zinc-500">Starts {client.access_start}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent = "zinc",
}: {
  icon: typeof Users;
  label: string;
  value: number;
  accent?: "zinc" | "emerald" | "red";
}) {
  const accentClasses = {
    zinc: "bg-zinc-100 text-zinc-700",
    emerald: "bg-emerald-100 text-emerald-700",
    red: "bg-red-100 text-red-700",
  }[accent];

  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-5">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${accentClasses}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-semibold text-zinc-900">{value}</p>
          <p className="text-xs text-zinc-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
