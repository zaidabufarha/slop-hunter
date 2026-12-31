import type { ReactElement } from "react";

import type { PhraseGroup } from "../engine/analyse";
import { cn } from "../lib/cn";

const TILTS = ["-rotate-1", "rotate-1", "rotate-0"] as const;

export interface Selection {
  readonly key: string;
  /** Which of the phrase's occurrences is showing. */
  readonly turn: number;
}

interface PhraseListProps {
  readonly phrases: readonly PhraseGroup[];
  readonly selection: Selection | undefined;
  readonly onSelect: (phrase: PhraseGroup) => void;
}

interface CountProps {
  readonly total: number;
  /** Which occurrence is showing, if the phrase is selected. */
  readonly turn: number | undefined;
}

/** "×3", or "2/3" once selected. Always as wide as "3/3", so stickers never move when clicked. */
function Count({ total, turn }: CountProps): ReactElement {
  if (total === 1) return <span>×1</span>;
  return (
    <span className="inline-grid tabular-nums *:col-start-1 *:row-start-1">
      <span className="invisible">{`${String(total)}/${String(total)}`}</span>
      <span>
        {turn === undefined ? `×${String(total)}` : `${String(turn + 1)}/${String(total)}`}
      </span>
    </span>
  );
}

/** Stickers: one swipeable row on a phone, a wall of them on anything wider. */
export function PhraseList({ phrases, selection, onSelect }: PhraseListProps): ReactElement {
  return (
    <ul
      className={cn(
        "-mx-4 flex gap-2.5 overflow-x-auto px-4 py-2",
        "sm:mx-0 sm:max-h-[34vh] sm:flex-wrap sm:gap-y-3.5 sm:overflow-x-hidden sm:overflow-y-auto sm:px-1",
      )}
    >
      {phrases.map((phrase, index) => {
        const isSelected = selection?.key === phrase.key;
        return (
          <li key={phrase.key} className="max-w-[85vw] shrink-0 sm:max-w-full">
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                onSelect(phrase);
              }}
              className={cn(
                "min-h-11 cursor-pointer rounded-md border-3 border-ink px-3.5 py-1.5 text-left leading-tight font-bold",
                "transition-transform hover:scale-105 hover:rotate-0 motion-reduce:transition-none",
                index % 3 === 1 ? "bg-sun" : "bg-white",
                TILTS[index % TILTS.length],
                isSelected && "bg-marker text-white",
              )}
            >
              {phrase.label}{" "}
              <Count
                total={phrase.occurrences.length}
                turn={isSelected ? selection.turn : undefined}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
