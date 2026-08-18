"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  addStatAction,
  resetPasswordAction,
  updateAccessAction,
  type FormActionState,
} from "@/app/admin/clients/[id]/actions";

const initialState: FormActionState = {};

function FormMessage({ state }: { state: FormActionState }) {
  if (state.error) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  if (state.success) return <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p>;
  return null;
}

export function AccessPeriodForm({
  clientId,
  accessStart,
  accessEnd,
}: {
  clientId: string;
  accessStart: string;
  accessEnd: string;
}) {
  const boundAction = updateAccessAction.bind(null, clientId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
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
      <FormMessage state={state} />
      <Button type="submit" className="self-start" disabled={isPending}>
        {isPending ? "Saving..." : "Update access period"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ clientId }: { clientId: string }) {
  const boundAction = resetPasswordAction.bind(null, clientId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">New password / PIN</Label>
        <Input id="password" name="password" type="text" placeholder="Min. 4 characters" required />
      </div>
      <FormMessage state={state} />
      <Button type="submit" variant="outline" className="self-start" disabled={isPending}>
        {isPending ? "Saving..." : "Reset password"}
      </Button>
    </form>
  );
}

export function AddStatForm({ clientId }: { clientId: string }) {
  const boundAction = addStatAction.bind(null, clientId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="weight_kg">Weight (kg)</Label>
          <Input id="weight_kg" name="weight_kg" type="number" step="0.1" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="body_fat_pct">Body fat %</Label>
          <Input id="body_fat_pct" name="body_fat_pct" type="number" step="0.1" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Check-in notes..." />
      </div>
      <FormMessage state={state} />
      <Button type="submit" className="self-start" disabled={isPending}>
        {isPending ? "Logging..." : "Log stat entry"}
      </Button>
    </form>
  );
}
