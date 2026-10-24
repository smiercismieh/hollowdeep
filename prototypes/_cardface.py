"""Shared by cards-text.py and cards-sheet.py: 17c's drawCardFace as drawCardFaceProto with the hooks of the card prototypes
(PV.v: '0' = today, else the decision-013 body from cardBody(); flavorOn())."""
import os
def face(root):
    src = open(os.path.join(root, 'src', '17c_ui_boons.js'), encoding='utf-8').read()
    i = src.index('function drawCardFace(c, x, y, W, H, hv, own = null) {'); j = src.index('\n}\n', i) + 3
    f = src[i:j]
    def rep(a, b, n=1):
        nonlocal f
        assert f.count(a) == n, (a, f.count(a)); f = f.replace(a, b)
    rep('function drawCardFace(', 'function drawCardFaceProto(')
    rep("drawBoonIcon(c.id, c.rarity, x + W / 2, y + 74, 76, true);", "const IY = PV.v === '0' ? 74 : 56, IS = PV.v === '0' ? 76 : 64;\n  drawBoonIcon(c.id, c.rarity, x + W / 2, y + IY, IS, true);")
    f = f.replace("x + W / 2, y + 74, 76)", "x + W / 2, y + IY, IS)")
    rep("x + W / 2, y + 138, W - 30, 22,", "x + W / 2, y + (PV.v === '0' ? 138 : 126), W - 30, PV.v === '0' ? 22 : 25,")
    rep("drawSubLine(sub, x + W / 2, y + 166, W - 30, 13, CARD_SUB);", "if (PV.v !== '0' && A) sub.splice(0, sub.length, { t: 'Augment for your ' + b.name + ' · ', c: CARD_SUB }, rq(ownR));\n  drawSubLine(sub, x + W / 2, y + (PV.v === '0' ? 166 : 153), W - 30, PV.v === '0' ? 13 : 12, PV.v === '0' ? CARD_SUB : '#958eb8');")
    rep("  if (A) drawSubLine([rq(ownR)", "  if (PV.v !== '0') cardBody(c, b, A, up, x, y, W, H, R, R0);\n  else if (A) drawSubLine([rq(ownR)")
    rep("  drawRich(richWrap(A ? A.desc() : b.desc(c.mult), W - 44, 15), x + W / 2, y + (A || up ? 214 : 202), 21, 15);", "  if (PV.v === '0') drawRich(richWrap(A ? A.desc() : b.desc(c.mult), W - 44, 15), x + W / 2, y + (A || up ? 214 : 202), 21, 15);")
    rep("  } else if (up) {   // what you have now", "  } else if (up && PV.v !== '0') { /* the change is in the rows */ } else if (up) {   // what you have now")
    rep("wrapLines(A.flavor, W - 50).forEach", "(flavorOn() ? wrapLines(A.flavor, W - 50) : []).forEach")
    rep("wrapLines(b.flavor, W - 50).forEach", "(flavorOn() ? wrapLines(b.flavor, W - 50) : []).forEach")
    return f
