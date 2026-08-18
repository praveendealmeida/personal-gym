import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";
import { getClientSession } from "@/lib/auth/session";
import { clientLogoutAction } from "@/lib/auth/actions";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { Client } from "@/lib/supabase/types";

export default async function ExpiredPage() {
  const session = await getClientSession();
  if (!session) redirect("/login");

  const supabase = createAdminSupabaseClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", session.clientId)
    .maybeSingle<Client>();

  if (!client) redirect("/login");

  const today = new Date().toISOString().slice(0, 10);
  const notYetStarted = today < client.access_start;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-900">
            {notYetStarted ? "Access not started yet" : "Membership access has ended"}
          </h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hi {client.full_name.split(" ")[0]},</CardTitle>
            <CardDescription>
              {notYetStarted
                ? `Your access begins on ${formatDate(client.access_start)}.`
                : `Your access period ended on ${formatDate(client.access_end)}.`}{" "}
              Please contact your trainer to renew or activate your membership.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LogoutButton action={clientLogoutAction} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
