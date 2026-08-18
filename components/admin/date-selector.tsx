"use client";

import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DateSelector({ date }: { date: string }) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="date-picker" className="whitespace-nowrap">
        Editing for
      </Label>
      <Input
        id="date-picker"
        type="date"
        value={date}
        onChange={(e) => router.push(`?date=${e.target.value}`)}
        className="w-auto"
      />
    </div>
  );
}
