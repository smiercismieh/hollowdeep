#!/usr/bin/env python3
"""Audit P7 (HD-088), topics 12-13: sizes and upkeep, computed.
Code: lines and bytes per module (src/*.js), regression checks (tests/regression.js `check('...')`).
Docs: bytes of the living docs, CLAUDE.md and docs/rules (tokens guessed at 4 bytes per token), patchnotes count, CHANGELOG versions.
KNOWN_ISSUES: open rows by priority and by the version they were opened in. TEST_BACKLOG: lines in "Open".
Board (optional argv[1] = a directory of card JSON files saved with ArtifactData list --out_dir): cards per status, 'doing' cards and their last update,
cards in 'playtest', how many have `value` filled. Card titles are not printed (Polish, Maciej's).

    python tools/audit/p7_process.py [board_dir] > docs/audit/data/p7-process.md
"""
import os, re, glob, json, sys
from collections import Counter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = lambda *a: os.path.join(ROOT, *a)
print("# P7: code and process sizes (computed by `tools/audit/p7_process.py`)\n")
mods = [(os.path.basename(f), sum(1 for _ in open(f, encoding='utf-8')), os.path.getsize(f)) for f in glob.glob(P('src', '*.js'))]
print(f"## 1. Code\n\n{len(mods)} modules, {sum(m[1] for m in mods)} lines, {sum(m[2] for m in mods) / 1e6:.2f} MB. Largest:\n")
print("| module | lines | KB |\n|---|---|---|")
for m in sorted(mods, key=lambda m: -m[1])[:10]: print(f"| {m[0]} | {m[1]} | {m[2] / 1e3:.0f} |")
checks = re.findall(r"check\('([^']*)'", open(P('tests', 'regression.js'), encoding='utf-8').read())
print(f"\nRegression checks: {len(checks)} (`tests/regression.js`, {sum(1 for _ in open(P('tests', 'regression.js'), encoding='utf-8'))} lines).")
docs = ['CLAUDE.md'] + [os.path.join('docs', d) for d in ('CHANGELOG.md', 'PLAYTESTS.md', 'TEST_BACKLOG.md', 'KNOWN_ISSUES.md', 'ARCHITECTURE.md', 'STATUS.md', 'LOOP_PLAN.md')]
print("\n## 2. Docs (bytes; tokens guessed at 4 bytes each)\n\n| file | KB | tokens (guessed) |\n|---|---|---|")
for d in docs: s = os.path.getsize(P(d)); print(f"| {d} | {s / 1e3:.0f} | {s // 4} |")
rules = sum(os.path.getsize(f) for f in glob.glob(P('docs', 'rules', '*.md')))
print(f"| docs/rules/*.md ({len(glob.glob(P('docs', 'rules', '*.md')))} files) | {rules / 1e3:.0f} | {rules // 4} |")
cl = open(P('docs', 'CHANGELOG.md'), encoding='utf-8').read()
print(f"\nCHANGELOG: {len(re.findall(r'^## ', cl, re.M))} version entries; patchnotes: {len(glob.glob(P('patchnotes', 'v*.md')))} files.")
ki = open(P('docs', 'KNOWN_ISSUES.md'), encoding='utf-8').read(); op = ki[:ki.index('## Fixed')]
rows = [l for l in op.split('\n') if re.match(r'\| \d+ \|', l)]; pr = Counter(); band = Counter()
for l in rows:
    c = [x.strip() for x in l.split('|')]; pr[c[-2]] += 1
    k = tuple(int(x) for x in re.findall(r'\d+', c[-3])) or (0,)
    band['before 0.97' if k < (0, 97) else '0.97.00-29' if k < (0, 97, 30) else '0.97.30-59' if k < (0, 97, 60) else '0.97.60+'] += 1
print(f"\n## 3. KNOWN_ISSUES open rows: {len(rows)}\n\nBy priority: {dict(pr)}. By the version they were opened in: {dict(band)}.")
tb = open(P('docs', 'TEST_BACKLOG.md'), encoding='utf-8').read(); o = tb[tb.index('## Open'):tb.index('## Checked')]
print(f"\nTEST_BACKLOG: {len([l for l in o.split(chr(10)) if re.match(r'(- |\d+\. |\| )', l)])} item lines in Open.")
if len(sys.argv) > 1:
    cards = []
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.json'))):
        j = json.load(open(f)); cards.append(j.get('data') or j)
    st = Counter(c.get('status') for c in cards)
    print(f"\n## 4. Board (snapshot of {len(cards)} cards)\n\nBy status: {dict(st)}. `value` filled: {sum(1 for c in cards if c.get('value'))} of {len(cards)}.")
    print("Doing: " + ', '.join(f"{c['id']} (updated {c.get('updated', '')[:10]})" for c in cards if c.get('status') == 'doing') + ".")
    print("Playtest: " + ', '.join(f"{c['id']} ({c.get('updated', '')[:10]})" for c in cards if c.get('status') == 'playtest') + ".")
print("\n# complete")
