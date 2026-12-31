import {
  Blob as FontBlob,
  Buffer as GlyphBuffer,
  Direction,
  Face,
  Feature,
  Font,
  shape,
} from "harfbuzzjs";

import type { Span } from "./text";

/** Finds the spans of a normalised text that the font would underline as clichés. */
export type FindFlagged = (text: string) => Span[];

function toSpans(sortedIndexes: Iterable<number>): Span[] {
  const spans: Span[] = [];
  for (const index of sortedIndexes) {
    const last = spans.at(-1);
    if (last?.end === index) {
      spans[spans.length - 1] = { start: last.start, end: index + 1 };
    } else {
      spans.push({ start: index, end: index + 1 });
    }
  }
  return spans;
}

/** Slop Sans swaps the letters of a cliché for glyphs whose names end in ".flag". */
export function createFindFlagged(fontFile: ArrayBuffer): FindFlagged {
  const font = new Font(new Face(new FontBlob(fontFile)));
  const features = [new Feature("calt", 1)];

  return (text) => {
    const buffer = new GlyphBuffer();
    buffer.addText(text);
    // Set explicitly: guessing goes wrong when a text opens in another script.
    buffer.setDirection(Direction.LTR);
    buffer.setScript("Latn");
    buffer.setLanguage("en");
    shape(font, buffer, features);
    const flagged = buffer
      .getGlyphInfos()
      .filter(({ codepoint }) => font.glyphName(codepoint).endsWith(".flag"));
    return toSpans(new Set(flagged.map(({ cluster }) => cluster)));
  };
}
