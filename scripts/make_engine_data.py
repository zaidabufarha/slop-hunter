"""Split SlopSans.ttf into the two small files the site needs, both gzipped.

- slopsans.bin: the font with only its cliché-marking substitutions, for HarfBuzz.
- weights.bin: the "ss03" style scorer as lines of "<weight>\t<characters>". In the font, each
  character sequence widens the text by its weight. Adding the weights up gives the same score
  as measuring the text, without HarfBuzz's browser build taking a quarter of a second a page.

Usage: python scripts/make_engine_data.py <path to SlopSans.ttf>
"""

import gzip
import io
import sys
from pathlib import Path

from fontTools.ttLib import TTFont

ASSETS = Path(__file__).parent.parent / "src/assets"
NEEDED_TABLES = {"GlyphOrder", "head", "maxp", "hhea", "hmtx", "cmap", "post", "GSUB"}


def read_weights(font: TTFont) -> dict[str, int]:
    gpos = font["GPOS"].table
    lookups = gpos.LookupList.Lookup
    feature = next(r.Feature for r in gpos.FeatureList.FeatureRecord if r.FeatureTag == "ss03")
    names = {glyph: chr(code) for code, glyph in font.getBestCmap().items() if code < 128}
    weights: dict[str, int] = {}
    for index in feature.LookupListIndex:
        for wrapper in lookups[index].SubTable:
            table = getattr(wrapper, "ExtSubTable", wrapper)
            characters = {c: names[g] for g, c in table.InputClassDef.classDefs.items()}
            for first_class, group in enumerate(table.ChainPosClassSet):
                for rule in group.ChainPosClassRule if group else []:
                    sequence = "".join(characters[c] for c in [first_class, *rule.LookAhead])
                    action = lookups[rule.PosLookupRecord[0].LookupListIndex].SubTable[0]
                    action = getattr(action, "ExtSubTable", action)
                    weights[sequence] = single_advance(action, sequence[0], font)
    return weights


def single_advance(table: object, character: str, font: TTFont) -> int:
    glyph = font.getBestCmap()[ord(character)]
    position = table.Coverage.glyphs.index(glyph)
    value = table.Value if table.Format == 1 else table.Value[position]
    return value.XAdvance


def strip(font: TTFont) -> bytes:
    for tag in set(font.keys()) - NEEDED_TABLES:
        del font[tag]
    output = io.BytesIO()
    font.save(output)
    return output.getvalue()


def main() -> None:
    font = TTFont(sys.argv[1], recalcTimestamp=False)
    weights = read_weights(font)
    lines = "\n".join(f"{weight}\t{sequence}" for sequence, weight in sorted(weights.items()))
    for name, data in {"weights.bin": lines.encode(), "slopsans.bin": strip(font)}.items():
        (ASSETS / name).write_bytes(gzip.compress(data, mtime=0))


main()
