import { type ReactElement, use, useMemo, useState } from "react";

import { analyse, type Engine, type PhraseGroup } from "../engine/analyse";
import { clicheId } from "../lib/cliche-id";
import { Button } from "./button";
import { Disclaimer } from "./disclaimer";
import { Headline } from "./headline";
import { HighlightedText } from "./highlighted-text";
import { PhraseList, type Selection } from "./phrase-list";

interface ResultsScreenProps {
  readonly enginePromise: Promise<Engine>;
  readonly text: string;
  readonly onEdit: () => void;
}

function describeCount(count: number): string {
  if (count === 0) return "No clichés found. Nice.";
  if (count === 1) return "1 cliché. Tap it to jump to it.";
  return `${String(count)} clichés. Tap one to jump to it, tap again for the next.`;
}

export function ResultsScreen({ enginePromise, text, onEdit }: ResultsScreenProps): ReactElement {
  const engine = use(enginePromise);
  const { cliches, paragraphs, phrases, verdict } = useMemo(
    () => analyse(engine, text),
    [engine, text],
  );
  const [selection, setSelection] = useState<Selection>();
  const selected = phrases.find(({ key }) => key === selection?.key);

  function jumpTo({ key, occurrences }: PhraseGroup): void {
    const turn = selection?.key === key ? (selection.turn + 1) % occurrences.length : 0;
    setSelection({ key, turn });
    const target = occurrences[turn];
    if (target !== undefined) {
      document.querySelector(`#${clicheId(target)}`)?.scrollIntoView({ block: "center" });
    }
  }

  return (
    <main>
      <div className="grid items-center gap-5 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12 lg:px-14">
        <Headline verdict={verdict} />
        <Disclaimer>
          People write clichés too. Find the bits that sound like AI, then decide what to change.
        </Disclaimer>
      </div>
      <section
        aria-label="Clichés"
        className="sticky top-0 border-y-4 border-ink bg-tomato px-4 pt-3 pb-2 sm:px-8 lg:px-14 lg:pt-4 lg:pb-3"
      >
        <h2 className="font-bold sm:text-lg lg:text-xl">{describeCount(cliches.length)}</h2>
        {phrases.length > 0 && (
          <PhraseList phrases={phrases} selection={selection} onSelect={jumpTo} />
        )}
      </section>
      <section aria-label="Your text" className="border-b-4 border-ink bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 lg:py-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p>
              <span className="rounded-sm bg-cliche px-1 font-semibold">Red</span> is a cliché.{" "}
              <span className="rounded-sm bg-tint px-1 font-semibold">Yellow</span> sounds like AI.
            </p>
            <Button className="border-3 border-ink bg-white text-ink" onClick={onEdit}>
              Edit my text
            </Button>
          </div>
          <HighlightedText
            paragraphs={paragraphs}
            activeCliche={selected?.occurrences[selection?.turn ?? 0]}
          />
        </div>
      </section>
    </main>
  );
}
