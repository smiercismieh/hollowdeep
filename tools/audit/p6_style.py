#!/usr/bin/env python3
"""Audit P6 (HD-088), topic 11: an inventory of the visual style literals in the drawing and UI code (src/16*.js, src/17*.js, src/08_fx.js).
Colour literals (#rgb, #rrggbb, and 'r,g,b' triples inside rgba(...) template strings), clustered by hue / lightness; line widths (`lineWidth = n`);
font sizes (`<n>px` in font strings); per module counts. Base for HD-070 (style guide), not a design.

    python tools/audit/p6_style.py > docs/audit/data/p6-style.md
"""
import re, os, glob, colorsys
from collections import Counter, defaultdict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
files = sorted(glob.glob(os.path.join(ROOT, 'src', '16*.js')) + glob.glob(os.path.join(ROOT, 'src', '17*.js')) + [os.path.join(ROOT, 'src', '08_fx.js')])
HEX = re.compile(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b"); RGB = re.compile(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})")
TRIPLE = re.compile(r"'(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})'")
LW = re.compile(r"lineWidth\s*=\s*([\d.]+)\b"); FONT = re.compile(r"(\d{1,2}(?:\.\d)?)px")
cols = Counter(); permod = defaultdict(lambda: [0, 0, 0, 0]); lws = Counter(); fonts = Counter()
def norm(h):
    h = h.lower()
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
for f in files:
    mod = os.path.basename(f)[:-3]
    for line in open(f, encoding='utf-8'):
        code = line.split('//')[0]
        c = [norm(m.group(1)) for m in HEX.finditer(code)] + [tuple(int(x) for x in m.groups()) for m in RGB.finditer(code)] + \
            [tuple(int(x) for x in m.groups()) for m in TRIPLE.finditer(code)]
        c = [x for x in c if all(v <= 255 for v in x)]
        cols.update(c); permod[mod][0] += len(c)
        l = LW.findall(code); lws.update(l); permod[mod][1] += len(l)
        fo = FONT.findall(code) if 'font' in code else []; fonts.update(fo); permod[mod][2] += len(fo)
def family(rgb):
    r, g, b = (v / 255 for v in rgb); h, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.18 or l < 0.08 or l > 0.95: return 'grey / white / black'
    d = h * 360
    for lo, name in ((15, 'red'), (40, 'orange'), (65, 'gold / yellow'), (160, 'green'), (200, 'cyan'), (250, 'blue'), (290, 'violet'), (335, 'magenta'), (361, 'red')):
        if d < lo: return name
fam = defaultdict(Counter)
for c, n in cols.items(): fam[family(c)][c] += n
print("# P6: visual style literals (computed by `tools/audit/p6_style.py` from src/16*.js, src/17*.js, src/08_fx.js)\n")
print(f"{sum(cols.values())} colour literals, {len(cols)} distinct; {sum(lws.values())} lineWidth literals ({len(lws)} distinct); {sum(fonts.values())} font sizes ({len(fonts)} distinct).\n")
print("## 1. Colour families (hue / lightness clusters)\n\n| family | uses | distinct | most used (r,g,b x uses) |\n|---|---|---|---|")
for k, c in sorted(fam.items(), key=lambda kv: -sum(kv[1].values())):
    print(f"| {k} | {sum(c.values())} | {len(c)} | " + ', '.join(f"#{'%02x%02x%02x' % x} x{n}" for x, n in c.most_common(6)) + " |")
print("\n## 2. Line widths\n\n" + ', '.join(f"{k} x{v}" for k, v in sorted(lws.items(), key=lambda kv: float(kv[0]))))
print("\n## 3. Font sizes (px)\n\n" + ', '.join(f"{k} x{v}" for k, v in sorted(fonts.items(), key=lambda kv: float(kv[0]))))
print("\n## 4. Per module (colours / lineWidth / font sizes)\n\n| module | colours | lineWidth | fonts |\n|---|---|---|---|")
for m, v in sorted(permod.items(), key=lambda kv: -kv[1][0]): print(f"| {m} | {v[0]} | {v[1]} | {v[2]} |")
print("\nCaveats: colours built at run time (palette tables, `rgbOf`, string concatenation of variables) are not seen; a literal used in a palette table counts once.")
print("\n# complete")
