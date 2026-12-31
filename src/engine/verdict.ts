export interface ScoredChunk {
  readonly wordCount: number;
  /** Missing when the chunk is too short to score. */
  readonly score: number | undefined;
}

export type Verdict =
  | { readonly kind: "too-short" }
  | { readonly kind: "rough"; readonly extent: "all" | "part" | "none" }
  | { readonly kind: "percent"; readonly percent: number };

/** "threshold" in the Slop Sans repo's source/rank.json. */
const FLAG_THRESHOLD = 1292;
/** With fewer chunks than this, a percentage would look more precise than it is. */
const MIN_CHUNKS_FOR_PERCENT = 3;

export function isAiStyle({ score }: ScoredChunk): boolean {
  return score !== undefined && score >= FLAG_THRESHOLD;
}

function countWords(chunks: readonly ScoredChunk[]): number {
  return chunks.reduce((total, { wordCount }) => total + wordCount, 0);
}

/** Round to the nearest 10, keeping 0 and 100 for texts that are wholly one or the other. */
function roughPercent(share: number): number {
  const isWhole = share === 0 || share === 1;
  return isWhole ? share * 100 : Math.min(90, Math.max(10, Math.round(share * 10) * 10));
}

function roughExtent(flagged: number, total: number): "all" | "part" | "none" {
  if (flagged === 0) return "none";
  return flagged === total ? "all" : "part";
}

export function judge(chunks: readonly ScoredChunk[]): Verdict {
  const scored = chunks.filter(({ score }) => score !== undefined);
  if (scored.length === 0) return { kind: "too-short" };

  const flagged = scored.filter((chunk) => isAiStyle(chunk));
  return scored.length >= MIN_CHUNKS_FOR_PERCENT
    ? { kind: "percent", percent: roughPercent(countWords(flagged) / countWords(scored)) }
    : { kind: "rough", extent: roughExtent(flagged.length, scored.length) };
}
