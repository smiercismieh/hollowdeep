#!/usr/bin/env python3
"""Audit P4 (HD-088), topic 6: Ember income per run from the human logs and the price of every Ember sink in CONFIG.
Runs: playtests/*.json without Lab files, de-duplicated by (player, date), bot runs and short runs (< 6 rooms, no result) left out.
Income = `kept` (Embers banked at the end, after deathKeep and the Pact multiplier); also `embers` (gathered). Only builds >= 0.97.40
(decision 005 changed foe drops and Ember doors; 0.97.42 the Pact multiplier) count for "today's" income.
Sinks: CONFIG.meta.upgrades (all tiers), CONFIG.variants.unlock (slots 2 and 3 of each of 3 classes), CONFIG.talents.tiers (3 tiers x 9 variants).

    python tools/audit/p4_economy.py > docs/audit/data/p4-economy.md
"""
import json, glob, os, re, subprocess, statistics as st
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
js = "const fs=require('fs');const C=new Function(fs.readFileSync(process.argv[1],'utf8')+';return CONFIG;')();process.stdout.write(JSON.stringify(C,(k,v)=>v===Infinity?1e9:v))"
C = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'src', '01_config.js')]))
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
COST = {'hardHits': 1, 'relentless': 1, 'horde': 1, 'anointed': 2, 'drought': 1, 'scarce': 1, 'deadline': 1, 'lords': 2}
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
runs = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'playtests', '*.json'))):
    if 'lab' in os.path.basename(f): continue
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    for r in j.get('runs') or []:
        if not r or r.get('bot') or r.get('lab') or r.get('week'): continue
        runs[(player(f), r.get('date'))] = (player(f), r)
agg = defaultdict(list)
for (pl, _), (_, r) in runs.items():
    rooms = [x for x in (r.get('rooms') or []) if x]
    res = r.get('result')
    if res not in ('win', 'death'):
        if len(rooms) < 6: continue
        res = 'left'
    if vkey(r.get('v')) < (0, 97, 40) or r.get('kept') is None: continue
    pact = sum(n * COST.get(k, 1) for k, n in ((r.get('pact') or {}).get('ranks') or {}).items())
    agg[(pl, res)].append((r['kept'], r.get('embers') or 0, len(rooms), pact, r.get('v')))
up = C['meta']['upgrades']; hub = sum(sum(v) for v in up.values())
# variants that cost Embers: every visible variant (src/10b_variants.js VARIANTS) not in CONFIG.variants.free, priced by its slot
VAR = [('bastion', 2), ('maul', 3), ('summoner', 3), ('rain', 3), ('volley', 2), ('rogue', 2), ('glyphs', 2)]
unl = sum(C['variants']['unlock'][str(sl)]['price'] for v, sl in VAR if v not in C['variants']['free'] and v not in C['variants']['hidden'])
tal = sum(t['price'] for t in C['talents']['tiers']) * 9
print("# P4: Ember income and sinks (computed by `tools/audit/p4_economy.py` from `playtests/` and CONFIG)\n")
print("## 1. Income per run (builds 0.97.40 and later; `kept` = banked)\n\n| player | result | runs | banked per run (mean, median) | gathered per run | rooms per run | Pact points (range) | versions |\n|---|---|---|---|---|---|---|---|")
for (pl, res), xs in sorted(agg.items()):
    k = [x[0] for x in xs]; e = [x[1] for x in xs]
    print(f"| {pl} | {res} | {len(xs)} | {st.mean(k):.0f}, {st.median(k):.0f} | {st.mean(e):.0f} | {st.mean(x[2] for x in xs):.0f} | {min(x[3] for x in xs)}-{max(x[3] for x in xs)} | {min((x[4] for x in xs), key=vkey)}-{max((x[4] for x in xs), key=vkey)} |")
print(f"\n## 2. Sinks (CONFIG)\n\n| sink | Embers |\n|---|---|\n| hub upgrades, every tier ({len(up)} upgrades) | {hub} |\n| variant unlocks (Shade 600, Maul / Downpour / Binder 1000; Volley and Glyphs free, Bastion hidden) | {unl} |\n| talent tiers (3 tiers x 9 variants) | {tal} |\n| **all** | **{hub + unl + tal}** |")
print("\nHub tiers: " + ', '.join(f"{k} {v}" for k, v in up.items()) + f". Gates (`meta.pactGate`): {C['meta']['pactGate']}. Variant unlocks: {C['variants']['unlock']}. Talent tiers: {C['talents']['tiers']}.")
allk = [x[0] for xs in agg.values() for x in xs]
if allk:
    m = st.mean(allk)
    print(f"\n## 3. Runs to buy everything at the mean banked income of all these runs ({m:.0f} per run)\n")
    for name, cost in (('hub', hub), ('hub + variants', hub + unl), ('everything', hub + unl + tal)): print(f"- {name}: {cost / m:.0f} runs")
doors = defaultdict(lambda: [0, 0])
for (pl, _), (_, r) in runs.items():
    if vkey(r.get('v')) < (0, 97, 40): continue
    for x in (r.get('rooms') or []):
        if not x or not x.get('doors'): continue
        for d in x['doors']: doors[d][0] += 1
        t = x.get('took')
        if isinstance(t, int) and 0 <= t < len(x['doors']): doors[x['doors'][t]][1] += 1
print("\n## 4. Exit-door rewards offered and taken (human runs, builds 0.97.40+; `doors`, `took`)\n\n| door | offered | taken | taken / offered |\n|---|---|---|---|")
for d, (o, t) in sorted(doors.items(), key=lambda kv: -kv[1][0]): print(f"| {d} | {o} | {t} | {t / o:.0%} |")
print("\n# complete")
