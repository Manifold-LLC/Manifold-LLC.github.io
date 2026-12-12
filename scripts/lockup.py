"""Build the Manifold lockup (wave symbol + MANIFOLD) as clean vector files.

The master lockup from the brand files sets MANIFOLD as live text in the Audiowide
font, so it only draws correctly where that font is installed. This turns the
letters into outlines, one path per letter, scales the drawing so it is 100 units
tall, and writes:

    brand/logo/manifold-lockup-navy.svg    the lockup in letter navy #142133
    brand/logo/manifold-lockup-white.svg   the same in white, for dark backgrounds
    brand/logo/header-snippet.html         the two inline SVGs used in the site header

Usage (font from `npm pack @fontsource/audiowide`, SIL Open Font License):

    pip install fonttools uharfbuzz
    python3 scripts/lockup.py MASTER.svg audiowide-latin-400-normal.woff
"""
import io
import os
import re
import sys

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont

NAVY = "#142133"
OUT = "brand/logo"


def num(x):
    s = f"{x:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def main(master, font_file):
    svg = open(master).read()
    symbol_d = re.search(r'<path\b[^>]*?\sd="([^"]+)"', svg, re.S).group(1)
    text_el = re.search(r"<text.*?</text>", svg, re.S).group(0)
    size = float(re.search(r"font-size:([\d.]+)px", text_el).group(1))
    tx = float(re.search(r'\sx="([\d.]+)"', text_el).group(1))
    ty = float(re.search(r'\sy="([\d.]+)"', text_el).group(1))
    sx, sy = map(float, re.search(r"scale\(([\d.]+),([\d.]+)\)", text_el).groups())
    word = re.search(r">([^<>]+)</tspan>", text_el).group(1).strip()

    # Shape the word with HarfBuzz so the letter spacing matches the master.
    # HarfBuzz reads plain TrueType, so a .woff is unpacked first.
    tt = TTFont(font_file)
    tt.flavor = None
    raw = io.BytesIO()
    tt.save(raw)
    font = hb.Font(hb.Face(raw.getvalue()))
    buf = hb.Buffer()
    buf.add_str(word)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    k = size/tt["head"].unitsPerEm
    glyphs, order = tt.getGlyphSet(), tt.getGlyphOrder()

    # Each letter's transform into master coordinates (the text's own scale() included).
    letters, pen_x = [], 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        gx = tx + (pen_x + pos.x_offset)*k
        gy = ty - pos.y_offset*k
        letters.append((order[info.codepoint], (sx*k, 0, 0, -sy*k, sx*gx, sy*gy)))
        pen_x += pos.x_advance

    # Ink bounds of the symbol and of the word, in master coordinates.
    bp = BoundsPen(None)
    parse_path(symbol_d, bp)
    s_box = bp.bounds
    bp = BoundsPen(glyphs)
    for name, m in letters:
        glyphs[name].draw(TransformPen(bp, m))
    w_box = bp.bounds
    y0, y1 = min(s_box[1], w_box[1]), max(s_box[3], w_box[3])
    x0 = s_box[0]
    unit = 100/(y1 - y0)  # the lockup is 100 units tall

    def norm(m=(1, 0, 0, 1, 0, 0)):
        a, b, c, d, e, f = m
        # master -> normalised: (x - x0)*unit, (y - y0)*unit
        return (a*unit, b*unit, c*unit, d*unit, (e - x0)*unit, (f - y0)*unit)

    pen = SVGPathPen(None, ntos=num)
    parse_path(symbol_d, TransformPen(pen, norm()))
    symbol = pen.getCommands()
    letter_ds = []
    for name, m in letters:
        pen = SVGPathPen(glyphs, ntos=num)
        glyphs[name].draw(TransformPen(pen, norm(m)))
        letter_ds.append(pen.getCommands())

    sym_w = (s_box[2] - s_box[0])*unit
    word_x0 = (w_box[0] - x0)*unit
    word_w = (w_box[2] - w_box[0])*unit
    total_w = (w_box[2] - x0)*unit
    os.makedirs(OUT, exist_ok=True)

    for name, colour in (("navy", NAVY), ("white", "#ffffff")):
        parts = [f'<path id="symbol" d="{symbol}"/>']
        parts += [f'<path id="letter-{i + 1}" data-letter="{ch}" d="{d}"/>'
                  for i, (ch, d) in enumerate(zip(word, letter_ds))]
        doc = (f'<?xml version="1.0" encoding="UTF-8"?>\n'
               f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(total_w)} 100" '
               f'width="{num(total_w*2)}" height="200">\n'
               f'<title>Manifold</title>\n'
               f'<!-- Official lockup with MANIFOLD outlined (Audiowide). Drawn by scripts/lockup.py. -->\n'
               f'<g fill="{colour}">\n' + "\n".join(parts) + "\n</g>\n</svg>\n")
        open(os.path.join(OUT, f"manifold-lockup-{name}.svg"), "w").write(doc)

    # Header: two inline SVGs sharing the same 100-unit height, so the symbol can be
    # revealed with a CSS mask while the letters fade in one by one.
    gap = word_x0 - sym_w
    snippet = (
        f'<svg class="lk-mark" viewBox="0 0 {num(sym_w)} 100" width="{num(sym_w)}" height="100" '
        f'aria-hidden="true" focusable="false"><path d="{symbol}"/></svg>'
        f'<svg class="lk-word" viewBox="{num(word_x0)} 0 {num(word_w)} 100" width="{num(word_w)}" height="100" '
        f'aria-hidden="true" focusable="false">'
        + "".join(f'<path d="{d}"/>' for d in letter_ds) + "</svg>"
    )
    open(os.path.join(OUT, "header-snippet.html"), "w").write(snippet + "\n")
    print(f"lockup {num(total_w)} x 100 units; symbol {num(sym_w)}; gap {num(gap)} "
          f"(margin-left {gap/100:.4f}em); word {num(word_w)}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
