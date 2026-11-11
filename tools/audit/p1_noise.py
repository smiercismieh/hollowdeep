#!/usr/bin/env python3
"""Audit P1 (HD-088), topic 9: how noisy is a bot batch? Reads a compact tools/botbatch.js export whose rows are
persona x weapon x cfg (what-if) x seed at Pact 0, with one cfg named "base", and prints (markdown):

  1. per persona x weapon (base): n, wins with a Wilson 95% interval, mean and SD over runs of the run score, damage taken per
     combat room, clear time per combat room; the coefficient of variation;
  2. the smallest difference a comparison of two batches can show (two-sided 5%, power 80%, normal approximation:
     2.8 * SD * sqrt(2 / n)), for n runs per side, as a share of the mean; for the win rate in percentage points;
  3. "three seeds" (the size of `tests/regression.js --balance` and of the night variant checks): with the win rate measured in 1,
     how often 3 runs of the SAME game give 0 / 1 / 2 / 3 wins, and how often two such batches differ by 2 wins or more;
  4. every other cfg against base, paired by seed: the mean per-seed difference with a 95% t interval, the SD of the per-seed
     differences against SD * sqrt(2) of unpaired runs (the correlation r of two runs on one seed), and how many seeds changed
     their result (win <-> not a win);
  5. for a cfg that is a real change (here +10% max HP): how often a random subset of k seeds, paired, shows it (interval above 0).

    python tools/audit/p1_noise.py docs/audit/data/p1-noise-full.json > docs/audit/data/p1-noise.md
    python tools/audit/p1_noise.py --reduce export.json docs/audit/data/p1-noise-full.json

--reduce turns a compact botbatch export (several MB: every room of every run) into one line of metrics per run (what this script
reads), so the data can live in the repo (files over 2 MB are not pushed). The tables accept either form.

The run score is the one of botbatch.js (bosses killed + share of the last boss's HP removed, a win = 5 + HP share left).
Everything is `computed` from `bot` runs: it measures the tool's noise, not the game's difficulty for a person.
"""
import json, sys, math, random, statistics as st
from collections import defaultdict

T95 = [12.71, 4.30, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.20, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.10, 2.09, 2.09,
       2.08, 2.07, 2.07, 2.06, 2.06, 2.06, 2.05, 2.05, 2.05, 2.04]
t95 = lambda n: T95[n - 2] if 2 <= n <= 31 else 1.96 if n > 31 else float('nan')

def wilson(k, n):
    z = 1.96; p = k / n; d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d; h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return c - h, c + h

def metrics(r):
    if 'm' in r: return r['m']   # a reduced file
    rooms = r['rooms']
    cb = [x for x in rooms if x['k'] == 'combat' and 'c' in x]
    killed = sum(1 for x in rooms if x['k'] == 'boss' and x.get('bp') == 0)
    last = rooms[-1] if rooms else None
    if r['res'] == 'win':
        kr = [x for x in rooms if x['k'] == 'boss'][-1]
        score = 5 + (max(0, kr['ho']) / kr['mx'] if kr.get('mx') else 0)
    else:
        score = killed + (1 - last['bp'] / 100 if last and last['k'] == 'boss' and last.get('bp', 0) > 0 else 0)
    avg = lambda a: sum(a) / len(a) if a else float('nan')
    return {'win': 1 if r['res'] == 'win' else 0, 'score': score, 'dmg': avg([x['d'] for x in cb]), 'clear': avg([x['c'] for x in cb]),
            'boss': avg([x['bt'] for x in rooms if x['k'] == 'boss' and x.get('bp') == 0 and 'bt' in x]),   # s per boss killed
            'time': r['time']}

def reduce(src, dst):
    data = json.load(open(src))
    runs = [{'persona': {'name': r['persona']['name']}, 'weapon': r['weapon'], 'seed': r['seed'], 'res': r['res'], 'at': r['at'],
             **({'errors': r['errors']} if r.get('errors') else {}),
             'm': {k: (None if isinstance(v, float) and math.isnan(v) else round(v, 4)) for k, v in metrics(r).items()}} for r in data['runs']]
    with open(dst, 'w') as f:
        NL = chr(10)
        f.write('{"tool": "botbatch (reduced by tools/audit/p1_noise.py)", "created": %s, "args": %s, "runs": [' % (json.dumps(data.get('created')), json.dumps(data.get('args', []))) + NL)
        f.write((',' + NL).join(json.dumps(r, separators=(',', ':')) for r in runs)); f.write(NL + '], "complete": true}' + NL)
    print(f'wrote {dst} ({len(runs)} runs)')

def main():
    if sys.argv[1] == '--reduce': return reduce(sys.argv[2], sys.argv[3])
    data = json.load(open(sys.argv[1]))
    for r in data['runs']:
        if 'm' in r: r['m'] = {k: (float('nan') if v is None else v) for k, v in r['m'].items()}
    runs = [r for r in data['runs'] if not r.get('errors')]
    bad = len(data['runs']) - len(runs)
    cells = defaultdict(dict)   # (persona, weapon, cfg) -> seed -> metrics
    for r in runs:
        w = r['weapon']; cfg = 'base'
        if '[' in w: w, cfg = w.split(' [')[0], w.split('[')[1].rstrip(']')
        cells[(r['persona']['name'], w, cfg)][r['seed']] = metrics(r)
    personas = sorted({k[0] for k in cells}); weapons = sorted({k[1] for k in cells}); cfgs = sorted({k[2] for k in cells} - {'base'})
    print(f"# P1 noise of bot batches (computed by `tools/audit/p1_noise.py` from `{sys.argv[1].replace(chr(92), '/').split('docs/audit/')[-1]}`)\n")
    print(f"Runs: {len(runs)} (page errors: {bad}), args: `{' '.join(data.get('args', []))}`\n")

    KEYS = [('score', 2), ('dmg', 1), ('clear', 1), ('boss', 1)]
    print("## 1. Spread over seeds (base game, Pact 0, full runs)\n")
    print("| persona | weapon | n | wins | win % [Wilson 95%] | score mean (SD) | dmg / room mean (SD) | clear s mean (SD) | s per boss killed mean (SD) | CV score / dmg / clear / boss |")
    print("|---|---|---|---|---|---|---|---|---|---|")
    base = {}
    for p in personas:
        for w in weapons:
            c = cells.get((p, w, 'base'))
            if not c: continue
            n = len(c); k = sum(m['win'] for m in c.values()); lo, hi = wilson(k, n)
            S = {}
            for key, _ in KEYS:
                xs = [m[key] for m in c.values() if not math.isnan(m[key])]
                S[key] = (st.mean(xs), st.stdev(xs))
            base[(p, w)] = {'n': n, 'p': k / n, 'S': S}
            print(f"| {p} | {w} | {n} | {k} | {100 * k / n:.0f} [{100 * lo:.0f}-{100 * hi:.0f}] | " +
                  " | ".join(f"{S[key][0]:.{d}f} ({S[key][1]:.{d}f})" for key, d in KEYS) +
                  " | " + " / ".join(f"{100 * S[key][1] / S[key][0]:.0f}%" for key, _ in KEYS) + " |")

    NS = [3, 5, 10, 20, 60, 200]
    print("\n## 2. Smallest difference two batches can show (two-sided 5%, power 80%; unpaired, n runs per side)\n")
    # (t 0.975 + t 0.80) at 2n - 2 degrees of freedom: the usual approximation of the two-sample t-test's detectable difference; the plain
    # z value 2.8 flatters small n (challenge of 2026-11-11: at n = 3 it gives 57% power, not 80%)
    TF = {3: 2.776 + 0.941, 5: 2.306 + 0.889, 10: 2.101 + 0.862, 20: 2.024 + 0.851, 60: 1.980 + 0.845, 200: 1.966 + 0.843}
    print("Share of the mean, from the SDs of table 1: (t 0.975 + t 0.80, at 2n - 2 df) x SD x sqrt(2 / n). A true difference of that size is found in "
          "80% of attempts, one of 0.7 of it in about half. The SDs come from this batch alone (60 runs a cell) and move by a fifth between batches. "
          "Win rate: normal approximation, not valid at n = 3 (3 of 3 against 0 of 3 has p = 0.10: nothing can be shown) and rough at n = 5.\n")
    print("| persona | weapon | metric | " + " | ".join(f"n = {n}" for n in NS) + " |")
    print("|---|---|---|" + "---|" * len(NS))
    for (p, w), b in base.items():
        for key, _ in KEYS:
            m, sd = b['S'][key]
            print(f"| {p} | {w} | {key} | " + " | ".join(f"{100 * TF[n] * sd * math.sqrt(2 / n) / m:.0f}%" for n in NS) + " |")
        q = min(max(b['p'], 0.02), 0.98)
        print(f"| {p} | {w} | win rate (pp) | " + " | ".join('none' if n == 3 else f"{100 * 2.8 * math.sqrt(2 * q * (1 - q) / n):.0f} pp" for n in NS) + " |")

    print("\n## 3. Three seeds of the same game\n")
    print("Binomial with the win rate of table 1. \"Differ by >= 2\" = two batches of 3 runs of the SAME game differ by two or three wins.\n")
    print("| persona | weapon | win rate | 0 / 3 | 1 / 3 | 2 / 3 | 3 / 3 | two batches differ by >= 1 win | by >= 2 wins |")
    print("|---|---|---|---|---|---|---|---|---|")
    for (p, w), b in base.items():
        q = b['p']; pr = [math.comb(3, k) * q ** k * (1 - q) ** (3 - k) for k in range(4)]
        d1 = sum(pr[i] * pr[j] for i in range(4) for j in range(4) if abs(i - j) >= 1)
        d2 = sum(pr[i] * pr[j] for i in range(4) for j in range(4) if abs(i - j) >= 2)
        print(f"| {p} | {w} | {100 * q:.0f}% | " + " | ".join(f"{100 * x:.0f}%" for x in pr) + f" | {100 * d1:.0f}% | {100 * d2:.0f}% |")

    print("\n## 4. What-if rows against base, paired by seed\n")
    print("r = correlation of the two runs of one seed (1 = the seed fixes the run, 0 = the seed tells nothing once anything changes). "
          "\"flipped\" = seeds whose result changed (win <-> not a win).\n")
    print("| cfg | persona | weapon | n | flipped | win pp [95%] | score diff [95%] | r score | dmg diff [95%] | r dmg | clear diff [95%] | r clear | boss s diff [95%] | r boss |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    pairs = {}
    for cfg in cfgs:
        for p in personas:
            for w in weapons:
                a, b = cells.get((p, w, cfg)), cells.get((p, w, 'base'))
                if not a or not b: continue
                seeds = sorted(set(a) & set(b)); n = len(seeds)
                flips = sum(1 for s in seeds if a[s]['win'] != b[s]['win'])
                row = [cfg, p, w, str(n), f"{flips} ({100 * flips / n:.0f}%)"]
                for key, d, k in [('win', 0, 100), ('score', 2, 1), ('dmg', 1, 1), ('clear', 1, 1), ('boss', 1, 1)]:
                    ss = [s for s in seeds if not math.isnan(a[s][key]) and not math.isnan(b[s][key])]
                    df = [a[s][key] - b[s][key] for s in ss]
                    m = st.mean(df); h = t95(len(df)) * st.stdev(df) / math.sqrt(len(df))
                    row.append(f"{m * k:+.{d}f} [{(m - h) * k:+.{d}f}, {(m + h) * k:+.{d}f}]")
                    if key != 'win':
                        xa, xb = [a[s][key] for s in ss], [b[s][key] for s in ss]
                        row.append(f"{st.correlation(xa, xb):.2f}" if st.stdev(xa) and st.stdev(xb) else '-')
                    if key == 'score': pairs[(cfg, p, w)] = df
                print("| " + " | ".join(row) + " |")

    print("\n## 5. Would a small paired batch have shown the change? (score, paired by seed)\n")
    print("Random subsets of k seeds (4000 draws, seed 1): share whose paired 95% t interval of the score difference lies above 0 "
          "(\"found\"), below 0 (\"wrong sign\"), and share whose mean difference is simply positive.\n")
    print("| cfg | persona | weapon | k = 3: found / wrong / mean > 0 | k = 5 | k = 10 | k = 20 |")
    print("|---|---|---|---|---|---|---|")
    rnd = random.Random(1)
    for (cfg, p, w), df in pairs.items():
        row = [cfg, p, w]
        for k in (3, 5, 10, 20):
            f = wr = pos = 0; N = 4000
            for _ in range(N):
                x = rnd.sample(df, k); m = st.mean(x); sd = st.stdev(x); h = t95(k) * sd / math.sqrt(k)
                if m - h > 0: f += 1
                if m + h < 0: wr += 1
                if m > 0: pos += 1
            row.append(f"{100 * f / N:.0f}% / {100 * wr / N:.0f}% / {100 * pos / N:.0f}%")
        print("| " + " | ".join(row) + " |")
    print("\n# complete")

main()
