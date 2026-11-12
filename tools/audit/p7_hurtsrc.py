#!/usr/bin/env python3
"""Audit P7 (HD-088): unattributed hurt sources in a botbatch export (the calibration log's `hx` keys: src|state|path). A key whose source is
empty, '?' or 'undefined' means a hit without `src` / `G.hurtSrc` (CLAUDE.md rule). Usage: python tools/audit/p7_hurtsrc.py EXPORT.json"""
import json, sys
from collections import Counter
j = json.load(open(sys.argv[1])); runs = j['runs'] if isinstance(j, dict) else j
bad = Counter(); keys = Counter()
for r in runs:
    for x in (r['log'].get('rooms') or []):
        for k, v in ((x or {}).get('hx') or {}).items():
            s = k.split('|')[0]; keys[s] += v[0]
            if s in ('', '?', 'undefined'): bad[k] += v[0]
print(f"{len(runs)} runs, {sum(keys.values())} logged hits from {len(keys)} sources; unattributed: {sum(bad.values())} {dict(bad)}")
