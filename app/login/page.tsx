"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Dumbbell className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-900">PeakForm Coaching</h1>
          <p className="text-sm text-zinc-500">Sign in to view your workouts, diet plan &amp; progress.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Client Login</CardTitle>
            <CardDescription>Use the client ID and password your trainer gave you.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="client_id_code">Client ID</Label>
                <Input
                  id="client_id_code"
                  name="client_id_code"
                  placeholder="e.g. DEMO001"
                  autoCapitalize="characters"
                  autoComplete="username"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">Password / PIN</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>

              {state.error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
              )}

              <Button type="submit" className="mt-2" disabled={isPending}>
                {isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Trainer?{" "}
          <Link href="/admin/login" className="font-medium text-zinc-500 underline underline-offset-2">
            Sign in to the admin console
          </Link>
        </p>
      </div>
    </main>
  );
}
