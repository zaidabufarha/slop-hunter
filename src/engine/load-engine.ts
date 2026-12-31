import fontUrl from "../assets/slopsans.bin?url";
import weightsUrl from "../assets/weights.bin?url";
import type { Engine } from "./analyse";

/** Fetch one of our gzipped files. We compress them ourselves so any host serves them small. */
async function fetchCompressed(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok || response.body === null) {
    throw new Error(`Could not load ${url} (${String(response.status)})`);
  }
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip")));
}

export async function loadEngine(): Promise<Engine> {
  const [font, weights, { createFindFlagged }, { createScoreStyle }] = await Promise.all([
    fetchCompressed(fontUrl),
    fetchCompressed(weightsUrl),
    import("./slop-font"),
    import("./style-score"),
  ]);
  return {
    findFlagged: createFindFlagged(await font.arrayBuffer()),
    scoreStyle: createScoreStyle(await weights.text()),
  };
}
