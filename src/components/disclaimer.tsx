import type { ReactElement, ReactNode } from "react";

import { cn } from "../lib/cn";

interface DisclaimerProps {
  readonly className?: string;
  readonly children: ReactNode;
}

export function Disclaimer({ className, children }: DisclaimerProps): ReactElement {
  return (
    <div className={cn("text-lg leading-snug lg:text-xl", className)}>
      <p className="mb-1.5 text-2xl leading-tight font-bold">This isn’t a perfect AI detector.</p>
      <p>{children}</p>
    </div>
  );
}
