import { type ReactElement, type ReactNode, useEffect, useRef } from "react";

import { MIN_WORDS } from "../engine/text";
import type { Verdict } from "../engine/verdict";
import { cn } from "../lib/cn";
import { quipFor } from "../lib/quip";

const ROUGH_HEADLINES = {
  all: "Sounds like AI",
  part: "Partly sounds like AI",
  none: "Doesn’t sound like AI",
} as const;

function PercentHeadline({ percent }: { readonly percent: number }): ReactElement {
  const isExact = percent === 0 || percent === 100;
  return (
    <span className="flex flex-wrap items-center gap-x-8 gap-y-1">
      <span className="text-[clamp(7.5rem,17vw,15rem)] leading-[1.05]">{percent}%</span>{" "}
      <span className="min-w-0 flex-1 basis-64 text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.12]">
        {isExact ? "of this text sounds like AI" : "or so of this text sounds like AI"}
      </span>
    </span>
  );
}

function describe(verdict: Verdict): ReactNode {
  switch (verdict.kind) {
    case "percent": {
      return <PercentHeadline percent={verdict.percent} />;
    }
    case "rough": {
      return ROUGH_HEADLINES[verdict.extent];
    }
    case "too-short": {
      return "Too short to tell";
    }
  }
}

export function Headline({ verdict }: { readonly verdict: Verdict }): ReactElement {
  const ref = useRef<HTMLHeadingElement>(null);

  // The results replace the paste screen, so take keyboard and screen-reader users to them.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="min-w-0">
      <h1
        ref={ref}
        tabIndex={-1}
        className={cn(
          "font-display uppercase outline-none",
          verdict.kind !== "percent" && "text-[clamp(3.25rem,9vw,8rem)] leading-[1.08]",
        )}
      >
        {describe(verdict)}
      </h1>
      {verdict.kind === "percent" && (
        <p className="mt-4 ml-1 w-fit -rotate-2 border-3 border-ink bg-tomato px-4 py-1 font-display text-2xl uppercase lg:text-3xl">
          {quipFor(verdict.percent)}
        </p>
      )}
      {verdict.kind === "too-short" && (
        <p className="mt-2 text-lg lg:text-xl">
          We need at least {MIN_WORDS} words to take a guess. We still checked for clichés.
        </p>
      )}
    </div>
  );
}
