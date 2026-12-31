"""Record what declich.py says about varied texts, for the browser engine to be tested against.

Usage: python scripts/make_fixtures.py <folder holding declich.py> <extra text file>...
"""

import json
import random
import sys
from pathlib import Path

sys.path.insert(0, sys.argv[1])
import declich  # noqa: E402  (its folder is only known at run time)

ROOT = Path(__file__).parent.parent
SAMPLE = (ROOT / "src/assets/sample.txt").read_text(encoding="utf-8")
PIECES = [
    *SAMPLE.split(),
    *["Let that sink in.", "Let that sink into the sand.", "It’s a game changer,", "in other words"],
    *["“Moreover,”", "😀", "日本語", "e\u0301", "\u00a0", "  ", "\n", "\n\n", "3,400", "…", "—"],
]


def mixture(seed: int) -> str:
    rng = random.Random(seed)
    return " ".join(rng.choices(PIECES, k=rng.randint(5, 700)))


def record(font: declich.SlopFont, name: str, text: str) -> dict[str, object]:
    document = declich.parse_text(text.encode())
    return {
        "name": name,
        "text": text,
        "cliches": [
            {"phrase": c.phrase, "source": document.text[c.start : c.end]}
            for c in declich.find_cliches(font, document)
        ],
        "chunks": [
            {"words": len(c.words), "score": c.score, "source": document.text[c.start : c.end]}
            for c in declich.make_chunks(font, document)
        ],
    }


def main() -> None:
    font = declich.load_font(declich.FONT_PATH.read_bytes())
    texts = {"sample": SAMPLE, "long sentence": "word " * 200, "empty-ish": " \n\n "}
    texts |= {Path(p).name: Path(p).read_text(encoding="utf-8") for p in sys.argv[2:]}
    texts |= {f"mixture {seed}": mixture(seed) for seed in range(40)}
    records = [record(font, name, text) for name, text in texts.items()]
    target = ROOT / "src/engine/fixtures/declich.json"
    target.write_text(json.dumps(records, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


main()
