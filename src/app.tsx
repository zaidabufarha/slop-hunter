import { type ReactElement, Suspense, useState } from "react";

import { Button } from "./components/button";
import { ErrorBoundary } from "./components/error-boundary";
import { PasteScreen } from "./components/paste-screen";
import { ResultsScreen } from "./components/results-screen";
import type { Engine } from "./engine/analyse";

function Notice({ children }: { readonly children: string }): ReactElement {
  return (
    <main role="status" className="px-4 py-24 font-display text-5xl uppercase sm:px-8 lg:px-14">
      {children}
    </main>
  );
}

export function App({ enginePromise }: { readonly enginePromise: Promise<Engine> }): ReactElement {
  const [text, setText] = useState<string>();

  return (
    <>
      <header className="flex min-h-19 flex-wrap items-center justify-between gap-3 border-b-3 border-ink px-4 py-3 sm:px-8 lg:px-14">
        <p className="font-display text-2xl uppercase sm:text-3xl">Heard It Before</p>
        {text !== undefined && (
          <Button
            onClick={() => {
              setText(undefined);
            }}
          >
            Paste another
          </Button>
        )}
      </header>
      {text === undefined ? (
        <PasteScreen onSubmit={setText} />
      ) : (
        <ErrorBoundary
          fallback={<Notice>Something broke. Reload the page and paste again.</Notice>}
        >
          <Suspense fallback={<Notice>Reading it…</Notice>}>
            <ResultsScreen enginePromise={enginePromise} text={text} />
          </Suspense>
        </ErrorBoundary>
      )}
      <footer className="px-4 py-6 text-[0.95rem] sm:px-8 lg:px-14 [&_a]:underline">
        Built with <a href="https://github.com/context-dot-dev/slopsans">Slop Sans</a> and
        DualDet-v3-9B by <a href="https://ecogpt.com">EcoGPT</a>. Your text never leaves your
        browser. <a href="/licences/index.html">Licences</a>
      </footer>
    </>
  );
}
