import type { ClipboardEvent, ReactElement } from "react";

import sampleText from "../assets/sample.txt?raw";
import { Button } from "./button";
import { Disclaimer } from "./disclaimer";

/** About 80,000 words. Beyond this the page would struggle to show the highlights. */
const MAX_CHARACTERS = 500_000;

interface PasteScreenProps {
  readonly draft: string;
  readonly onDraftChange: (draft: string) => void;
  readonly onSubmit: (text: string) => void;
}

export function PasteScreen({ draft, onDraftChange, onSubmit }: PasteScreenProps): ReactElement {
  const isBlank = draft.trim() === "";
  const isTooLong = draft.length > MAX_CHARACTERS;

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>): void {
    const pasted = event.clipboardData.getData("text/plain");
    // Pasting into an empty box is the whole job; otherwise the person is still assembling a text.
    if (!isBlank || pasted.trim() === "" || pasted.length > MAX_CHARACTERS) return;
    event.preventDefault();
    onSubmit(pasted);
  }

  return (
    <main className="px-4 pt-6 pb-10 sm:px-8 lg:px-14 lg:pt-9">
      <h1 className="mb-7 font-display text-[26vw] leading-[1.05] uppercase sm:text-[15.4vw]">
        Say it like you
      </h1>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="-rotate-1 border-4 border-ink bg-white">
          <label
            htmlFor="draft"
            className="block border-b-4 border-ink bg-tomato px-5 py-3 text-xl font-bold"
          >
            Paste your text here
          </label>
          <textarea
            id="draft"
            value={draft}
            onChange={(event) => {
              onDraftChange(event.target.value);
            }}
            onPaste={handlePaste}
            aria-describedby={isTooLong ? "draft-error" : undefined}
            aria-invalid={isTooLong}
            placeholder="Blog post, cover letter, that LinkedIn thing…"
            className="block h-48 w-full resize-y p-5 text-lg placeholder:text-neutral-600 lg:h-64"
          />
        </div>
        <div className="flex flex-col justify-between gap-6">
          <Disclaimer>
            It helps you find the bits that sound like AI, so you can say them your way.
          </Disclaimer>
          {isTooLong && (
            <p id="draft-error" role="alert" className="font-bold">
              That’s too long to check in one go. Try about 80,000 words at a time.
            </p>
          )}
          <Button
            className="min-h-16 text-xl"
            disabled={isTooLong}
            onClick={() => {
              onSubmit(isBlank ? sampleText : draft);
            }}
          >
            {isBlank ? "Show me a bad example" : "Find the clichés"}
          </Button>
        </div>
      </div>
    </main>
  );
}
