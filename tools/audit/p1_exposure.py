#!/usr/bin/env python3
"""Audit P1b (HD-088), topic 8: how much human play each part of the game has seen, per version band.
Same run set as p1_human_runs.py (playtests/*.json without Lab files, de-duplicated by (player, date), bot runs left out).
Per band: combat rooms logged per biome, boss fights per boss (a room of kind "boss"; the log field b is 0-based) and how many of them the run got past
(a later room exists or the run is a win), and runs at Pact >= 1. A boss "fight" counts every logged boss room, entered or not finished.

    python tools/audit/p1_exposure.py > docs/audit/data/p1-exposure.md
"""
import json, glob, os, re
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__))
COST = {'hardHits': 1, 'relentless': 1, 'horde': 1, 'anointed': 2, 'drought': 1, 'scarce': 1, 'deadline': 1, 'lords': 2}
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
BANDS = (('0.97.74+ (talents)', (0, 97, 74)), ('0.97.64-73 (classes, variants, doors)', (0, 97, 64)), ('0.97.52-63 (Blade armour, calib log)', (0, 97, 52)),
         ('0.97.24-51 (Pact, Forge)', (0, 97, 24)), ('0.97.00-23 (court, King, slots)', (0, 97, 0)), ('before 0.97 (no biome 4)', (0,)))
def band(v):
    k = vkey(v)
    for name, lo in BANDS:
        if k >= lo: return name
runs = {}
for f in sorted(glob.glob(os.path.join(HERE, '..', '..', 'playtests', '*.json'))):
    if 'lab' in os.path.basename(f): continue
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    for r in j.get('runs') or []:
        if not r or r.get('bot') or r.get('lab'): continue
        runs[(player(f), r.get('date'))] = (player(f), r)
agg = defaultdict(lambda: defaultdict(int))
for (pl, _), (_, r) in runs.items():
    b = band(r.get('v')); a = agg[b]; a['runs'] += 1
    pact = sum(n * COST.get(k, 1) for k, n in ((r.get('pact') or {}).get('ranks') or {}).items())
    if pact >= 1: a['pact1'] += 1
    if pl == 'maciej': a['maciej'] += 1
    rooms = [x for x in (r.get('rooms') or []) if x]
    for i, rm in enumerate(rooms):
        bi = (rm.get('b') or 0) + 1; k = rm.get('kind')  # 'b' is 0-based in the log
        if k == 'boss':
            a[f'boss{bi}'] += 1
            if i < len(rooms) - 1 or r.get('result') == 'win': a[f'past{bi}'] += 1
        elif k in ('combat', 'elite', 'chamber', 'fight', None) and rm.get('clearT') is not None:
            a[f'combat{bi}'] += 1
print("# P1b: human exposure per version band (computed by `tools/audit/p1_exposure.py` from `playtests/*.json`)\n")
print(f"{len(runs)} human runs. Boss columns: fights logged / fights got past. Combat columns: rooms with a clear time, per biome.\n")
print("| band | runs (Maciej) | Pact >= 1 | Warden | Kiln | Thornmother | King | combat b1 | b2 | b3 | b4 |\n|---|---|---|---|---|---|---|---|---|---|---|")
tot = defaultdict(int)
for name, _ in BANDS:
    a = agg.get(name)
    if not a: continue
    for k, v in a.items(): tot[k] += v
    print(f"| {name} | {a['runs']} ({a['maciej']}) | {a['pact1']} | " + ' | '.join(f"{a[f'boss{i}']} / {a[f'past{i}']}" for i in (1, 2, 3, 4)) + ' | ' + ' | '.join(str(a[f'combat{i}']) for i in (1, 2, 3, 4)) + ' |')
print(f"| **all** | {tot['runs']} ({tot['maciej']}) | {tot['pact1']} | " + ' | '.join(f"{tot[f'boss{i}']} / {tot[f'past{i}']}" for i in (1, 2, 3, 4)) + ' | ' + ' | '.join(str(tot[f'combat{i}']) for i in (1, 2, 3, 4)) + ' |')
print("\nRoom kinds seen: " + ', '.join(sorted({str(rm.get('kind')) for _, r in runs.values() for rm in (r.get('rooms') or []) if rm})))
print("\n# complete")
