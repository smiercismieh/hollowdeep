#!/usr/bin/env python3
"""Audit P1 (HD-088): what human data exists. Reads every export in playtests/ (not Lab files), de-duplicates runs by `date`,
skips bot runs, and prints (markdown):
  1. runs per player (from the file name) and result;
  2. runs per version band x weapon / variant x result, Maciej and the others apart: which builds have any logged human run;
  3. runs per Pact level (sum of rank x cost);
  4. the newest logged run per weapon / variant, and how many runs carry talents (`tal`).
Results: win, death, left (quit / restart / abandon with 6 rooms or more), open (no result field), short (fewer than 6 rooms
logged and no win or death: a test start).

    python tools/audit/p1_human_runs.py > docs/audit/data/p1-human-runs.md
"""
import json, glob, os, re, sys
from collections import Counter, defaultdict

COST = {'hardHits': 1, 'relentless': 1, 'horde': 1, 'anointed': 2, 'drought': 1, 'scarce': 1, 'deadline': 1, 'lords': 2}
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
def band(v):
    k = vkey(v)
    for name, lo in (('0.97.74+ (talents)', (0, 97, 74)), ('0.97.72-73 (boon doors)', (0, 97, 72)), ('0.97.64-71 (classes, variants)', (0, 97, 64)),
                     ('0.97.56-63 (calibration log)', (0, 97, 56)), ('0.97.52-55 (Blade armour)', (0, 97, 52)), ('0.97.24-51 (Pact, Forge)', (0, 97, 24)),
                     ('0.97.20-23 (build C)', (0, 97, 20))):
        if k >= lo: return name
    return 'before 0.97.20'

runs = {}
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '..', '..', 'playtests', '*.json'))):
    if 'lab' in os.path.basename(f): continue
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    for r in j.get('runs') or []:
        if not r or r.get('bot') or r.get('lab'): continue
        runs[(player(f), r.get('date'))] = (player(f), r)
rows = []
for (pl, _), (_, r) in runs.items():
    ranks = (r.get('pact') or {}).get('ranks') or {}
    rooms = [x for x in (r.get('rooms') or []) if x]
    res = r.get('result') or ('short' if len(rooms) < 6 else 'open')
    if res in ('quit', 'restart', 'abandon'): res = 'left'
    if res not in ('win', 'death') and len(rooms) < 6: res = 'short'
    rows.append({'pl': pl, 'who': 'maciej' if pl == 'maciej' else 'others', 'v': r.get('v', '?'), 'band': band(r.get('v')), 'w': r.get('weapon', '?') + ('·' + r['variant'] if r.get('variant') else ''),
                 'res': res, 'pact': sum(n * COST.get(k, 1) for k, n in ranks.items()), 'date': (r.get('date') or '')[:10], 'tal': bool(r.get('tal') and any(r['tal'])),
                 'week': bool(r.get('week')), 'rooms': len(rooms)})
RES = ['win', 'death', 'left', 'open', 'short']
def cnt(rs): c = Counter(x['res'] for x in rs); return ' / '.join(str(c.get(k, 0)) for k in RES) + ''.join(f', {k} {v}' for k, v in c.items() if k not in RES)

print("# P1: human runs on record (computed by `tools/audit/p1_human_runs.py` from `playtests/*.json`)\n")
print(f"{len(rows)} runs after de-duplication by date (bot and Lab runs left out). Counts are win / death / left / open / short "
      "(short = fewer than 6 rooms and no result).\n")
print("## 1. Per player\n\n| player | runs | win / death / left / open / short | versions | dates |\n|---|---|---|---|---|")
for pl in sorted({x['pl'] for x in rows}):
    rs = [x for x in rows if x['pl'] == pl]; vs = sorted({x['v'] for x in rs}, key=vkey); ds = sorted(x['date'] for x in rs)
    print(f"| {pl} | {len(rs)} | {cnt(rs)} | {vs[0]} - {vs[-1]} | {ds[0]} - {ds[-1]} |")
print("\n## 2. Per version band and weapon / variant\n\n| who | version band | weapon | runs | win / death / left / open / short |\n|---|---|---|---|---|")
order = ['before 0.97.20', '0.97.20-23 (build C)', '0.97.24-51 (Pact, Forge)', '0.97.52-55 (Blade armour)', '0.97.56-63 (calibration log)',
         '0.97.64-71 (classes, variants)', '0.97.72-73 (boon doors)', '0.97.74+ (talents)']
for who in ('maciej', 'others'):
    for b in order:
        g = defaultdict(list)
        for x in rows:
            if x['who'] == who and x['band'] == b: g[x['w']].append(x)
        for w in sorted(g): print(f"| {who} | {b} | {w} | {len(g[w])} | {cnt(g[w])} |")
print("\n## 3. Per Pact level (points)\n\n| who | Pact | runs | win / death / left / open / short | weapons |\n|---|---|---|---|---|")
for who in ('maciej', 'others'):
    g = defaultdict(list)
    for x in rows:
        if x['who'] == who: g[x['pact']].append(x)
    for p in sorted(g): print(f"| {who} | {p} | {len(g[p])} | {cnt(g[p])} | {', '.join(f'{k} {v}' for k, v in sorted(Counter(x['w'] for x in g[p]).items()))} |")
print("\n## 4. Newest run per weapon / variant (any player); runs with results only\n\n| weapon | runs with a result | wins | newest version | newest date | players |\n|---|---|---|---|---|---|")
g = defaultdict(list)
for x in rows:
    if x['res'] in ('win', 'death'): g[x['w']].append(x)
for w in sorted(g):
    rs = g[w]; nv = max(rs, key=lambda x: vkey(x['v']))
    print(f"| {w} | {len(rs)} | {sum(1 for x in rs if x['res'] == 'win')} | {nv['v']} | {max(x['date'] for x in rs)} | {', '.join(sorted({x['pl'] for x in rs}))} |")
print(f"\nRuns with talents picked (`tal`): {sum(1 for x in rows if x['tal'])}. Weekly runs: {sum(1 for x in rows if x['week'])}. "
      f"Newest version in any log: {max((x['v'] for x in rows), key=vkey)}.")
print("\n# complete")
