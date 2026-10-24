"""Build the card-text prototype (HD-024): python prototypes/cards-text.py <out.html>
Copies drawCardFace from src/17c_ui_boons.js as drawCardFaceProto with the variant hooks, pastes it into
cards-text.inject.js and injects that into dist/hollowdeep.html (game-proto.py). Build dist first."""
import os, sys, subprocess, tempfile
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
src = open(os.path.join(root, 'src', '17c_ui_boons.js'), encoding='utf-8').read()
i = src.index('function drawCardFace(c, x, y, W, H, hv, own = null) {'); j = src.index('\n}\n', i) + 3
f = src[i:j]
def rep(a, b, n=1):
    global f
    assert f.count(a) == n, (a, f.count(a)); f = f.replace(a, b)
rep('function drawCardFace(', 'function drawCardFaceProto(')
rep("drawBoonIcon(c.id, c.rarity, x + W / 2, y + 74, 76, true);", "const IY = PV.v === '0' ? 74 : 64, IS = PV.v === '0' ? 76 : 64;\n  drawBoonIcon(c.id, c.rarity, x + W / 2, y + IY, IS, true);")
f = f.replace("x + W / 2, y + 74, 76)", "x + W / 2, y + IY, IS)")
rep("x + W / 2, y + 138, W - 30, 22,", "x + W / 2, y + (PV.v === '0' ? 138 : 120), W - 30, 22,")
rep("drawSubLine(sub, x + W / 2, y + 166, W - 30, 13, CARD_SUB);", "if (PV.v !== '0' && A) sub.splice(0, sub.length, { t: 'Augment for your ' + b.name + ' · ', c: CARD_SUB }, rq(ownR));\n  drawSubLine(sub, x + W / 2, y + (PV.v === '0' ? 166 : 146), W - 30, 13, CARD_SUB);")
rep("  if (A) drawSubLine([rq(ownR)", "  if (PV.v !== '0') cardBody(c, b, A, up, x, y, W, H, R, R0);\n  else if (A) drawSubLine([rq(ownR)")
rep("  drawRich(richWrap(A ? A.desc() : b.desc(c.mult), W - 44, 15), x + W / 2, y + (A || up ? 214 : 202), 21, 15);", "  if (PV.v === '0') drawRich(richWrap(A ? A.desc() : b.desc(c.mult), W - 44, 15), x + W / 2, y + (A || up ? 214 : 202), 21, 15);")
rep("  } else if (up) {   // what you have now", "  } else if (up && PV.v !== '0') { /* the change is in the rows */ } else if (up) {   // what you have now")
rep("wrapLines(A.flavor, W - 50).forEach", "(flavorOn() ? wrapLines(A.flavor, W - 50) : []).forEach")
rep("wrapLines(b.flavor, W - 50).forEach", "(flavorOn() ? wrapLines(b.flavor, W - 50) : []).forEach")
inj = open(os.path.join(here, 'cards-text.inject.js'), encoding='utf-8').read().replace('__FACE__', f)
tmp = os.path.join(tempfile.mkdtemp(), 'inject.js'); open(tmp, 'w', encoding='utf-8').write(inj)
subprocess.run([sys.executable, os.path.join(here, 'game-proto.py'), tmp, sys.argv[1]], check=True)
