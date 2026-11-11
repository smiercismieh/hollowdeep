#!/usr/bin/env python3
"""Audit P1 (HD-088): the pooled figures the P1 report quotes, so none of them is hand arithmetic. Reads the reduced batch files
docs/audit/data/p1-noise-{full,placebo,placebo3}.json (one line of metrics per run) and p1-noise.md (table 2), prints markdown.

    python tools/audit/p1_pooled.py > docs/audit/data/p1-pooled.md

A. ranges over the six cells of p1-noise.md table 2 (smallest difference two batches can show), per metric and n
B. placebo against base, expert Bow + Staff: wins pooled per batch set, with a two-proportion z
C. max HP 110 against 100: per-seed differences pooled over the six cells (360 pairs), mean and 95% interval
D. expert base rows of all three batches: wins, where the others ended; the same pooled with the placebo rows
E. is the win rate the same in every block of 60 seeds? (chi-square of homogeneity over all expert cells of a weapon, base and placebo
   rows together; a value near its degrees of freedom = plain binomial spread, no seed-range effect)
F. total time of the expert Blade's winning runs (mean, SD)
"""
import json, os, re, math, statistics as st
from collections import Counter, defaultdict

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'audit', 'data')
def load(n):
    out = []
    for r in json.load(open(os.path.join(D, f'p1-noise-{n}.json')))['runs']:
        w, cfg = r['weapon'], 'base'
        if '[' in w: w, cfg = w.split(' [')[0], w.split('[')[1].rstrip(']')
        out.append({'batch': n, 'p': r['persona']['name'], 'w': w, 'cfg': cfg, 'seed': r['seed'], 'res': r['res'], 'at': r['at'], **{k: (float('nan') if v is None else v) for k, v in r['m'].items()}})
    return out
runs = load('full') + load('placebo') + load('placebo3')
PLACEBO = ('spd259', 'spd261', 'acc241')
z2 = lambda k1, n1, k2, n2: (k1 / n1 - k2 / n2) / math.sqrt(((k1 + k2) / (n1 + n2)) * (1 - (k1 + k2) / (n1 + n2)) * (1 / n1 + 1 / n2))

print("# P1: pooled figures (computed by `tools/audit/p1_pooled.py`)\n")
print("## A. Ranges of `p1-noise.md` table 2 over its six cells\n\n| metric | n = 3 | n = 5 | n = 10 | n = 20 | n = 60 | n = 200 |\n|---|---|---|---|---|---|---|")
rng = defaultdict(lambda: [[] for _ in range(6)])
for line in open(os.path.join(D, 'p1-noise.md'), encoding='utf-8'):
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    if len(c) == 9 and c[2] in ('score', 'dmg', 'clear', 'boss', 'win rate (pp)'):
        for i, v in enumerate(c[3:]):
            m = re.match(r'(\d+)', v)
            if m: rng[c[2]][i].append(int(m.group(1)))
for k in ('clear', 'boss', 'score', 'dmg', 'win rate (pp)'):
    print(f"| {k} | " + " | ".join((f"{min(v)}-{max(v)}" + (' pp' if 'win' in k else '%')) if v else 'none' for v in rng[k]) + " |")

print("\n## B. Placebo rows against base, expert Bow + Staff (wins)\n\n| batches | base | placebo rows | difference | z |\n|---|---|---|---|---|")
for name, bs in (('1 + 2 (seeds 301-420)', ('full', 'placebo')), ('3 (seeds 421-540)', ('placebo3',)), ('all', ('full', 'placebo', 'placebo3'))):
    g = [r for r in runs if r['p'] == 'expert' and r['w'] in ('bow', 'staff') and r['batch'] in bs]
    b = [r for r in g if r['cfg'] == 'base']; pl = [r for r in g if r['cfg'] in PLACEBO]
    kb, kp = sum(r['win'] for r in b), sum(r['win'] for r in pl)
    print(f"| {name} | {kb} / {len(b)} = {100 * kb / len(b):.1f}% | {kp} / {len(pl)} = {100 * kp / len(pl):.1f}% | {100 * (kp / len(pl) - kb / len(b)):+.1f} pp | {z2(kp, len(pl), kb, len(b)):.2f} |")

print("\n## C. Max HP 110 against 100, all six cells pooled (paired by seed)\n")
cell = defaultdict(dict)
for r in runs:
    if r['batch'] == 'full': cell[(r['p'], r['w'], r['cfg'])][r['seed']] = r
for key, k in (('score', 1), ('win', 100)):
    d = [cell[(p, w, 'hp110')][s][key] - cell[(p, w, 'base')][s][key] for (p, w, c) in list(cell) if c == 'base' for s in cell[(p, w, 'base')] if s in cell[(p, w, 'hp110')]]
    m = st.mean(d); h = 1.96 * st.stdev(d) / math.sqrt(len(d))
    print(f"- {key}: {len(d)} pairs, mean difference {m * k:+.3f} [{(m - h) * k:+.3f}, {(m + h) * k:+.3f}]" + (' pp' if key == 'win' else ''))

print("\n## D. Expert base rows of all three batches, and base + placebo rows pooled\n\n| weapon | rows | runs | wins | deaths | deaths at the Thornmother (`3:boss`) | other deaths | timeouts |\n|---|---|---|---|---|---|---|---|")
for w in ('blade', 'bow', 'staff'):
    for name, ok in (('base', lambda r: r['cfg'] == 'base'), ('base + placebo', lambda r: r['cfg'] == 'base' or r['cfg'] in PLACEBO)):
        g = [r for r in runs if r['p'] == 'expert' and r['w'] == w and ok(r)]
        dead = [r for r in g if r['res'] == 'dead']; c = Counter(r['at'] for r in dead); k = sum(r['win'] for r in g)
        other = ', '.join(f"{a} {n}" for a, n in sorted(c.items()) if a != '3:boss') or '-'
        print(f"| {w} | {name} | {len(g)} | {k} ({100 * k / len(g):.0f}%) | {len(dead)} | {c.get('3:boss', 0)} | {other} | {sum(1 for r in g if r['res'] == 'timeout')} |")

print("\n## E. Win rate per block of 60 seeds, expert, base and placebo rows together\n\n| weapon | cells of 60 runs | overall | lowest - highest cell | chi-square | df |\n|---|---|---|---|---|---|")
for w in ('bow', 'staff'):
    blocks = defaultdict(list)
    for r in runs:
        if r['p'] == 'expert' and r['w'] == w and (r['cfg'] == 'base' or r['cfg'] in PLACEBO):
            blocks[(r['batch'], r['cfg'], (r['seed'] - 301) // 60)].append(r['win'])
    K = sum(sum(v) for v in blocks.values()); N = sum(len(v) for v in blocks.values()); p = K / N
    chi = sum((sum(v) - p * len(v)) ** 2 / (p * (1 - p) * len(v)) for v in blocks.values())
    rates = sorted(sum(v) / len(v) for v in blocks.values())
    print(f"| {w} | {len(blocks)} | {K} / {N} = {100 * p:.1f}% | {100 * rates[0]:.0f}% - {100 * rates[-1]:.0f}% | {chi:.1f} | {len(blocks) - 1} |")

print("\n## F. Total run time of the expert Blade's wins (base, seeds 301-360)\n")
t = [r['time'] for r in runs if r['batch'] == 'full' and r['p'] == 'expert' and r['w'] == 'blade' and r['cfg'] == 'base' and r['win']]
print(f"- n {len(t)}, mean {st.mean(t):.0f} s ({st.mean(t) / 60:.1f} min), SD {st.stdev(t):.0f} s, min-max {min(t):.0f}-{max(t):.0f} s")
print("\n# complete")
