import { cleanForScoring } from "./text";

/** Scores how AI-like a passage reads. Higher is more AI-like. */
export type ScoreStyle = (text: string) => number;

/** Read the weights from lines of "<weight>\t<characters>". */
function parseWeights(file: string): Map<string, number> {
  return new Map(
    file.split("\n").map((line) => {
      const tab = line.indexOf("\t");
      return [line.slice(tab + 1), Number(line.slice(0, tab))];
    }),
  );
}

/** Add up the weight of every short character sequence in the text. */
export function createScoreStyle(weightsFile: string): ScoreStyle {
  const weights = parseWeights(weightsFile);
  const longest = Math.max(...[...weights.keys()].map(({ length }) => length));

  return (text) => {
    const cleaned = cleanForScoring(text);
    let score = 0;
    for (let start = 0; start < cleaned.length; start += 1) {
      const lastEnd = Math.min(start + longest, cleaned.length);
      for (let end = start + 1; end <= lastEnd; end += 1) {
        score += weights.get(cleaned.slice(start, end)) ?? 0;
      }
    }
    return score;
  };
}
