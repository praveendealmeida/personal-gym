import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LogoutButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <Button type="submit" variant="ghost" size="sm" className="gap-1.5">
        <LogOut className="h-4 w-4" />
        Log out
      </Button>
    </form>
  );
}
