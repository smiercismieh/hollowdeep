#!/usr/bin/env python3
"""Audit P2 (HD-088), topic 5: what the calibration log (07g, from 0.97.56) recorded about foe telegraphs in human runs.
Human runs only (playtests/*.json without Lab files, de-duplicated by (player, date), bot runs left out), rooms with a `tg` field.
Per telegraph key (foe|state or boss attack): telegraphs, in range, dodged, hit, hit share of in-range telegraphs, mean tell-to-hit time (s)
of the hits. Per damage source (`hx`, src|state|path): hits and damage. Tell-to-hit histogram (`tth`). Also the same for bot runs if
--bot is given (any export holding bot runs), so the two can be put side by side.
Caveat (07g header): walking out of reach counts as a dodge; shots and marks count as in range always.

    python tools/audit/p2_tells_human.py > docs/audit/data/p2-tells-human.md
"""
import json, glob, os, sys
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__))
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
runs = {}
for f in sorted(glob.glob(os.path.join(HERE, '..', '..', 'playtests', '*.json'))):
    if 'lab' in os.path.basename(f): continue
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    for r in j.get('runs') or []:
        if not r or r.get('bot') or r.get('lab'): continue
        if any(x and 'tg' in x for x in (r.get('rooms') or [])): runs[(player(f), r.get('date'))] = (player(f), r)
bossp = defaultdict(lambda: [0, 0.0, 0.0]); kingsrc = defaultdict(float)
tg = defaultdict(lambda: [0, 0, 0, 0, 0.0]); hx = defaultdict(lambda: [0, 0.0]); tth = defaultdict(int); dc = [0, 0, 0, 0]; per = defaultdict(int); vers = set()
for (pl, _), (_, r) in runs.items():
    per[pl] += 1; vers.add(r.get('v'))
    for rm in r['rooms']:
        if not rm: continue
        if rm.get('kind') == 'boss':
            b = bossp[(pl, rm.get('b'))]; b[0] += 1; b[1] += rm.get('dmg') or 0
            b[2] += sum(v[1] for k, v in (rm.get('hx') or {}).items() if 'King: combo' in k or 'King: riposte' in k)
            if rm.get('b') == 3:
                for k, v in (rm.get('hx') or {}).items(): kingsrc[k.split('|')[0]] += v[1]
        for k, v in (rm.get('tg') or {}).items():
            a = tg[k]
            for i in range(4): a[i] += v[i]
            a[4] += v[4] if len(v) > 4 else 0
        for k, v in (rm.get('hx') or {}).items():
            hx[k][0] += v[0]; hx[k][1] += v[1]
        for i, n in enumerate(rm.get('dc') or []): dc[min(i, 3)] += n
        t = rm.get('tth')
        if isinstance(t, list):
            for i, n in enumerate(t): tth[i] += n
        elif isinstance(t, dict):
            for i, n in t.items(): tth[str(i)] += n
print("# P2: telegraphs and hits in human runs (computed by `tools/audit/p2_tells_human.py` from the calibration log in `playtests/`)\n")
print(f"Runs: {sum(per.values())} ({', '.join(f'{k} {v}' for k, v in sorted(per.items()))}); versions {', '.join(sorted(vers))}.\n")
print("## 1. Telegraphs (in range = the player was within the attack's reach during the wind-up; aimed attacks always count)\n")
print("| telegraph | count | in range | dodged | hit | hit / in range | mean tell-to-hit of hits (s) |\n|---|---|---|---|---|---|---|")
for k, a in sorted(tg.items(), key=lambda kv: -kv[1][3] / max(1, kv[1][1])):
    print(f"| {k} | {a[0]} | {a[1]} | {a[2]} | {a[3]} | {a[3] / a[1]:.0%} | " + (f"{a[4] / a[3]:.2f}" if a[3] else '-') + " |" if a[1] else f"| {k} | {a[0]} | 0 | {a[2]} | {a[3]} | - | - |")
print("\n## 2. Damage by source (hits, damage), top 40 by damage\n\n| source / state / path | hits | damage |\n|---|---|---|")
for k, a in sorted(hx.items(), key=lambda kv: -kv[1][1])[:40]: print(f"| {k} | {a[0]} | {a[1]:.0f} |")
tot = sum(a[1] for a in hx.values()); print(f"\nAll sources: {sum(a[0] for a in hx.values())} hits, {tot:.0f} damage.")
print("\n## 3. Tell-to-hit histogram (hits that came from a telegraph; buckets <0.3, <0.5, <0.8, <1.2, >=1.2 s)\n")
print(' / '.join(f"{k}: {v}" for k, v in sorted(tth.items())) or 'no tth field')
print(f"\n## 4. Hits by dash charges left at the hit (`dc`)\n\n0: {dc[0]} / 1: {dc[1]} / 2: {dc[2]} / 3: {dc[3]} (of {sum(dc)})")
print("\n## 5. Boss fights per player (room damage `dmg`; King combo + riposte from `hx`)\n\n| player | boss (log b, 0-based) | fights | damage per fight | King combo + riposte per fight |\n|---|---|---|---|---|")
for (pl, b), v in sorted(bossp.items()): print(f"| {pl} | {b} | {v[0]} | {v[1] / v[0]:.0f} | {v[2] / v[0]:.0f} |")
print(f"\nKing fights, damage by source summed over all players: total {sum(kingsrc.values()):.0f}, combo {kingsrc.get('The Eclipsed King: combo', 0):.0f}, riposte {kingsrc.get('The Eclipsed King: riposte', 0):.0f}.")
print("\n# complete")
