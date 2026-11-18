#!/usr/bin/env python3
"""Night 2026-11-18b topic 2: Ember income, time, hub buyout point, Ember door value, Pact levels (human logs, playtests/)."""
import json, glob, os, re, statistics as st, sys
from collections import defaultdict
ROOT = sys.argv[1]
def vkey(v): return tuple(int(x) for x in re.findall(r'\d+', v or '0'))
def player(f):
    b = os.path.basename(f)
    for k, v in (('kolega2', 'friend2'), ('kolega', 'friend'), ('kacper','kacper'), ('michal', 'michal'), ('maciej', 'maciej')):
        if k in b: return v
    return '?'
UPMAX = {'vigor':3,'might':3,'swiftness':2,'quickdash':2,'secondchance':1,'fortune':2,'arsenal':1,'sorcery':1,'augury':2,'exile':2,'purse':3,'stock':1}
UPCOST = {'vigor':[40,120,240],'might':[50,150,300],'swiftness':[60,180],'quickdash':[60,180],'secondchance':[500],'fortune':[100,300],'arsenal':[150],'sorcery':[150],'augury':[250,600],'exile':[300,800],'purse':[150,400,800],'stock':[1200]}
runs = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'playtests', '*.json'))):
    if 'lab' in os.path.basename(f): continue
    try: j = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    for r in j.get('runs') or []:
        if not r or r.get('bot') or r.get('lab'): continue
        runs[(player(f), r.get('date'))] = r
byp = defaultdict(list)
for (pl, date), r in runs.items(): byp[pl].append((date, r))
print('# Topic 2 data (computed from playtests/, human runs, de-duplicated by player+date; Lab and bot runs out)\n')
print('## Per player, all builds\n')
print('| player | runs | wins | deaths | other | first / last version | Pact levels played (count) | runs with the whole hub owned at start |')
print('|---|---|---|---|---|---|---|---|')
hubspent = lambda up: sum(sum(UPCOST[k][:min(n, len(UPCOST[k]))]) for k, n in (up or {}).items() if k in UPCOST)
for pl, xs in sorted(byp.items()):
    xs.sort(key=lambda t: t[0] or '')
    res = [r.get('result') for _, r in xs]
    lv = defaultdict(int)
    for _, r in xs: lv[(r.get('pact') or {}).get('lv', 0)] += 1
    full = [i for i, (_, r) in enumerate(xs) if r.get('upgrades') and all((r['upgrades'].get(k, 0) >= m) for k, m in UPMAX.items() if k in ('vigor','might','swiftness','quickdash','secondchance','fortune','arsenal','sorcery'))]
    vs = [r.get('v') for _, r in xs]
    print(f"| {pl} | {len(xs)} | {res.count('win')} | {res.count('death')} | {len(xs)-res.count('win')-res.count('death')} | {min(vs,key=vkey)} / {max(vs,key=vkey)} | {', '.join(f'{k}: {v}' for k, v in sorted(lv.items()))} | {len(full)} (first at run {full[0]+1 if full else '-'}) |")
print('\n"Whole hub" here = the eight upgrades without a Pact gate at max (augury, exile, purse, stock left out: gated or new). Upgrades are read from the run\'s `upgrades` field (owned at the start).\n')
# hub cost owned at start, cumulative banked
print('## Hub spending vs banked Embers, chronological (builds with an `upgrades` field)\n')
print('| player | run # | date | version | result | Pact lv | kept | cumulative kept | hub owned at start (Embers) |')
print('|---|---|---|---|---|---|---|---|---|')
for pl, xs in sorted(byp.items()):
    cum = 0
    rows = []
    for i, (d, r) in enumerate(xs):
        cum += r.get('kept') or 0
        rows.append((i+1, (d or '')[:10], r.get('v'), r.get('result'), (r.get('pact') or {}).get('lv', 0), r.get('kept'), cum, hubspent(r.get('upgrades'))))
    # print every 4th + last to keep it short
    for k, row in enumerate(rows):
        if k % 5 == 0 or k == len(rows) - 1:
            print('| ' + pl + ' | ' + ' | '.join(str(x) for x in row) + ' |')
# time and income, 0.97.40+
print('\n## Income per minute (builds 0.97.40+)\n')
print('| player | result | n | minutes per run (median) | kept per run (median) | kept per minute (median) | Pact lv (median) |')
print('|---|---|---|---|---|---|---|')
agg = defaultdict(list)
for pl, xs in byp.items():
    for d, r in xs:
        if vkey(r.get('v')) < (0, 97, 40) or r.get('kept') is None or not r.get('time'): continue
        res = r.get('result') if r.get('result') in ('win', 'death') else 'other'
        if r.get('week'): res = 'weekly-' + res
        agg[(pl, res)].append((r['time'] / 60, r['kept'], (r.get('pact') or {}).get('lv', 0)))
for (pl, res), xs in sorted(agg.items()):
    print(f"| {pl} | {res} | {len(xs)} | {st.median(x[0] for x in xs):.1f} | {st.median(x[1] for x in xs):.0f} | {st.median(x[1]/x[0] for x in xs if x[0]>0):.0f} | {st.median(x[2] for x in xs)} |")
# Ember door: value at offer and what was taken instead
print('\n## Ember doors (builds 0.97.40+): value when offered, what was taken instead\n')
vals = []; took_instead = defaultdict(int); took_e = 0; offered = 0; byb = defaultdict(lambda: [0, 0])
for pl, xs in byp.items():
    for d, r in xs:
        if vkey(r.get('v')) < (0, 97, 40): continue
        cleared = 0
        for x in (r.get('rooms') or []):
            if not x: continue
            if x.get('kind') == 'combat' or x.get('kind') == 'elite': cleared += 1
            ds = x.get('doors') or []
            if 'embers' in ds:
                offered += 1
                v = 40 + 8 * cleared
                vals.append(v)
                t = x.get('took'); b = x.get('b', 0)
                byb[b][0] += 1
                if isinstance(t, int) and 0 <= t < len(ds):
                    if ds[t] == 'embers': took_e += 1; byb[b][1] += 1
                    else: took_instead[ds[t]] += 1
print(f"Offered {offered}, taken {took_e}. Value at offer (40 + 8 x combat rooms cleared, CONFIG; carried, x1.35 per boss before it is banked, x the Pact multiplier): median {st.median(vals):.0f}, range {min(vals)}-{max(vals)}.")
print('Taken instead: ' + ', '.join(f'{k} {v}' for k, v in sorted(took_instead.items(), key=lambda kv: -kv[1])) + '.')
print('By biome (offered / taken): ' + ', '.join(f"b{b}: {o} / {t}" for b, (o, t) in sorted(byb.items())) + '.')
kinds = defaultdict(int)
for pl, xs in byp.items():
    for d, r in xs:
        for x in (r.get('rooms') or [])[:3]:
            if x: kinds[x.get('kind')] += 1
print('Room kinds seen in first 3 rooms: ' + str(dict(kinds)))
