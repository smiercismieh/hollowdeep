#!/usr/bin/env python3
"""The short fixed run list (HD-091, decision 027 Q9 / Q13; docs/RUN_LIST.md): what an export covers and its numbers, item by item.

Usage: python tools/runlist.py EXPORT.json [MORE.json ...]     (run-log and Lab exports; the bot's runs are skipped)
       --since 0.97.90   only runs on this version or later (default 0.97.90)

Items (targets and the record they test, from the audit P1 5.J / P2 5.A-E):
  1. Thornmother time (#44): fight time per Thornmother fight; the boss-time curve wants 51-62 s (Warden < Kiln < Thornmother < King).
  2. Pact 8 with Glyphs (#104): wins / losses and run time at Pact >= 8 with the Staff's Glyphs variant.
  3. The base Staff (human 8 / 8 wins so far): wins / losses, run time, mean damage taken per combat chamber.
  4. Ripostes (HD-089): the calibration log's riposte rows (0.97.91+), per foe; the press time of the parried blow against the guard.
Every number is computed from the export. n is small by design: the output says what it covers, not what is true.
"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from logsum import riposte_block, fmt_t   # the same riposte table as logsum


def vkey(v):
    try:
        return tuple(int(x) for x in str(v).split('.'))
    except ValueError:
        return (0,)


def main(paths, since):
    runs = {}
    for p in paths:
        for r in json.load(open(p, encoding='utf-8')).get('runs', []):
            runs[r['date']] = r
    rs = [r for r in sorted(runs.values(), key=lambda r: r['date'])
          if not r.get('bot') and vkey(r.get('v')) >= vkey(since) and (r.get('lab') or {}).get('mode') != 'bench']
    print(f"{len(rs)} human runs on v{since}+ ({sum(1 for r in rs if r.get('lab'))} from the Lab)")
    real = [r for r in rs if not r.get('lab')]

    print('\n1. Thornmother time (#44; target 51-62 s)')
    t = [(r, x) for r in rs for x in r.get('rooms') or [] if x.get('kind') == 'boss' and x.get('b') == 2]
    for r, x in t:
        bt = r.get('bossTimes') or []
        ft = bt[2] if len(bt) > 2 and bt[2] is not None else x.get('dur') or 0   # the run's boss time (as in the record); else the room's duration
        print(f"   {r['date'][:16]} v{r['v']} {r['weapon']}{'/' + r['variant'] if r.get('variant') else ''} Pact {(r.get('pact') or {}).get('lv', 0)}"
              f"{' LAB' if r.get('lab') else ''}: {ft:.0f} s, damage {x.get('dmg', 0)}{', died' if x.get('hpOut', 1) <= 0 else ''}")
    print(f"   covered: {len(t)} fight(s)" + ('' if len(t) >= 3 else '  (the list asks for 3)'))

    print('\n2. Pact 8 with Glyphs (#104)')
    g = [r for r in real if r.get('variant') == 'glyphs' and (r.get('pact') or {}).get('lv', 0) >= 8]
    for r in g:
        print(f"   {r['date'][:16]} v{r['v']} Pact {r['pact']['lv']} {r['result']} {fmt_t(r['time'])} rooms {r.get('chambers')}"
              + (f", killed by {r['killedBy']}" if r.get('killedBy') else ''))
    print(f"   covered: {len(g)} run(s)" + ('' if len(g) >= 2 else '  (the list asks for 2)'))

    print('\n3. The base Staff (human 8 / 8 wins so far)')
    s = [r for r in real if r['weapon'] == 'staff' and not r.get('variant')]
    for r in s:
        ch = [x for x in r.get('rooms') or [] if x.get('kind') == 'combat']
        dm = sum(x.get('dmg', 0) for x in ch) / len(ch) if ch else 0
        print(f"   {r['date'][:16]} v{r['v']} Pact {(r.get('pact') or {}).get('lv', 0)} {r['result']} {fmt_t(r['time'])}, "
              f"{len(ch)} chambers, {dm:.1f} damage per chamber" + (f", killed by {r['killedBy']}" if r.get('killedBy') else ''))
    print(f"   covered: {len(s)} run(s)" + ('' if len(s) >= 2 else '  (the list asks for 2)'))

    print('\n4. Ripostes (HD-089)')
    n = sum(len(x.get('rp') or []) for r in rs for x in r.get('rooms') or [])
    if n:
        riposte_block(rs)
    hum = sum(1 for r in rs for x in r.get('rooms') or [] for row in x.get('rp') or [] if row[0] == 'K' and row[3] is not None)
    print(f"   covered: {n} riposte row(s), {hum} from the King with a press time" + ('' if hum >= 30 else '  (the list asks for 30 from the King)'))


if __name__ == '__main__':
    a = sys.argv[1:]
    since = '0.97.90'
    if '--since' in a:
        i = a.index('--since'); since = a[i + 1]; del a[i:i + 2]
    if not a:
        print(__doc__); sys.exit(1)
    main(a, since)
