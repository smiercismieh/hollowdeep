#!/usr/bin/env python3
"""Talent net power from botbatch biome-mode exports (night 2026-11-01, decision 017 zero-net check, known issue #160).

    python tools/talentsum.py tier1.json [tier23.json ...] [--md]

Input: `node tools/botbatch.js --stage-from WHO --variants ... --tal-tier N --compact --out F` (rows labelled by the talent id, '-' = none).
Every talent run is paired with the none run of the same variant, source run, biome and seed (same seed = same first rooms; the runs diverge
once the talent changes a draw). Per variant x talent, pooled over biomes:
  clear  = mean clear time of the run's combat rooms (s)        -> offence (lower = stronger)
  boss   = boss fight time when the boss died (s)               -> offence on one target
  dmg    = mean damage taken per combat room                     -> defence (lower = stronger)
  win    = biome cleared
Effects are ratios talent / none of pooled means over the paired runs, with a 95% bootstrap interval over pairs (2000 resamples, seed 1).
'noise' = the interval contains 1.0, or the effect is inside +-5% (decision 017's band is +-5-10%).
Verdict per talent (computed from the two indices, the rule is a convention of this script, not a balance target):
  offence index = geometric mean of (none / talent) for clear and boss time; defence index = none dmg / talent dmg.
  DOMINANT: one index > 1.10 with its interval above 1, the other not below 0.95.  DEAD: both inside 0.95-1.05 (no measurable effect).
  WEAK: one index < 0.90 with its interval below 1 and the other not above 1.05.  else: trade-off / within band.
"""
import json, sys, math, random, statistics as st
from collections import defaultdict

files = [a for a in sys.argv[1:] if not a.startswith('--')]
MD = '--md' in sys.argv
runs = []
for f in files:
    for r in json.load(open(f))['runs']:
        if r.get('errors'): continue
        runs.append(r)

def metrics(r):
    rooms = r.get('rooms') or []
    cb = [x for x in rooms if x.get('k') == 'combat' and x.get('c') is not None]
    boss = [x for x in rooms if x.get('k') == 'boss']
    m = {}
    m['clear'] = st.mean([x['c'] for x in cb]) if cb else None
    m['dmg'] = st.mean([x.get('d', 0) for x in cb]) if cb else None
    b = boss[-1] if boss else None
    m['boss'] = b['bt'] if b and b.get('bp') == 0 and b.get('bt') is not None else None
    m['win'] = 1 if r.get('res') == 'cleared' else 0
    return m

def vkey(r):   # variant id: the base weapon when no variant
    return r.get('variant') or r['weapon'].split('·')[0].split(' ')[0]

cells = defaultdict(dict)   # variant -> talent -> {(src, biome, seed): metrics}
for r in runs:
    t = r.get('tal') or '-'
    t = t if t == '-' else [x for x in t.split('/') if x != '-'][0] if '/' in t else t
    cells[vkey(r)].setdefault(t, {})[(r.get('src'), r.get('biome'), r.get('seed'))] = metrics(r)

rnd = random.Random(1)
def ratio_ci(pairs, key):
    """pairs: list of (talent_metrics, none_metrics); ratio of pooled means talent / none, bootstrap 95%."""
    p = [(a[key], b[key]) for a, b in pairs if a[key] is not None and b[key] is not None]
    if len(p) < 4: return None
    def rat(s):
        num = sum(x for x, _ in s); den = sum(y for _, y in s)
        return num / den if den > 0 else float('nan')
    est = rat(p); bs = []
    for _ in range(2000):
        s = [p[rnd.randrange(len(p))] for _ in p]; v = rat(s)
        if not math.isnan(v): bs.append(v)
    bs.sort()
    if not bs: return None
    return est, bs[int(0.025 * len(bs))], bs[int(0.975 * len(bs)) - 1], len(p)

def med_iqr(xs):
    xs = sorted(x for x in xs if x is not None)
    if not xs: return '-'
    q = lambda f: xs[min(len(xs) - 1, int(f * (len(xs) - 1) + 0.5))]
    return f"{st.median(xs):.1f} [{q(0.25):.1f}-{q(0.75):.1f}]"

def noise(c):
    return c is None or (c[1] <= 1.0 <= c[2]) or abs(c[0] - 1) < 0.05

out_rows = []
order = ['blade', 'rogue', 'maul', 'bow', 'volley', 'rain', 'staff', 'glyphs', 'summoner']
for v in [x for x in order if x in cells] + [x for x in cells if x not in order]:
    T = cells[v]; none = T.get('-')
    if not none: print(f'{v}: no none row'); continue
    nm = list(none.values())
    print(f"\n## {v}  (none: n {len(nm)}, cleared {sum(m['win'] for m in nm)}/{len(nm)}, clear s {med_iqr([m['clear'] for m in nm])}, "
          f"dmg/room {med_iqr([m['dmg'] for m in nm])}, boss s {med_iqr([m['boss'] for m in nm])})")
    if MD: print('| talent | n | cleared | clear s med [IQR] | dmg/room med [IQR] | boss s med [IQR] | clear x | boss x | dmg x | offence | defence | verdict |\n|---|---|---|---|---|---|---|---|---|---|---|---|')
    for t, cell in sorted(T.items()):
        if t == '-': continue
        pairs = [(cell[k], none[k]) for k in cell if k in none]
        if not pairs: continue
        cc, bc, dc = ratio_ci(pairs, 'clear'), ratio_ci(pairs, 'boss'), ratio_ci(pairs, 'dmg')
        offs = [1 / c[0] for c in (cc, bc) if c]; off = math.exp(st.mean([math.log(x) for x in offs])) if offs else float('nan')
        # offence interval: from the clear-time interval (the larger sample); defence from dmg
        off_lo = 1 / cc[2] if cc else float('nan'); off_hi = 1 / cc[1] if cc else float('nan')
        de = 1 / dc[0] if dc else float('nan'); de_lo = 1 / dc[2] if dc else float('nan'); de_hi = 1 / dc[1] if dc else float('nan')
        if (off > 1.10 and off_lo > 1 and not de < 0.95) or (de > 1.10 and de_lo > 1 and not off < 0.95): verdict = 'DOMINANT'
        elif 0.95 <= off <= 1.05 and 0.95 <= de <= 1.05: verdict = 'DEAD (no effect)'
        elif (off < 0.90 and off_hi < 1 and not de > 1.05) or (de < 0.90 and de_hi < 1 and not off > 1.05): verdict = 'WEAK'
        else: verdict = 'trade-off / in band'
        wins = sum(a['win'] for a, _ in pairs); wins0 = sum(b['win'] for _, b in pairs)
        bio = ' '.join(f"b{B} {sum(cell[k]['win'] for k in cell if k[1] == B and k in none)}/{sum(none[k]['win'] for k in cell if k[1] == B and k in none)}" for B in sorted({k[1] for k in cell}))
        f = lambda c: '-' if c is None else f"{c[0]:.2f} [{c[1]:.2f}, {c[2]:.2f}]{' ~' if noise(c) else ''}"
        tm = list(cell.values())
        row = dict(variant=v, talent=t, n=len(pairs), wins=wins, wins0=wins0, clear=cc, boss=bc, dmg=dc, off=off, de=de, verdict=verdict)
        out_rows.append(row)
        if MD:
            print(f"| {t} | {len(pairs)} | {wins} vs {wins0} ({bio}) | {med_iqr([m['clear'] for m in tm])} | {med_iqr([m['dmg'] for m in tm])} | {med_iqr([m['boss'] for m in tm])} | {f(cc)} | {f(bc)} | {f(dc)} | {off:.2f} | {de:.2f} | {verdict} |")
        else:
            print(f"  {t:16s} n {len(pairs):3d} cleared {wins:2d} vs {wins0:2d} ({bio}) | clear x {f(cc):24s} boss x {f(bc):24s} dmg x {f(dc):24s} | off {off:.2f} def {de:.2f} | {verdict}")
print('\n(~ = within noise: the 95% interval contains 1.0 or the effect is under 5%)')
json.dump([{k: v for k, v in r.items()} for r in out_rows], open('/dev/null', 'w'))
