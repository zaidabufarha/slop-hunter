# Slop Hunter

The code behind Heard It Before. Paste a text and see its clichés, plus a rough idea of how much of it reads as AI-style. It is a
static site with no backend: the text never leaves the browser.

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
