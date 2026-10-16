#!/usr/bin/env python3
"""Melee vs ranged summary of exported Hollowdeep run logs (decision 011, 2026-10-16).
Usage: python tools/meleesum.py [--since 0.97.20] [--all] playtests/*.json

Reads every export, de-duplicates runs by `date`, skips bot and Lab runs, keeps log 2 runs from --since on
(default 0.97.20, as brief 007). The player comes from the file name (maciej / michal / kolega = friend /
kolega2 = friend2). Prints:
  1. combat rooms per player / weapon / variant / build group: clear time, damage taken, share of rooms with a hit;
  2. boss fights per weapon: damage taken and fight time;
  3. where the damage comes from (classes below), per weapon / variant;
  4. damage per foe type, normalised by kills of that type (exposure), per weapon;
  5. damage per room against the peak number of foes in the room (perf.ent), per weapon.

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
    files = sorted(set(sum((glob.glob(a) for a in args), []))) or sorted(glob.glob('playtests/*.json'))
    runs = load(files, since)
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

if __name__ == '__main__':
    main()
