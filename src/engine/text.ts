/** Offsets into a text; `end` is exclusive. */
export interface Span {
  readonly start: number;
  readonly end: number;
}

export interface NormalisedText {
  readonly text: string;
  /** For each index in `text`, the index it came from. */
  readonly origins: readonly number[];
}

interface Word extends Span {
  readonly endsSentence: boolean;
}

export interface WordChunk extends Span {
  readonly wordCount: number;
}

const MAX_WORDS = 160;
export const MIN_WORDS = 45;

const SENTENCE_END = /[.!?]["'”’)\]}]*$/;
const STRAIGHT_QUOTES: Readonly<Record<string, string>> = {
  "‘": "'",
  "’": "'",
  "“": '"',
  "”": '"',
};

export function normaliseLineEndings(text: string): string {
  return text.replaceAll(/\r\n?/g, "\n");
}

/** Split at blank lines. */
export function findParagraphs(text: string): Span[] {
  const paragraphs: Span[] = [];
  let start = 0;
  for (const gap of text.matchAll(/\n\s*\n|$/g)) {
    if (text.slice(start, gap.index).trim() !== "") {
      paragraphs.push({ start, end: gap.index });
    }
    start = gap.index + gap[0].length;
  }
  return paragraphs;
}

/** Collapse whitespace and straighten quotes, so that phrases match however they were typed. */
export function normalise(source: string): NormalisedText {
  const origins: number[] = [];
  let text = "";
  for (const { 0: piece, index } of source.matchAll(/\s+|\S/g)) {
    text += /\s/.test(piece) ? " " : (STRAIGHT_QUOTES[piece] ?? piece);
    origins.push(index);
  }
  return { text, origins };
}

function findWords(text: string, paragraphs: readonly Span[]): Word[] {
  return paragraphs.flatMap((paragraph) => {
    const matches = [...text.slice(paragraph.start, paragraph.end).matchAll(/\S+/g)];
    return matches.map(({ 0: word, index }, position) => ({
      start: paragraph.start + index,
      end: paragraph.start + index + word.length,
      endsSentence: position === matches.length - 1 || SENTENCE_END.test(word),
    }));
  });
}

/** Take up to 160 words, cut back to a sentence end unless that leaves too few to score. */
function takeChunk(words: readonly Word[]): readonly Word[] {
  const longest = words.slice(0, MAX_WORDS);
  const length = longest.findLastIndex((word) => word.endsSentence) + 1;
  return length >= MIN_WORDS ? longest.slice(0, length) : longest;
}

export function findChunks(text: string, paragraphs: readonly Span[]): WordChunk[] {
  const chunks: WordChunk[] = [];
  let remaining: readonly Word[] = findWords(text, paragraphs);
  while (remaining.length > 0) {
    const words = takeChunk(remaining);
    const [first, last] = [words[0], words.at(-1)];
    if (first === undefined || last === undefined) break;
    chunks.push({ start: first.start, end: last.end, wordCount: words.length });
    remaining = remaining.slice(words.length);
  }
  return chunks;
}

/** Prepare text exactly as the font's scorer was calibrated. */
export function cleanForScoring(text: string): string {
  const cleaned = text
    .replaceAll("’", "'")
    .replaceAll(/\s+/g, " ")
    .replaceAll(/[0-9]+/g, "0")
    .replaceAll(/[^a-zA-Z0 ,.'?!:;-]+/g, " ")
    .replaceAll(/ +/g, " ")
    .trim();
  return ` ${cleaned} `;
}
