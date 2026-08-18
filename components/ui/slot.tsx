import * as React from "react";

/** Minimal asChild helper (avoids pulling in @radix-ui/react-slot). */
export function Slot({ children, ...props }: React.HTMLAttributes<HTMLElement>) {
  if (!React.isValidElement(children)) return null;
  return React.cloneElement(
    children as React.ReactElement<Record<string, unknown>>,
    props,
  );
}
