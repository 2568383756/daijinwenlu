"""Refresh the self-contained chart labels after editing SVG text.

At repo root, run:
    python -m pip install "fonttools[woff]"
    python scripts/subset-plate-fonts.py

Each standalone SVG holds only the characters it draws. The font comes from
exhibit/assets/type/brocade-sans.woff2 and includes the full SIL OFL 1.1
from exhibit/assets/type/brocade-sans-OFL.txt in its license metadata.
"""

from base64 import b64encode
from io import BytesIO
from pathlib import Path
import re
import xml.etree.ElementTree as ET

from fontTools import subset
from fontTools.ttLib import TTFont

ASSETS = Path(__file__).resolve().parents[1] / "exhibit/assets"
CHARTS = ("01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13")
FACE = ASSETS / "type/brocade-sans.woff2"
OFL = ASSETS / "type/brocade-sans-OFL.txt"


def subset_url(labels: str) -> str:
    font = TTFont(FACE, recalcTimestamp=False)
    codepoints = set(map(ord, labels))
    missing = codepoints - set(font.getBestCmap())
    if missing:
        raise ValueError(f"Missing chart glyphs in {FACE}: {sorted(map(chr, missing))}")
    options = subset.Options()
    options.name_IDs += [0, 13, 14]
    options.layout_features = ["tnum", "kern", "locl"]
    font_subset = subset.Subsetter(options=options)
    font_subset.populate(unicodes=codepoints)
    font_subset.subset(font)
    # Keep the standalone download's license together with the font.
    font["name"].setName(OFL.read_text(encoding="utf8"), 13, 3, 1, 0x409)
    data = BytesIO()
    font.flavor = "woff2"
    font.save(data)
    return "data:font/woff2;base64," + b64encode(data.getvalue()).decode("ascii")


def update(path: Path) -> None:
    original = path.read_text(encoding="utf8")
    doc = ET.fromstring(original)
    labels = "".join("".join(t.itertext()) for t in doc.iter("{http://www.w3.org/2000/svg}text"))
    # Preserve the artwork and its original serialization.
    clean = re.sub(r'<style id="plate-font">.*?</style>\n?', "", original, flags=re.S)
    style = ('<style id="plate-font">@font-face{font-family:"Brocade Sans";'
             'font-weight:400 700;src:url("' + subset_url(labels)
             + '") format("woff2")}</style>')
    clean = clean.replace("</desc>\n", "</desc>\n" + style + "\n", 1)
    if clean != original:
        path.write_bytes(clean.encode("utf8"))


if __name__ == "__main__":
    for chart in CHARTS:
        for directory in (ASSETS / "plates", ASSETS / "plates/mobile"):
            chart_file = directory / (chart + ".svg")
            if chart_file.is_file():
                update(chart_file)
