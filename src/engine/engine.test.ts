import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { analyse } from "./analyse";
import fixtures from "./fixtures/declich.json";
import { createFindFlagged } from "./slop-font";
import { createScoreStyle } from "./style-score";
import { judge, type ScoredChunk } from "./verdict";

function readAsset(name: string): Uint8Array<ArrayBuffer> {
  const compressed = readFileSync(new URL(`../assets/${name}`, import.meta.url));
  return new Uint8Array(gunzipSync(compressed));
}

const engine = {
  findFlagged: createFindFlagged(readAsset("slopsans.bin").buffer),
  scoreStyle: createScoreStyle(new TextDecoder().decode(readAsset("weights.bin"))),
};

function phrases(text: string): string[] {
  return analyse(engine, text).cliches.map(({ phrase }) => phrase);
}

describe("agreement with declich.py", () => {
  it.each(fixtures)("$name", ({ text, cliches, chunks }) => {
    const analysis = analyse(engine, text);
    expect(
      analysis.cliches.map(({ phrase, start, end }) => ({
        phrase,
        source: text.slice(start, end),
      })),
    ).toEqual(cliches);
    expect(
      analysis.chunks.map(({ wordCount, score, start, end }) => ({
        words: wordCount,
        score,
        source: text.slice(start, end),
      })),
    ).toEqual(chunks.map((chunk) => ({ ...chunk, score: chunk.score ?? undefined })));
  });
});

describe("clichés", () => {
  it.each([
    ["Let that sink in.", ["Let that sink in"]],
    ["Let that sink into the sand.", []],
    ["let that\r\nsink in", ["let that sink in"]],
    ["Let that  sink in", ["Let that sink in"]],
    ["It’s a game changer, and in other words we delve.", ["game changer", "in other words"]],
  ])("%j", (text, expected) => {
    expect(phrases(text)).toEqual(expected);
  });

  it("groups repeats whatever their case, most frequent first", () => {
    const { phrases: groups } = analyse(engine, "Moreover, a game changer. Game changer!");
    expect(groups).toEqual([
      { key: "game changer", label: "Game changer", occurrences: [1, 2] },
      { key: "moreover", label: "Moreover", occurrences: [0] },
    ]);
  });
});

it("splits text into segments without losing any of it", () => {
  for (const { text } of fixtures) {
    const shown = analyse(engine, text)
      .paragraphs.flat()
      .map((segment) => segment.text);
    expect(shown.join("").replaceAll(/\s/g, "")).toBe(text.replaceAll(/\s/g, ""));
  }
});

function chunk(wordCount: number, score?: number): ScoredChunk {
  return { wordCount, score };
}

describe("verdict", () => {
  const [ai, human, tooShort] = [chunk(100, 1292), chunk(100, 1291), chunk(20)];

  it.each([
    ["nothing long enough", [tooShort], { kind: "too-short" }],
    ["one flagged chunk", [ai, tooShort], { kind: "rough", extent: "all" }],
    ["one of two flagged", [ai, human], { kind: "rough", extent: "part" }],
    ["none of two flagged", [human, human], { kind: "rough", extent: "none" }],
    ["one of three flagged", [ai, human, human], { kind: "percent", percent: 30 }],
    ["none of three flagged", [human, human, human], { kind: "percent", percent: 0 }],
    ["a sliver flagged", [chunk(50, 2000), chunk(900, 0), human], { kind: "percent", percent: 10 }],
    ["nearly all flagged", [chunk(900, 2000), chunk(50, 0), ai], { kind: "percent", percent: 90 }],
  ])("%s", (_name, chunks, expected) => {
    expect(judge(chunks)).toEqual(expected);
  });
});
