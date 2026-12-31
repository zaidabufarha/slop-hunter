import type { ComponentProps, ReactElement } from "react";

import { cn } from "../lib/cn";

export function Button({ className, ...props }: ComponentProps<"button">): ReactElement {
  return (
    <button
      type="button"
      className={cn(
        "min-h-12 cursor-pointer rounded-full bg-ink px-6 py-2 font-bold text-white",
        "transition-transform hover:scale-104 hover:-rotate-1 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}
