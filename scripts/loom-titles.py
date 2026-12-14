"""Render the exhibition's square glyphs and the transparent hero PNG.

From the repository root run
    python -m pip install "fonttools[woff]" resvg-py
    python scripts/loom-titles.py

The 11-cell outlines come from the bundled Fusion Pixel font, under SIL OFL
1.1. See exhibit/assets/type/OFL.txt and exhibit/assets/type/LICENSES.
"""

from functools import lru_cache
from pathlib import Path
import re

from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.ttLib import TTFont
from resvg_py import svg_to_bytes

ASSETS = Path(__file__).resolve().parents[1] / "exhibit/assets"
DEST = ASSETS / "headlines"
FONT = ASSETS / "type/fusion-pixel-12px-proportional-zh_hans.otf.woff2"

TITLES = {
    "home": "傣锦织谱", "about": "关于织谱", "collection": "馆藏织物",
    "craft": "织造工艺", "history": "织造沿革", "loom": "织机与经纬",
    "origin": "保护与传习", "pattern": "纹样档案与配色",
    "people": "人物与传习", "place": "地域案例", "uses": "织锦用途",
}
FIGURES = [
    "纹样题材构成", "经纬组织结构", "织造工具与材料", "傣锦织造工序",
    "保护与传习时间轴", "色系共现关系", "单幅样本色系占比", "织锦制品应用分类",
    "地域案例数量", "村寨与人物线索", "题材与主色关系", "代表纹样图谱", "地域案例点位",
]
# Exact RGB values from the project archive. The README lists pixel coordinates.
RED, BLUE, ORANGE, VIOLET, PINK = "#F24F4D", "#47B4F9", "#FE8141", "#B090E3", "#F256A7"

# Rows refer to the native 11 x 11 glyph. Each emblem threads the same five
# stitches through different strokes. Coordinates are given in cell units.
# character, top x, left y, right (x, y), red square (x, y), bottom (x, y)
MARKS = {
    "home":       ("录", 5, 4, (9, 3), (8, 8), (3, 9)),
    "place":      ("域", 5, 4, (9, 3), (8, 8), (3, 10)),
    "origin":     ("源", 5, 4, (9, 3), (8, 8), (3, 10)),
    "history":    ("史", 5, 4, (9, 3), (8, 9), (2, 9)),
    "craft":      ("艺", 5, 4, (8, 2), (8, 8), (3, 10)),
    "loom":       ("机", 5, 4, (8, 3), (8, 8), (4, 10)),
    "pattern":    ("纹", 5, 5, (9, 3), (8, 8), (3, 9)),
    "people":     ("承", 5, 4, (8, 2), (8, 7), (3, 10)),
    "uses":       ("用", 5, 4, (9, 3), (8, 8), (5, 10)),
    "collection": ("藏", 5, 4, (9, 3), (8, 8), (2, 10)),
    "about":      ("序", 5, 4, (9, 3), (8, 7), (4, 10)),
}

CELL = 16
typeface = TTFont(FONT)
glyphs = typeface.getGlyphSet()
cmap = typeface.getBestCmap()


def rectangle(x, y, w, h):
    return f"M{x:g} {y:g}h{w:g}v{h:g}h{-w:g}z"


def has_ink(glyph, col, row):
    pen = PointInsidePen(glyphs, (100 * col + 50, 950 - 100 * row))
    glyph.draw(pen)
    return pen.getResult()


@lru_cache(None)
def runs(character):
    """Read straight-sided strokes at native resolution to avoid hinting."""
    glyph = glyphs[cmap[ord(character)]]
    result = []
    for row in range(11):
        line = "".join("1" if has_ink(glyph, x, row) else "0" for x in range(11))
        for segment in re.finditer("1+", line):
            result.append((segment.start(), row, len(segment[0])))
    return result


def outline(text, advance, weight):
    # A two-sided expansion keeps diagonals joined even on small displays.
    return "".join(
        rectangle(i * advance + x * CELL - weight, y * CELL - weight,
                  width * CELL + 2 * weight, CELL + 2 * weight)
        for i, char in enumerate(text) for x, y, width in runs(char)
    )


def stitch(color, x, y, width, height):
    return f'<path fill="{color}" d="{rectangle(x*CELL, y*CELL, width*CELL, height*CELL)}"/>'


def save(name, text, viewbox, art):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" '
           f'shape-rendering="geometricPrecision" role="img"><title>{text}</title>{art}</svg>\n')
    (DEST / f"{name}.svg").write_bytes(svg.encode("utf-8"))
    return svg


def emblem(name, letter, top, left, right, square, bottom):
    art = f'<path fill="#fff" d="{outline(letter, 0, 2)}"/>'
    art += stitch(PINK, top, -1, 1, 2)
    art += stitch(ORANGE, 0, left, 4, 1)
    art += stitch(BLUE, *right, 14 - right[0], 1)
    art += stitch(RED, *square, 2, 2)
    art += stitch(VIOLET, *bottom, 1, 2)
    save("mark-" + name, letter, "-3 -28 228 228", art)


def wordmark():
    """Project the threads a little farther for the small navigation logo."""
    title = TITLES["home"]
    art = f'<path fill="#fff" d="{outline(title, 218, 2.25)}"/>'
    for index, color, x, y, w, h in [
        (0, ORANGE, -1.1, 4.9, 4.5, 1.3),
        (0, PINK, 6.8, -.9, 1.4, 2.9),
        (1, VIOLET, 6.9, 8.5, 1.3, 3.3),
        (2, BLUE, 8.8, 2.8, 4.1, 1.4),
        (3, RED, 8.4, 7.8, 2.5, 2.5),
    ]:
        art += stitch(color, index * 218 / CELL + x, y, w, h)
    save("wordmark", title, "-20 -16 856 208", art)


def small_title(name, title):
    """Inlay five short threads, following the actual strokes at small sizes."""
    advance = 208
    width = (len(title) - 1) * advance + 184
    art = f'<path fill="#fff" d="{outline(title, advance, 2)}"/>'

    def accent(index, color, x, y, length, vertical=False):
        # Find the nearest run of ink of this length. Keep every accent
        # inside its character, including on the narrowest screens.
        ink = {(col, row) for start, row, size in runs(title[index])
               for col in range(start, start + size)}
        dx, dy = (0, 1) if vertical else (1, 0)
        def score(start):
            sx, sy = start
            missing = sum((sx + i * dx, sy + i * dy) not in ink for i in range(length))
            return 14 * missing + (sx - x)**2 + (sy - y)**2, sy, sx
        col, row = min((pt for pt in ink if pt[0] + dx*(length-1) <= 10
                        and pt[1] + dy*(length-1) <= 10), key=score)
        return stitch(color, index * advance / CELL + col - .16, row - .16,
                      (1 if vertical else length) + .32, (length if vertical else 1) + .32)

    # Alternate warp and weft. The knot at the last character closes the line.
    last = len(title) - 1
    art += accent(0, ORANGE, 0, 5, 3)
    art += accent(1, PINK, 4, 0, 2, True)
    art += accent(last // 2, VIOLET, 8, 8, 2, True)
    art += accent(last - 1, BLUE, 7, 3, 3)
    art += accent(last, RED, 7, 8, 2)
    save(name, title, f"-4 -4 {width} 184", art)


def hero():
    title = TITLES["home"]
    advance = 240
    letters = outline(title, advance, 3)
    # A grid of white squares opens downward through the lower strokes.
    grid = [rectangle(-4, -4, 904, 92)]
    for row in range(12):
        t = (row + 1) / 12
        size = round(8 - 3 * t * t * (3 - 2 * t), 2)
        gap = (8 - size) / 2
        for x in range(-4, 900, 8):
            grid.append(rectangle(x + gap, 88 + 8 * row + gap, size, size))
    art = (f'<defs><clipPath id="letters"><path d="{letters}"/></clipPath></defs>'
           f'<path clip-path="url(#letters)" fill="#fff" d="{"".join(grid)}"/>')
    for index, pieces in enumerate([
        [(PINK, 7, -1, 1, 2), (ORANGE, -1, 4, 4, 1), (VIOLET, 3, 10, 1, 2)],
        [(BLUE, 9, 3, 5, 1), (RED, 8, 8, 2, 2)],
        [(PINK, 5, -1, 1, 2), (ORANGE, 0, 5, 4, 1), (VIOLET, 4, 10, 1, 2)],
        [(BLUE, 9, 3, 5, 1), (RED, 8, 8, 2, 2)],
    ]):
        for color, x, y, w, h in pieces:
            art += stitch(color, index * advance / CELL + x, y, w, h)
    svg = save("hero", title, "-20 -20 968 216", art)
    (DEST / "hero.png").write_bytes(svg_to_bytes(svg_string=svg, width=2904))


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    for name, args in MARKS.items():
        emblem(name, *args)
    wordmark()
    for name, text in TITLES.items():
        if name != "home":
            small_title(name, text)
    for index, text in enumerate(FIGURES, 1):
        small_title(f"figure-{index:02}", text)
    hero()
