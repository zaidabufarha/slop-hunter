# Slop Hunter

**[Try it here](https://slop--hunter.vercel.app/)**

A detector for the most common AI phrases, built on the
[Slop Sans](https://github.com/context-dot-dev/slopsans) font. It runs entirely in your browser, with
no server, so your text stays private.

It also gives a rough percentage of how much of your text sounds like AI. It isn't as advanced as a
paid checker, and it can't tell you who wrote something. It's here to help you spot and cut the most
common hallmarks of AI-generated text.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run check` runs formatting, lint, types and tests. `npm run build` writes the site to `dist/`.

## Deploy

Push to GitHub, then import the repo at [vercel.com/new](https://vercel.com/new). Vercel recognises
Vite, so the default settings work.

## How it works

- `src/engine/slop-font.ts` finds clichés. The [Slop Sans](https://github.com/context-dot-dev/slopsans)
  font swaps their letters for flagged glyphs, and HarfBuzz tells us which.
- `src/engine/style-score.ts` scores passages of up to 160 words, with weights taken from the font.
- `src/engine/verdict.ts` turns the scores into a headline. Under 45 words there is no estimate, and
  under three passages it is in words, because a percentage would look more precise than it is.

The tests compare the results with `declich.py`, the Python original, on 44 texts.

## Link preview

`public/preview.png` is a 1200 × 630 screenshot of `scripts/preview.html`. Its address in the page
comes from `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets for every build.

## Rebuilding the data

Only needed if Slop Sans changes. Both scripts need Python with declich's requirements installed.

```bash
python scripts/make_engine_data.py path/to/SlopSans.ttf
```

```bash
python scripts/make_fixtures.py path/to/declich public/licences/anton-ofl.txt
```

## Credits

The scorer derives from DualDet-v3-9B by [EcoGPT](https://ecogpt.com), whose licence requires the
visible credit in the footer. All licences are in `public/licences`.
