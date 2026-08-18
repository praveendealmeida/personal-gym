import Link from "next/link";
import { Dumbbell, LayoutDashboard, Salad } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { clientLogoutAction } from "@/lib/auth/actions";
import { getCurrentClient } from "@/lib/data/client-portal";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/workout", label: "Workout", icon: Dumbbell },
  { href: "/dashboard/diet", label: "Diet Plan", icon: Salad },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const client = await getCurrentClient();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-zinc-900">{client.full_name}</p>
            <p className="text-xs text-zinc-500">{client.client_id_code}</p>
          </div>
          <LogoutButton action={clientLogoutAction} />
        </div>
        <nav className="mx-auto flex max-w-3xl gap-1 px-4 pb-2">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
