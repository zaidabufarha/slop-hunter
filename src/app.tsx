import { type ReactElement, Suspense, useState } from "react";

import { Button } from "./components/button";
import { ErrorBoundary } from "./components/error-boundary";
import { PasteScreen } from "./components/paste-screen";
import { ResultsScreen } from "./components/results-screen";
import type { Engine } from "./engine/analyse";
import { useResultsHistory } from "./lib/use-results-history";

function Notice({ children }: { readonly children: string }): ReactElement {
  return (
    <main role="status" className="px-4 py-24 font-display text-5xl uppercase sm:px-8 lg:px-14">
      {children}
    </main>
  );
}

export function App({ enginePromise }: { readonly enginePromise: Promise<Engine> }): ReactElement {
  const [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState("");
  const { isShowingResults, showResults, leaveResults } = useResultsHistory();

  function check(text: string): void {
    setDraft(text);
    setSubmitted(text);
    showResults();
  }

  function edit(): void {
    setDraft(submitted);
    leaveResults();
  }

  function startAgain(): void {
    if (!isShowingResults) return;
    setDraft("");
    leaveResults();
  }

  return (
    <>
      <header className="flex min-h-19 flex-wrap items-center justify-between gap-3 border-b-3 border-ink px-4 py-3 sm:px-8 lg:px-14">
        <button
          type="button"
          aria-label="Slop Hunter, back to start"
          onClick={startAgain}
          className="min-h-11 cursor-pointer font-display text-2xl uppercase sm:text-3xl"
        >
          Slop Hunter
        </button>
        {isShowingResults && <Button onClick={startAgain}>Paste another</Button>}
      </header>
      {isShowingResults ? (
        <ErrorBoundary
          fallback={<Notice>Something broke. Reload the page and paste again.</Notice>}
        >
          <Suspense fallback={<Notice>Reading it…</Notice>}>
            <ResultsScreen enginePromise={enginePromise} text={submitted} onEdit={edit} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <PasteScreen draft={draft} onDraftChange={setDraft} onSubmit={check} />
      )}
      <footer className="px-4 py-6 text-[0.95rem] sm:px-8 lg:px-14 [&_a]:underline">
        Built with <a href="https://github.com/context-dot-dev/slopsans">Slop Sans</a> and
        DualDet-v3-9B by <a href="https://ecogpt.com">EcoGPT</a>. Your text never leaves your
        browser. <a href="/licences/index.html">Licences</a>
      </footer>
    </>
  );
}
