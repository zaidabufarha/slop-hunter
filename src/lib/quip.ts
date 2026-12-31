const QUIPS = [
  { upTo: 0, quip: "Squeaky clean" },
  { upTo: 30, quip: "May contain slop" },
  { upTo: 60, quip: "Getting sloppy" },
] as const;

/** A joke about the text, never about the person: the score can be wrong. */
export function quipFor(percent: number): string {
  return QUIPS.find(({ upTo }) => percent <= upTo)?.quip ?? "Pure slop";
}
