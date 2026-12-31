import type { ReactElement } from "react";

import type { Segment } from "../engine/analyse";
import { clicheId } from "../lib/cliche-id";
import { cn } from "../lib/cn";

interface HighlightedTextProps {
  readonly paragraphs: readonly (readonly Segment[])[];
  /** The cliché that was jumped to last. */
  readonly activeCliche: number | undefined;
}

export function HighlightedText({ paragraphs, activeCliche }: HighlightedTextProps): ReactElement {
  return (
    <div className="space-y-6 text-lg leading-[1.75] wrap-anywhere whitespace-pre-wrap lg:text-xl lg:leading-[1.75]">
      {paragraphs.map((segments) => (
        <p key={segments[0]?.start}>
          {segments.map(({ start, text, isTinted, cliche }) => {
            const className = cn(
              "rounded-sm box-decoration-clone py-0.5 text-ink",
              isTinted && "bg-tint",
              cliche !== undefined && "bg-cliche font-semibold",
              cliche !== undefined && cliche === activeCliche && "bg-marker text-white",
            );
            return cliche === undefined ? (
              <span key={start} className={className}>
                {text}
              </span>
            ) : (
              <mark key={start} id={clicheId(cliche)} className={className}>
                {text}
              </mark>
            );
          })}
        </p>
      ))}
    </div>
  );
}
