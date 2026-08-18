import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";

export function CountdownBanner({
  remainingDays,
  accessEnd,
}: {
  remainingDays: number;
  accessEnd: string;
}) {
  const urgent = remainingDays <= 7;
  const critical = remainingDays <= 2;

  const formattedEnd = new Date(`${accessEnd}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm",
        critical
          ? "border-red-200 bg-red-50 text-red-800"
          : urgent
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      <CalendarClock className="h-5 w-5 shrink-0" />
      <p>
        <span className="font-semibold">
          {remainingDays} {remainingDays === 1 ? "day" : "days"} remaining
        </span>{" "}
        on your membership — access ends {formattedEnd}.
        {critical && " Contact your trainer soon to renew."}
      </p>
    </div>
  );
}
