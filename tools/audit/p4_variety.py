#!/usr/bin/env python3
"""Audit P4 (HD-088), topic 7: how much runs repeat. From room records (`killsBy` = foe types killed in a cleared combat room, `reward`,
`doors` = rewards offered on the exit doors). Sources: human runs in playtests/ (builds >= 0.97.24, where biome 4 and the reward rules exist; de-duplicated),
and optionally a botbatch export (argv[1]; different seeds, same build 0.97.89).
Per chamber position (biome, chamber): distinct foe-type sets, the chance that two runs share the same SET of foe types and the same exact COUNTS.
Per run: the reward sequence of biome 1; the chance two runs share it.

    python tools/audit/p4_variety.py [botbatch.json] > docs/audit/data/p4-variety.md
"""
import json, glob, os, re, sys, itertools
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
def human():
    runs = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'playtests', '*.json'))):
        if 'lab' in os.path.basename(f): continue
        try: j = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        for r in j.get('runs') or []:
            if r and not r.get('bot') and not r.get('lab') and vkey(r.get('v')) >= (0, 97, 24): runs[(player(f), r.get('date'))] = r   # (player, date), as p1_human_runs.py
    return list(runs.values())
def bot(path):
    j = json.load(open(path)); return [r['log'] for r in (j['runs'] if isinstance(j, dict) else j)]
def pairshare(items):
    n = len(items)
    if n < 2: return None
    c = Counter(items); return sum(v * (v - 1) for v in c.values()) / (n * (n - 1))
def report(name, runs):
    pos = defaultdict(list); seq = []
    for r in runs:
        rooms = [x for x in (r.get('rooms') or []) if x]
        s = []
        for x in rooms:
            if x.get('kind') == 'combat' and x.get('killsBy'):
                pos[(x.get('b', 0) + 1, x.get('ch'))].append(x['killsBy'])
            if x.get('b') == 0 and x.get('kind') in ('combat', 'fountain'): s.append(x.get('reward') or x.get('kind'))
        if len(s) >= 6: seq.append(tuple(s[:6]))
    print(f"## {name} ({len(runs)} runs)\n")
    print("| biome | chamber | rooms | distinct foe-type sets | P(two runs share the set) | P(share exact counts) |\n|---|---|---|---|---|---|")
    for k in sorted(pos):
        xs = pos[k]
        if len(xs) < 5: continue
        sets = [tuple(sorted(d)) for d in xs]; exact = [tuple(sorted(d.items())) for d in xs]
        print(f"| {k[0]} | {k[1]} | {len(xs)} | {len(set(sets))} | {pairshare(sets):.0%} | {pairshare(exact):.0%} |")
    if seq:
        print(f"\nBiome 1 reward sequence (first 6 rooms): {len(seq)} runs, {len(set(seq))} distinct, P(two runs share it) = {pairshare(seq):.1%}. Most common: {Counter(seq).most_common(1)[0]}\n")
print("# P4: run variety (computed by `tools/audit/p4_variety.py` from room records)\n")
print("A foe-type set ignores counts; exact counts compare the full kill tally of the room. Chamber positions with fewer than 5 rooms are left out.\n")
report('Human runs, builds 0.97.24+', human())
if len(sys.argv) > 1: report('Bot runs, 0.97.89 (botbatch export)', bot(sys.argv[1]))
print("# complete")
