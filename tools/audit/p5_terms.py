#!/usr/bin/env python3
"""Audit P5 (HD-088), topic 2, automated pass: term counts in player-facing string literals.
Strings: single-quoted literals (no escapes) and template literals of 12+ characters, outside `//` comments, in src/17*.js, src/wiki/wiki_text.js
(comments not stripped there: it is all text), and the variant / talent / boon / augment / combo / Pact / hub / Forge modules. Counts are word-start
matches (case-sensitive for the capitalised forms). A literal can hold code (template expressions), so the counts are approximate.

    python tools/audit/p5_terms.py > docs/audit/data/p5-terms.md
"""
import re, glob, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
files = sorted(glob.glob(os.path.join(ROOT, 'src', '17*.js'))) + [os.path.join(ROOT, 'src', p) for p in ('wiki/wiki_text.js', '10b_variants.js', '10c_talents.js',
         '09b_boons.js', '09d_augments.js', '09c_combos.js', '07d_pact.js', '07b_meta.js', '13b_forge.js')]
S = []
for f in files:
    for line in open(f, encoding='utf-8'):
        code = line if f.endswith('wiki_text.js') else line.split('//')[0]
        for m in re.finditer(r"'([^'\\]{12,})'|`([^`]{12,})`", code): S.append(m.group(1) or m.group(2))
pairs = [('RMB', 'Special'), ('LMB', 'Attack'), ('enem', 'foe'), ('armor', 'armour'), ('invulnerab', 'Untouchable')]
print("# P5: term counts in string literals (computed by `tools/audit/p5_terms.py`; scope and caveats in the script header)\n")
print(f"{len(S)} string literals.\n\n| term A | count | term B | count |\n|---|---|---|---|")
def count(w): return sum(len(re.findall(r'\b' + w, s)) for s in S)
for a, b in pairs:
    print(f"| {a} | {count(a)} | {b} | {count(b)} |")
print("\n# complete")
