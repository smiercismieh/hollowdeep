#!/usr/bin/env python3
"""Night 2026-11-18b, topic 4 (decision 030): in-game collision check for candidate names.
For each candidate word: whole-word, case-insensitive hits in the string literals of src/*.js and src/wiki/*.js (comments are not strings),
with up to 3 sample strings. Read-only.

    python -I tools/audit/n18b_namecheck.py <repo root> Word1 Word2 ...
"""
import re, glob, os, sys
root, words = sys.argv[1], sys.argv[2:]
lits = []
for f in sorted(glob.glob(os.path.join(root, 'src', '*.js')) + glob.glob(os.path.join(root, 'src', 'wiki', '*.js'))):
    txt = open(f, encoding='utf-8').read()
    txt = re.sub(r'//[^\n]*', '', txt)   # drop line comments (rough: a // inside a string is rare in this code)
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|\"((?:[^\"\\\n]|\\.)*)\"", txt):
        s = m.group(1) or m.group(2) or m.group(3) or ''
        if re.search(r'[A-Za-z]{3}', s) and ' ' in s or re.match(r'^[A-Z][a-z]+', s): lits.append((os.path.basename(f), s))
print(f'{len(lits)} string literals scanned\n')
print('| word | hits | sample strings |\n|---|---|---|')
for w in words:
    rx = re.compile(r'\b' + re.escape(w) + r'(s|es)?\b', re.I)
    hits = [(f, s) for f, s in lits if rx.search(s)]
    smp = '; '.join(f'{f}: "{s[:60]}"' for f, s in hits[:3]).replace('|', '/')
    print(f'| {w} | {len(hits)} | {smp} |')
