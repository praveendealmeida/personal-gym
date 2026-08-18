import Link from "next/link";
import { UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getClientStatus, listClients, type ClientStatus } from "@/lib/data/admin";

const statusBadge: Record<ClientStatus, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  active: { label: "Active", variant: "default" },
  upcoming: { label: "Upcoming", variant: "secondary" },
  expired: { label: "Expired", variant: "destructive" },
};

export default async function ClientsPage() {
  const clients = await listClients();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Clients</h1>
          <p className="text-sm text-zinc-500">{clients.length} total</p>
        </div>
        <Button asChild>
          <Link href="/admin/clients/new">
            <UserPlus className="h-4 w-4" />
            Add client
          </Link>
        </Button>
      </div>

      <Card>
        {clients.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            No clients yet. Add your first client to get started.
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Client ID</th>
                  <th className="px-5 py-3 font-medium">Access window</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {clients.map((client) => {
                  const status = statusBadge[getClientStatus(client)];
                  return (
                    <tr key={client.id} className="hover:bg-zinc-50">
                      <td className="px-5 py-3">
                        <Link href={`/admin/clients/${client.id}`} className="font-medium text-zinc-900 hover:underline">
                          {client.full_name}
                        </Link>
                        {client.email && <p className="text-xs text-zinc-500">{client.email}</p>}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-zinc-600">{client.client_id_code}</td>
                      <td className="px-5 py-3 text-xs text-zinc-600">
                        {client.access_start} &rarr; {client.access_end}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
