import type { FindFlagged } from "./slop-font";
import type { ScoreStyle } from "./style-score";
import { findChunks, findParagraphs, MIN_WORDS, normalise, normaliseLineEndings } from "./text";
import type { Span, WordChunk } from "./text";
import { judge, isAiStyle } from "./verdict";
import type { ScoredChunk, Verdict } from "./verdict";

export interface Engine {
  readonly findFlagged: FindFlagged;
  readonly scoreStyle: ScoreStyle;
}

export interface Cliche extends Span {
  /** The phrase with plain spaces and straight quotes. */
  readonly phrase: string;
}

export type Chunk = WordChunk & ScoredChunk;

export interface PhraseGroup {
  readonly key: string;
  readonly label: string;
  /** Positions in `Analysis.cliches`. */
  readonly occurrences: readonly number[];
}

/** A stretch of text that is highlighted the same way throughout. */
export interface Segment extends Span {
  readonly text: string;
  readonly isTinted: boolean;
  /** Position in `Analysis.cliches`. */
  readonly cliche: number | undefined;
}

export interface Analysis {
  readonly cliches: readonly Cliche[];
  readonly chunks: readonly Chunk[];
  readonly phrases: readonly PhraseGroup[];
  readonly paragraphs: readonly (readonly Segment[])[];
  readonly verdict: Verdict;
}

function findCliches(findFlagged: FindFlagged, text: string, paragraph: Span): Cliche[] {
  const normalised = normalise(text.slice(paragraph.start, paragraph.end));
  return findFlagged(normalised.text).map(({ start, end }) => ({
    phrase: normalised.text.slice(start, end),
    start: paragraph.start + (normalised.origins[start] ?? 0),
    end: paragraph.start + (normalised.origins[end - 1] ?? 0) + 1,
  }));
}

/** Group repeats, ignoring case; most frequent first, then in order of appearance. */
function groupPhrases(cliches: readonly Cliche[]): PhraseGroup[] {
  const groups = Map.groupBy(cliches.keys(), (index) => cliches[index]?.phrase.toLowerCase() ?? "");
  return [...groups]
    .map(([key, occurrences]) => ({
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      occurrences,
    }))
    .toSorted((a, b) => b.occurrences.length - a.occurrences.length);
}

/** Cut a paragraph wherever a highlight starts or ends. */
function toSegments(
  text: string,
  paragraph: Span,
  cliches: readonly Cliche[],
  tints: readonly Span[],
): Segment[] {
  const edges = [...cliches, ...tints]
    .flatMap(({ start, end }) => [start, end])
    .filter((edge) => edge > paragraph.start && edge < paragraph.end);
  const starts = [...new Set([paragraph.start, ...edges])].toSorted((a, b) => a - b);

  return starts.map((start, index) => {
    const end = starts[index + 1] ?? paragraph.end;
    const isCovered = (span: Span): boolean => span.start <= start && start < span.end;
    const cliche = cliches.findIndex((span) => isCovered(span));
    return {
      start,
      end,
      text: text.slice(start, end),
      isTinted: tints.some((span) => isCovered(span)),
      cliche: cliche === -1 ? undefined : cliche,
    };
  });
}

export function analyse({ findFlagged, scoreStyle }: Engine, source: string): Analysis {
  const text = normaliseLineEndings(source);
  const paragraphs = findParagraphs(text);
  const cliches = paragraphs.flatMap((paragraph) => findCliches(findFlagged, text, paragraph));
  const chunks = findChunks(text, paragraphs).map((chunk) => ({
    ...chunk,
    score:
      chunk.wordCount >= MIN_WORDS ? scoreStyle(text.slice(chunk.start, chunk.end)) : undefined,
  }));
  const tints = chunks.filter((chunk) => isAiStyle(chunk));

  return {
    cliches,
    chunks,
    phrases: groupPhrases(cliches),
    paragraphs: paragraphs.map((paragraph) => toSegments(text, paragraph, cliches, tints)),
    verdict: judge(chunks),
  };
}
