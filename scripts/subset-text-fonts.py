"""Build the exhibition's two variable web fonts from an OFL Noto Sans SC VF.

    python -m pip install "fonttools[woff]==4.69.1" "brotli==1.2.1"
    python scripts/subset-text-fonts.py path/to/NotoSansSC-VF.ttf
"""

import argparse
import hashlib
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


EXHIBIT = Path(__file__).resolve().parents[1] / "exhibit"
DEST = EXHIBIT / "assets" / "type"
TEXT_SUFFIXES = {".html", ".js", ".json", ".css", ".svg", ".csv"}


def used_chars():
    used = set()
    for path in EXHIBIT.rglob("*"):
        if path.suffix.lower() not in TEXT_SUFFIXES or not path.is_file():
            continue
        source = path.read_text(encoding="utf-8-sig")
        used.update(ord(c) for c in source if ord(c) >= 32)
        if path.suffix in {".js", ".json"}:
            used.update(int(code, 16) for code in re.findall(r"\\u([0-9A-Fa-f]{4})", source))
    used.discard(0xFEFF)  # Byte order mark used in CSV exports.
    return used


def conventional_chars():
    chars = set(map(ord, "↗↘↖↙←→↑↓▷◁×●○◆◇□■✓✕─–—－＋∞≈≠％‰℃／、。；：！？（）……《》“”‘’【】「」『』〇※★·•©￥…²³"))
    for lower, upper in ((32, 126), (0xA0, 0xFF), (0x2010, 0x202F),
                         (0x2160, 0x216B), (0x3000, 0x301F), (0xFF01, 0xFF5E)):
        chars.update(range(lower, upper + 1))
    return chars


def common_hanzi():
    # GB 2312 zones 16 through 55 include 3,755 first-level characters.
    return {
        ord(c) for i in range(0xB0, 0xD8) for j in range(0xA1, 0xFF)
        for c in bytes((i, j)).decode("gb2312", errors="ignore")
    }


def rename(font, label):
    names = font["name"]
    names.names = [n for n in names.names if n.platformID == 3 and n.langID == 1033]
    ps = label.replace(" ", "")
    fixed = {
        1: label, 2: "Regular", 3: "1.000;" + ps + "-Regular",
        4: label + " Regular", 5: "Version 1.000", 6: ps + "-Regular",
        16: label, 17: "Regular", 25: ps,
    }
    for record in names.names:
        if record.nameID >= 256 and "NotoSansSC" in record.toUnicode():
            fixed[record.nameID] = record.toUnicode().replace("NotoSansSC", ps)
    for name_id, string in fixed.items():
        names.setName(string, name_id, 3, 1, 1033)


def build(src, path, label, chars):
    options = subset.Options()
    options.name_IDs = ["*"]  # Preserve the copyright, designer credits, and OFL.
    options.name_languages = [0x409]
    options.hinting = False
    options.legacy_kern = False
    options.layout_features = ["kern", "liga", "ccmp", "mark", "mkmk"]
    options.drop_tables += ["vhea", "vmtx", "BASE", "gasp"]
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=chars)
    with TTFont(src, recalcTimestamp=False) as font:
        sub.subset(font)
        instantiateVariableFont(font, {"wght": (400, 400, 700)}, inplace=True)
        rename(font, label)
        font.flavor = "woff2"
        font.save(path)
    with TTFont(path) as webfont:
        axis = webfont["fvar"].axes[0]
        if (axis.axisTag, axis.minValue, axis.defaultValue, axis.maxValue) != ("wght", 400, 400, 700):
            raise ValueError("Invalid output font axis")
        if chars - webfont.getBestCmap().keys():
            raise ValueError("Missing glyphs in " + path.name)
        if not webfont["name"].getDebugName(13):
            raise ValueError("Missing license in " + path.name)
    print(f"{path.name}   {len(chars)} codepoints   {path.stat().st_size} bytes", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("font", type=Path, help="OFL-licensed Noto Sans SC variable TTF")
    src = parser.parse_args().font
    with TTFont(src) as font:
        names = font["name"]
        if (names.getDebugName(1) != "Noto Sans SC" or "fvar" not in font
                or "SIL Open Font License" not in (names.getDebugName(13) or "")):
            raise ValueError("Expected an OFL-licensed Noto Sans SC variable font.")
        copyright_line = names.getDebugName(0)
        available = set(font.getBestCmap())
    print("Source SHA-256", hashlib.sha256(src.read_bytes()).hexdigest(), flush=True)
    primary = used_chars()
    common = common_hanzi()
    missing = (primary | common) - available
    if missing:
        print("System fallback:", " ".join(f"U+{cp:04X} {chr(cp)}" for cp in sorted(missing)))
    primary = (primary | conventional_chars()) & available
    reserve = (common & available) - primary

    # The OFL 1.1 text is shared. Retain this font's own copyright line.
    terms = (DEST / "brocade-sans-OFL.txt").read_text(encoding="utf-8").split("\n", 1)[1]
    with TemporaryDirectory(dir=DEST) as tmp:
        folder = Path(tmp)
        build(src, folder / "brocade-sans.woff2", "Brocade Sans", primary)
        build(src, folder / "brocade-sans-extra.woff2", "Brocade Sans Extra", reserve)
        (folder / "brocade-sans-OFL.txt").write_text(
            "Copyright " + copyright_line + "\n" + terms, encoding="utf-8", newline="\n"
        )
        for path in folder.iterdir():
            path.replace(DEST / path.name)


if __name__ == "__main__":
    main()
