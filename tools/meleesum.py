#!/usr/bin/env python3
"""Melee vs ranged summary of exported Hollowdeep run logs (decision 011, 2026-10-16).
Usage: python tools/meleesum.py [--since 0.97.20] [--all] [--bot export.json ...] [--pact N] [--fit maciej:blade:0.97.54,0.97.55] playtests/*.json

Reads every export, de-duplicates runs by `date`, skips bot and Lab runs, keeps log 2 runs from --since on
(default 0.97.20, as brief 007). The player comes from the file name (maciej / michal / kolega = friend /
kolega2 = friend2). Prints:
  1. combat rooms per player / weapon / variant / build group: clear time, damage taken, share of rooms with a hit;
  2. boss fights per weapon: damage taken and fight time;
  3. where the damage comes from (classes below), per weapon / variant;
  4. damage per foe type, normalised by kills of that type (exposure), per weapon;
  5. damage per room against the peak number of foes in the room (perf.ent), per weapon;
  6. (0.97.56, D3 / HD-003) the calibration fields of newer runs, human and bot alike: damage by path (blow / shot / ground) and
     by the foe's own state at the hit (riposte vs cut, slam vs contact), HP absorbed by the swing armour, dash charges left at
     each hit, attack uptime, telegraphs in range / dodged / hit with the mean tell-to-hit time, and the tell-to-hit histogram;
  7. fit table, one row per player (or bot persona) x weapon x biome x Pact: per run-biome means of damage and hits per combat
     room, clear s per combat room, boss fight s, uptime and the dodged share of telegraphs in range; mean, SD, min-max, n.
     Human runs and bot runs (--bot: tools/botbatch.js exports) go through the same function (biome_metrics).
  8. (night 2026-10-23, --fit WHO:WEAPON[.VARIANT]:V1,V2; the variant and the borrowed threshold for n = 1 since D3 step 3, 2026-10-25) the verdict of decision 012 step 2: per biome the human mean against each bot persona's
     biome-mode runs, threshold 1 SD of the human runs (RMS over biomes of the per-biome SD); "fits" = damage and hits in >= 3 of 4 biomes.

Damage classes (from the game code, 0.97.53; `hurtGround` = a guard can never meet it):
  blow   a directed blow from a foe or boss (hurtPlayer): a front guard meets it
  shot   a projectile or beam (hurtPlayer via a shot): a front guard stops it
  body   a blast centred on the attacker's own body, started by being close (hurtGround): melee range is inside it
  flare  a blast or burning ground left where a foe died (hurtGround): you are there because you killed it up close
  ground a targeted mark, lob, lane or wave at range (hurtGround): hits any weapon that stands in it
The Vinelasher (vine at range + bite) and the Kiln's slam (a circle in front) are counted as blows, the Kiln's beams as shots.
"""
import json, sys, glob, re
from collections import defaultdict, Counter

FAMILY = {   # display name -> foe type (biome variants share the type)
    'husk': ['Husk', 'Ash Husk', 'Mossbound Husk', 'Gilded Husk'],
    'bonecaller': ['Bonecaller', 'Ashcaller', 'Thorncaller', 'Dawncaller'],
    'brute': ['Brute', 'Slag Brute', 'Barkhide Brute', 'Gilded Brute'],
    'elite': ['Elite Brute', 'Elite Slag Brute', 'Elite Barkhide', 'Elite Gilded Brute'],
    'swarmer': ['Swarmer', 'Cinder Mite', 'Spore Gnat', 'Ash Moth'],
    'hexer': ['Hexer', 'Soot Hexer', 'Bloom Hexer', 'Eclipse Hexer'],
    'thrall': ['Cinder Thrall'], 'stoker': ['Stoker'], 'flarecaster': ['Flarecaster'], 'bulwark': ['Bulwark'],
    'sporecap': ['Sporecap'], 'lasher': ['Vinelasher'], 'stalker': ['Stalker'],
    'oathknight': ['Oathknight'], 'lancer': ['Dusk Lancer'], 'adept': ['Crescent Adept'], 'champion': ['Sunsworn Champion'],
}
NAME_TYPE = {n: t for t, ns in FAMILY.items() for n in ns}
TYPE_CLASS = {   # what a foe's plain attack is
    'husk': 'blow', 'swarmer': 'blow', 'thrall': 'blow', 'bulwark': 'blow', 'stalker': 'blow', 'lasher': 'blow',
    'oathknight': 'blow', 'lancer': 'blow', 'champion': 'blow',
    'bonecaller': 'shot', 'adept': 'shot',
    'brute': 'body', 'elite': 'body', 'sporecap': 'body',
    'hexer': 'ground', 'flarecaster': 'ground',
}
BOSS_ATTACK = {
    'The Hollow Warden': {'sweep': 'blow', 'charge': 'blow', 'burst': 'shot', 'stomp': 'body', 'leap': 'ground', 'slams': 'ground'},
    'The Kiln Colossus': {'breath': 'blow', 'slam': 'blow', 'beams': 'shot', 'vent': 'body', 'exhaust': 'body', 'overheat': 'body',
                          'fissure': 'ground', 'flood': 'ground', 'meltdown': 'ground', 'slag': 'ground', 'rain': 'ground'},
    'The Thornmother': {'lash': 'blow', 'thorn ring': 'body', 'roots': 'ground', 'root reply': 'ground', 'pollen burst': 'ground',
                        'seeds': 'ground', 'brood pod': 'ground', 'spore cloud': 'ground'},
    'The Eclipsed King': {'combo': 'blow', 'riposte': 'blow', 'lunge': 'blow', 'sunwave': 'shot', 'crescents': 'shot',
                          'spin': 'body', 'rend': 'ground', 'pillars': 'ground'},
}

def classify(src):
    base, _, att = src.partition(': ')
    if base in BOSS_ATTACK:
        return BOSS_ATTACK[base].get(att, '?')
    if att in ('death flare', 'burning ground', 'volatile blast'):
        return 'flare'
    if att == 'sun flare':
        return 'body'
    if att == 'mortar' or src == 'Sunshaft' or base == 'Deadline':
        return 'ground'
    t = NAME_TYPE.get(base)
    return TYPE_CLASS.get(t, '?') if t else '?'

def src_type(src):
    base = src.partition(': ')[0]
    return NAME_TYPE.get(base) or ('boss' if base in BOSS_ATTACK else 'other')

def who_of(f):
    f = f.lower()
    if 'michal' in f: return 'michal'
    if 'kolega2' in f: return 'friend2'
    if 'kolega' in f: return 'friend'
    return 'maciej'

def vkey(v):
    return tuple(int(x) for x in re.findall(r'\d+', v))

def group(r):
    """build group of the weapon: what the Blade was at that version"""
    v, w, var = vkey(r['v']), r['weapon'], r.get('variant')
    if w != 'blade':
        return var or 'base'
    if var in ('riposte', 'bastion'):
        return var + ('-49' if var == 'riposte' and v >= (0, 97, 49) else '')
    if v >= (0, 97, 52): return 'base-52'
    if v >= (0, 97, 48): return 'base-48'
    return 'base'

def load_bot(files):
    """tools/botbatch.js exports: one run log per bot run, tagged with its persona (and the logged run a biome run replays)"""
    out = []
    for f in files:
        d = json.load(open(f))
        for x in d.get('runs', []):
            r = x.get('log')
            if not r: continue
            r['_who'] = 'bot:' + (x.get('persona') or {}).get('name', '?')
            r['_biome'] = x.get('biome')   # biome mode: only that biome was played
            r['_res'] = x.get('res')
            out.append(r)
    return out

def load(files, since):
    seen = {}
    for f in files:
        d = json.load(open(f))
        for r in d.get('runs', []):
            if r.get('bot') or r.get('lab') or r.get('log') != 2: continue
            if vkey(r['v']) < since or r['date'] in seen: continue
            r['_who'] = who_of(f)
            seen[r['date']] = r
    return [seen[k] for k in sorted(seen)]

def pct(n, d): return f"{100 * n / d:.0f}%" if d else '-'

def main():
    args = sys.argv[1:]
    since = (0, 97, 20)
    if '--since' in args:
        i = args.index('--since'); since = vkey(args[i + 1]); del args[i:i + 2]
    bots = []
    while '--bot' in args:
        i = args.index('--bot'); bots.append(args[i + 1]); del args[i:i + 2]
    pact = None
    if '--pact' in args:
        i = args.index('--pact'); pact = int(args[i + 1]); del args[i:i + 2]
    fit = None   # night 2026-10-23 (D3 step 2): --fit WHO:WEAPON:V1,V2 adds the bot vs human verdict (section 8)
    if '--fit' in args:
        i = args.index('--fit'); fit = args[i + 1]; del args[i:i + 2]
    files = sorted(set(sum((glob.glob(a) for a in args), []))) or sorted(glob.glob('playtests/*.json'))
    runs = load(files, since)
    bot_runs = load_bot(bots)
    print(f"{len(runs)} runs (log 2, from {'.'.join(map(str, since))}, no bot / Lab), files: {len(files)}")

    # 1. combat rooms
    rows = defaultdict(lambda: {'n': 0, 'clr': [], 'dmg': 0, 'hit': 0, 'runs': set(), 'deaths': 0})
    for r in runs:
        k = (r['_who'], r['weapon'], group(r), 'P%s' % (r.get('pact') or {}).get('lv', 0))
        R = rows[k]; R['runs'].add(r['date']); R['deaths'] += r['result'] == 'death'
        for x in r['rooms']:
            if x.get('kind') != 'combat': continue
            R['n'] += 1; R['dmg'] += x.get('dmg', 0); R['hit'] += x.get('dmg', 0) > 0
            if x.get('clearT'): R['clr'].append(x['clearT'])
    print('\n1. Combat rooms (clear s = mean of cleared rooms)')
    print(f"   {'player':8} {'weapon':6} {'group':11} {'pact':4} {'runs':>4} {'dead':>4} {'rooms':>5} {'clear s':>7} {'dmg/room':>8} {'rooms hit':>9}")
    for k in sorted(rows, key=lambda k: (k[0], k[1], k[2], k[3])):
        R = rows[k]
        if not R['n']: continue
        c = sum(R['clr']) / len(R['clr']) if R['clr'] else 0
        print(f"   {k[0]:8} {k[1]:6} {k[2]:11} {k[3]:4} {len(R['runs']):4} {R['deaths']:4} {R['n']:5} {c:7.1f} {R['dmg'] / R['n']:8.1f} {pct(R['hit'], R['n']):>9}")

    # 2. bosses
    B = defaultdict(lambda: [0, 0, 0.0])
    names = {0: 'Warden', 1: 'Kiln', 2: 'Thornmother', 3: 'King'}
    for r in runs:
        bi = 0
        for x in r['rooms']:
            if x.get('kind') != 'boss': continue
            b = names.get(x.get('b'), '?')
            k = (b, r['weapon'] + ('/' + group(r) if r['weapon'] == 'blade' else ''))
            B[k][0] += 1; B[k][1] += x.get('dmg', 0); B[k][2] += x.get('dur') or 0
    print('\n2. Boss fights: n, damage taken per fight, s per fight (fight duration incl. a death)')
    for k in sorted(B, key=lambda k: (list(names.values()).index(k[0]) if k[0] in names.values() else 9, k[1])):
        n, d, t = B[k]
        print(f"   {k[0]:12} {k[1]:20} n {n:2}  dmg {d / n:6.1f}  {t / n:6.1f} s")

    # 2b. HP when a boss fight starts (share of max HP), the attrition the rooms leave
    H = defaultdict(list)
    for r in runs:
        w = r['weapon'] + ('/' + group(r) if r['weapon'] == 'blade' else '')
        for x in r['rooms']:
            if x.get('kind') == 'boss' and x.get('maxHp'):
                H[(w, 'P%s' % (r.get('pact') or {}).get('lv', 0))].append(x.get('hpIn', 0) / x['maxHp'])
    print('\n2b. HP at boss entry, share of max HP: median (n fights)')
    for k in sorted(H):
        v = sorted(H[k])
        print(f"   {k[0]:20} {k[1]:4} {100 * v[len(v) // 2]:5.0f}%  ({len(v)})")

    # 3. damage classes
    C = defaultdict(Counter); unknown = Counter()
    for r in runs:
        w = r['weapon'] + ('/' + group(r) if r['weapon'] == 'blade' else '')
        for x in r['rooms']:
            part = 'boss' if x.get('kind') == 'boss' else 'rooms'
            for s, (n, d) in (x.get('hits') or {}).items():
                c = classify(s)
                if c == '?': unknown[s] += d
                C[(w, part)][c] += d; C[(w, 'all')][c] += d
    print('\n3. Damage by class (share of the damage taken; guard = what a front guard / parry can meet)')
    cls = ['blow', 'shot', 'body', 'flare', 'ground', '?']
    print(f"   {'weapon':20} {'part':5} {'total':>6} " + ' '.join(f"{c:>6}" for c in cls) + '  no guard')
    for k in sorted(C):
        t = sum(C[k].values())
        ng = C[k]['body'] + C[k]['flare'] + C[k]['ground']
        print(f"   {k[0]:20} {k[1]:5} {t:6} " + ' '.join(f"{pct(C[k][c], t):>6}" for c in cls) + f"  {pct(ng, t):>6}")
    if unknown:
        print('   unclassified:', dict(unknown))

    # 4. damage per foe type / kills of that type (rooms only)
    D = defaultdict(Counter); K = defaultdict(Counter)
    for r in runs:
        w = r['weapon'] if r['weapon'] != 'blade' else 'blade'
        for x in r['rooms']:
            if x.get('kind') != 'combat': continue
            for t, n in (x.get('killsBy') or {}).items(): K[w][t] += n
            for s, (n, d) in (x.get('hits') or {}).items(): D[w][src_type(s)] += d
    types = sorted({t for w in D for t in D[w]} | set(), key=lambda t: -sum(D[w][t] for w in D))
    ws = sorted(D)
    print('\n4. Combat rooms: damage taken from a foe type per 10 kills of that type (exposure), and total damage')
    print(f"   {'type':12} " + ' '.join(f"{w:>18}" for w in ws))
    for t in types:
        cells = []
        for w in ws:
            k = K[w][t]; d = D[w][t]
            cells.append(f"{(10 * d / k if k else float('nan')):7.1f} ({d:5}/{k:4})")
        print(f"   {t:12} " + ' '.join(f"{c:>18}" for c in cells))

    # 5. crowd: damage per room by peak foes on screen
    P = defaultdict(lambda: defaultdict(list))
    for r in runs:
        w = r['weapon']
        for x in r['rooms']:
            if x.get('kind') != 'combat' or not (x.get('perf') or {}).get('ent'): continue
            e = x['perf']['ent']; band = '<=8' if e <= 8 else ('9-12' if e <= 12 else '13+')
            P[w][band].append(x.get('dmg', 0))
    print('\n5. Combat rooms by peak foes alive (perf.ent): damage per room (n rooms)')
    for w in sorted(P):
        print(f"   {w:6} " + '  '.join(f"{b:>4}: {sum(P[w][b]) / len(P[w][b]):5.1f} ({len(P[w][b])})" for b in ('<=8', '9-12', '13+') if P[w][b]))

    calib(runs + bot_runs, pact)
    if fit: fit_table(runs, bot_runs, fit)

# --- 0.97.56: calibration fields (07g_calib.js) and the bot vs human fit -----------------------------
BUCKETS = ['<0.3', '<0.5', '<0.8', '<1.2', '>=1.2']
BIOMES = {0: 'crypt', 1: 'cinder', 2: 'vault', 3: 'court'}

def biome_metrics(rooms):
    """one run's rooms in one biome -> the fit metrics (the same code for a human and the bot)"""
    cb = [x for x in rooms if x.get('kind') == 'combat' and x.get('clearT') is not None]
    bs = [x for x in rooms if x.get('kind') == 'boss' and x.get('fight')]
    m = lambda a: sum(a) / len(a) if a else None
    up = [sum(x['up'][i] for x in cb if x.get('up')) for i in (0, 1)]
    tgs = [a for x in cb + bs for a in (x.get('tg') or {}).values()]
    inr, dod = sum(a[1] for a in tgs), sum(a[2] for a in tgs)
    return {
        'dmg': m([x.get('dmg', 0) for x in cb]), 'hits': m([sum(h[0] for h in (x.get('hits') or {}).values()) for x in cb]),
        'clear': m([x['clearT'] for x in cb]),
        'boss': m([sum(x['fight'].get('phases') or [0]) for x in bs if x.get('bossHpPct') == 0 and x['fight'].get('phases')]),   # intro end to kill
        'up': up[0] / up[1] if up[1] else None, 'dodge': dod / inr if inr else None,
    }

def calib(runs, pact):
    new = [r for r in runs if any('hx' in x or 'up' in x or 'tg' in x for x in r['rooms'])]
    print(f"\n6. Calibration fields (runs that carry them: {len(new)}; human runs from 0.97.56 on)")
    if new:
        G = defaultdict(lambda: {'path': Counter(), 'state': Counter(), 'arm': 0, 'rooms': 0, 'dc': [0, 0, 0, 0], 'up': [0, 0], 'tg': defaultdict(lambda: [0] * 5), 'tth': [0] * 5})
        for r in new:
            g = G[(r['_who'], r['weapon'])]
            for x in r['rooms']:
                g['rooms'] += 1; g['arm'] += x.get('arm', 0)
                for k, (n, d, a) in (x.get('hx') or {}).items():
                    src, st, path = k.split('|')
                    g['path'][path] += d
                    if st: g['state'][src.partition(': ')[0] + ' ' + st] += d
                for i, n in enumerate(x.get('dc') or []): g['dc'][i] += n
                if x.get('up'): g['up'][0] += x['up'][0]; g['up'][1] += x['up'][1]
                for k, a in (x.get('tg') or {}).items():
                    for i in range(5): g['tg'][k][i] += a[i]
                for i, n in enumerate(x.get('tth') or []): g['tth'][i] += n
        for (who, w), g in sorted(G.items()):
            t = sum(g['path'].values())
            print(f"   {who} / {w}: {len(set(r['date'] for r in new if r['_who'] == who and r['weapon'] == w))} runs, {g['rooms']} rooms")
            print(f"     damage by path: " + ', '.join(f"{p} {pct(g['path'][p], t)}" for p in ('blow', 'shot', 'ground')) + f" (of {t});  swing armour absorbed {g['arm']} HP ({g['arm'] / max(1, g['rooms']):.1f} per room)")
            if g['state']:
                print('     by the foe\'s state at the hit: ' + ', '.join(f"{k} {d}" for k, d in g['state'].most_common(10)))
            hs = sum(g['dc'])
            print(f"     dash charges left at a hit (0/1/2/3+): {g['dc']}" + (f" ({pct(g['dc'][0], hs)} with none)" if hs else '') + (f";  uptime {g['up'][0] / g['up'][1]:.2f} of {g['up'][1]:.0f} fight s" if g['up'][1] else ''))
            tg = g['tg']; tot = [sum(a[i] for a in tg.values()) for i in range(5)]
            if tot[0]:
                print(f"     telegraphs {tot[0]}, in range {tot[1]}, dodged {tot[2]} ({pct(tot[2], tot[1])}), hit {tot[3]};  tell-to-hit: " + ', '.join(f"{b} {n}" for b, n in zip(BUCKETS, g['tth'])))
                for k, a in sorted(tg.items(), key=lambda kv: -kv[1][3])[:8]:
                    if a[3]: print(f"       {k:42} in range {a[1]:4}  hit {a[3]:3} ({pct(a[3], a[1])})  tell-to-hit {a[4] / a[3]:.2f} s")
    # 7. fit table
    rows = defaultdict(list)
    for r in runs:
        lv = (r.get('pact') or {}).get('lv', 0)
        if pact is not None and lv != pact: continue
        for b in sorted({x.get('b') for x in r['rooms'] if x.get('b') is not None}):
            if r.get('_biome') and b != r['_biome'] - 1: continue
            rs = [x for x in r['rooms'] if x.get('b') == b]
            if not any(x.get('kind') == 'combat' for x in rs): continue
            rows[(r['_who'], r['weapon'], b, lv)].append(biome_metrics(rs))
    print(f"\n7. Fit table per biome (one value per run-biome; mean / SD / min-max over them)" + (f", Pact {pact}" if pact is not None else ''))
    cols = [('dmg', 'dmg/room', 1), ('hits', 'hits/room', 2), ('clear', 'clear s', 1), ('boss', 'boss s', 0), ('up', 'uptime', 2), ('dodge', 'dodged', 2)]
    for k in sorted(rows, key=lambda k: (k[1], k[2], k[3], not k[0].startswith('bot'), k[0])):
        ms = rows[k]; cells = []
        for c, _, d in cols:
            v = [m[c] for m in ms if m[c] is not None]
            if not v: cells.append(f"{c} -"); continue
            mu = sum(v) / len(v); sd = (sum((x - mu) ** 2 for x in v) / (len(v) - 1)) ** 0.5 if len(v) > 1 else 0
            cells.append(f"{c} {mu:.{d}f}±{sd:.{d}f} ({min(v):.{d}f}-{max(v):.{d}f})")
        print(f"   {k[0]:14} {k[1]:6} {BIOMES.get(k[2], k[2]):6} P{k[3]} n {len(ms):3}  " + '  '.join(cells))

# 8. bot vs human verdict (night 2026-10-23, D3 step 2; threshold approved by Maciej 2026-10-23)
BORROW_THR = {'dmg': 3.9, 'hits': 0.31}   # d3 step 3: decision 012 step 2, Maciej's Blade runs 0.97.54-0.97.55 (approved threshold)
FIT_COLS = [('dmg', 'dmg/room', 1), ('hits', 'hits/room', 2), ('clear', 'clear s', 1), ('boss', 'boss s', 0)]
def fit_table(runs, bot_runs, spec):
    """Per biome: the human mean over his run-biomes (all Pact levels in the set pooled) against each bot persona's mean over its
    run-biomes. Threshold per metric = 1 SD of the human runs: the root mean square over biomes of the per-biome SD (P0 + P2 pooled).
    A persona "fits" a biome on a metric when |bot - human| <= that SD; "fits overall" = damage AND hits fit in >= 3 of 4 biomes.
    Time (clear, boss) is shown and flagged but is not part of the verdict."""
    who, weapon, vs = spec.split(':'); vs = vs.split(',')
    weapon, _, variant = weapon.partition('.')   # d3 step 3: WEAPON.VARIANT (e.g. staff.glyphs) compares runs of that variant only
    H = defaultdict(list)
    for r in runs:
        if r['_who'] != who or r['weapon'] != weapon or r['v'] not in vs or (r.get('variant') or '') != variant or r.get('week'): continue
        for b in range(4):
            rs = [x for x in r['rooms'] if x.get('b') == b]
            if any(x.get('kind') == 'combat' for x in rs): H[b].append(biome_metrics(rs))
    B = defaultdict(lambda: defaultdict(list)); WIN = defaultdict(lambda: defaultdict(lambda: [0, 0]))
    for r in bot_runs:
        if r['weapon'] != weapon or not r.get('_biome') or (variant and (r.get('variant') or '') != variant): continue
        b = r['_biome'] - 1; rs = [x for x in r['rooms'] if x.get('b') == b]
        w = WIN[r['_who']][b]; w[1] += 1; w[0] += r.get('_res') in ('cleared', 'win')
        if any(x.get('kind') == 'combat' for x in rs): B[r['_who']][b].append(biome_metrics(rs))
    mean = lambda v: sum(v) / len(v) if v else None
    def sd(v):
        if len(v) < 2: return None
        m = mean(v); return (sum((x - m) ** 2 for x in v) / (len(v) - 1)) ** 0.5
    thr = {}
    for c, _, _ in FIT_COLS:
        sds = [sd([m[c] for m in H[b] if m[c] is not None]) for b in sorted(H)]
        sds = [x for x in sds if x is not None]
        thr[c] = (sum(x * x for x in sds) / len(sds)) ** 0.5 if sds else None
    borrowed = [c for c in thr if thr[c] is None and c in BORROW_THR]
    for c in borrowed: thr[c] = BORROW_THR[c]   # d3 step 3: one run per biome has no SD; borrow the approved Blade threshold (step 2), flagged
    print(f"\n8. Fit verdict: {who} {weapon} {'/'.join(vs)} (n run-biomes per biome: " + ', '.join(f"{BIOMES[b]} {len(H[b])}" for b in sorted(H)) + ')')
    print('   threshold = 1 SD of the human runs (RMS over biomes of the per-biome SD): ' + ', '.join(f"{c} ±{thr[c]:.{d}f}" for c, _, d in FIT_COLS if thr[c] is not None)
          + (f"   (BORROWED from the Blade fit of step 2 for {', '.join(borrowed)}: one human run per biome has no spread)" if borrowed else ''))
    hm = {b: {c: mean([m[c] for m in H[b] if m[c] is not None]) for c, _, _ in FIT_COLS} for b in H}
    print('   ' + f"{'':14} {'biome':6} {'n':>4} {'cleared':>8}  " + '  '.join(f"{l:>17}" for _, l, _ in FIT_COLS))
    for b in sorted(H):
        print('   ' + f"{who:14} {BIOMES[b]:6} {len(H[b]):4} {'':>8}  " + '  '.join(f"{hm[b][c]:17.{d}f}" if hm[b][c] is not None else f"{'-':>17}" for c, _, d in FIT_COLS))
    for p in sorted(B):
        ok = defaultdict(int)
        for b in sorted(H):
            ms = B[p][b]; cells = []
            for c, _, d in FIT_COLS:
                v = mean([m[c] for m in ms if m[c] is not None])
                if v is None or hm[b][c] is None: cells.append(f"{'-':>17}"); continue
                diff = v - hm[b][c]; good = thr[c] is not None and abs(diff) <= thr[c]
                if good and c in ('dmg', 'hits'): ok[c] += 1
                cells.append(f"{v:7.{d}f} ({diff:+6.{d}f}){'*' if good else ' '}")
            w = WIN[p][b]
            print('   ' + f"{p:14} {BIOMES[b]:6} {len(ms):4} {f'{w[0]}/{w[1]}':>8}  " + '  '.join(cells))
        nb = len(H); verdict = ok['dmg'] >= 3 and ok['hits'] >= 3
        print(f"   {'':14} -> damage fits {ok['dmg']}/{nb} biomes, hits {ok['hits']}/{nb}: {'FITS overall' if verdict else 'does not fit'}")
    print('   * = within 1 SD of the human mean; time (clear, boss) is flagged but not part of the verdict')

if __name__ == '__main__':
    main()
