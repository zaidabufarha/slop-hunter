import { useEffect, useState } from "react";

const RESULTS = "results";

interface ResultsHistory {
  readonly isShowingResults: boolean;
  readonly showResults: () => void;
  readonly leaveResults: () => void;
}

/** Give the results their own history entry, so that the browser's Back button leaves them. */
export function useResultsHistory(): ResultsHistory {
  const [isShowingResults, setIsShowingResults] = useState(false);

  useEffect(() => {
    // After a reload the text is gone, so an entry left over from before can't show results.
    history.replaceState(undefined, "");

    function handlePopState(event: PopStateEvent): void {
      setIsShowingResults(event.state === RESULTS);
    }
    globalThis.addEventListener("popstate", handlePopState);
    return () => {
      globalThis.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return {
    isShowingResults,
    showResults: () => {
      history.pushState(RESULTS, "");
      setIsShowingResults(true);
    },
    leaveResults: () => {
      history.back();
    },
  };
}
