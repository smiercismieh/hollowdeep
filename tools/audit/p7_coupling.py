#!/usr/bin/env python3
"""Audit P7b (HD-088), topic 12: module coupling and unreferenced functions, from src/*.js (one concatenated global scope, src/ORDER.txt).
Definitions: top-level `function name(` and `const|let name =` at column 0. A module "uses" another when it mentions one of its definitions as a word.
Coupling: per module, how many other modules it uses and how many use it. Unreferenced: a top-level function whose name appears nowhere except its own
definition line (in src/ and tests/regression.js; a name used only by tests is reported apart). Heuristic: names built at run time, or called from HTML /
the wiki through strings, look unreferenced; every hit needs a human look before deleting.

    python tools/audit/p7_coupling.py > docs/audit/data/p7-coupling.md
"""
import re, os, glob
from collections import defaultdict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
mods = {os.path.basename(f)[:-3]: open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*.js')))}
extra = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(ROOT, 'src', 'wiki', '*.js')) + glob.glob(os.path.join(ROOT, 'src', '*.html')))
tests = open(os.path.join(ROOT, 'tests', 'regression.js'), encoding='utf-8').read()
defs = {}
for m, t in mods.items():
    for d in re.findall(r'^(?:function\s+([A-Za-z_$][\w$]*)\s*\(|(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=)', t, re.M):
        n = d[0] or d[1]
        if len(n) > 2: defs[n] = m
words = {m: set(re.findall(r'[A-Za-z_$][\w$]*', re.sub(r'//[^\n]*', '', t))) for m, t in mods.items()}
uses = defaultdict(set)
for m, ws in words.items():
    for n in ws:
        d = defs.get(n)
        if d and d != m: uses[m].add(d)
used_by = defaultdict(set)
for m, ds in uses.items():
    for d in ds: used_by[d].add(m)
print("# P7b: module coupling and unreferenced functions (computed by `tools/audit/p7_coupling.py`; heuristic, see the header)\n")
print(f"{len(mods)} modules, {len(defs)} top-level definitions.\n\n## 1. Coupling (modules used / used by), most coupled first\n\n| module | uses | used by |\n|---|---|---|")
for m in sorted(mods, key=lambda m: -(len(uses[m]) + len(used_by[m])))[:15]: print(f"| {m} | {len(uses[m])} | {len(used_by[m])} |")
allsrc = '\n'.join(mods.values()) + extra
unref, testonly = [], []
for n, m in sorted(defs.items()):
    if not re.match(r'^[a-z]', n): continue   # functions / helpers only (lower camel case); CONSTANT tables skipped
    c = len(re.findall(r'(?<![\w$.])' + re.escape(n) + r'(?![\w$])', allsrc))
    if c <= 1:
        (testonly if re.search(r'\b' + re.escape(n) + r'\b', tests) else unref).append(f"{n} ({m})")
print(f"\n## 2. Defined once, never mentioned again in src/ ({len(unref)})\n\n" + (', '.join(unref) or 'none'))
print(f"\n## 3. Mentioned only by tests/regression.js besides the definition ({len(testonly)})\n\n" + (', '.join(testonly) or 'none'))
print("\n# complete")
