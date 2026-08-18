"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClientAction, type NewClientState } from "./actions";

const initialState: NewClientState = {};

function defaultDate(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export default function NewClientPage() {
  const [state, formAction, isPending] = useActionState(createClientAction, initialState);
  const [accessStart] = useState(() => defaultDate(0));
  const [accessEnd] = useState(() => defaultDate(30));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/clients" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
          <ArrowLeft className="h-4 w-4" />
          Back to clients
        </Link>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Add a new client</CardTitle>
          <CardDescription>Set up their login and initial membership access period.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" name="full_name" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email (optional)</Label>
                <Input id="email" name="email" type="email" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="client_id_code">Client ID</Label>
                <Input id="client_id_code" name="client_id_code" placeholder="e.g. JSMITH01" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">Password / PIN</Label>
                <Input id="password" name="password" type="text" placeholder="Min. 4 characters" required />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="access_start">Access start</Label>
                <Input id="access_start" name="access_start" type="date" defaultValue={accessStart} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="access_end">Access end</Label>
                <Input id="access_end" name="access_end" type="date" defaultValue={accessEnd} required />
              </div>
            </div>

            {state.error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
            )}

            <Button type="submit" className="mt-2 self-start" disabled={isPending}>
              {isPending ? "Creating..." : "Create client"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
