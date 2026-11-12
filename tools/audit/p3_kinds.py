#!/usr/bin/env python3
"""Audit P3 (HD-088), topic 4: what kind of hit each variant deals, as the run log records it (`room.dealt` by kind: attack / special /
dash / chain / burn / ally) and how often it uses its Special and dash (`room.ev`). Input: a botbatch export (full runs, expert bot, Pact 0).
Boon hooks read the kind (src/09_combat.js:4, 60-69): Attack-slot on-hit boons need 'attack' hits, Special-slot boons need 'special' hits or
Special uses, Dash boons need dashes. Binder's demon deals Special-kind hits that the log records as 'ally' (09_combat.js RunLog.dealt call).
Bot caveat (P1a): the bot plays variant specials by simple rules (vanish on cooldown, demon at half Charge, glyphs where it aims).

    node tools/botbatch.js --weapons blade,blade:rogue,blade:maul,bow,bow:volley,bow:rain,staff,staff:glyphs,staff:summoner \
         --seeds 301-320 --jobs 4 --limit 600 --out F.json
    python tools/audit/p3_kinds.py F.json > docs/audit/data/p3-kinds.md
"""
import json, sys, statistics as st
from collections import defaultdict
runs = json.load(open(sys.argv[1]))
runs = runs['runs'] if isinstance(runs, dict) else runs
KINDS = ['attack', 'special', 'ally', 'dash', 'chain', 'burn', 'combo']
agg = defaultdict(lambda: defaultdict(list))
for r in runs:
    w = r['weapon'] if '·' in r['weapon'] else r['weapon'] + ('·' + r['variant'] if r.get('variant') else '')
    rooms = [x for x in (r['log'].get('rooms') or []) if x and x.get('kind') == 'combat']
    tot = defaultdict(float); fight = 0.0; ev = defaultdict(int)
    for x in rooms:
        for k, v in (x.get('dealt') or {}).items(): tot['burn' if k.startswith('burn') else k] += v   # burn is logged per source: burn:searing ...
        fight += x.get('clearT') or 0
        for k, v in (x.get('ev') or {}).items(): ev[k] += v
    s = sum(tot.values()) or 1
    a = agg[w]
    for k in KINDS: a[k].append(tot[k] / s)
    a['dps'].append(s / max(fight, 1)); a['spec_per_min'].append(ev['special'] * 60 / max(fight, 1)); a['dash_per_min'].append(ev['dash'] * 60 / max(fight, 1))
    a['rooms'].append(len(rooms))
print("# P3: damage by hit kind per variant (computed by `tools/audit/p3_kinds.py` from a botbatch export; expert bot, Pact 0, combat rooms only)\n")
print(f"{len(runs)} runs. Shares are the mean over runs of each run's share of combat-room damage; DPS = combat-room damage / clear time.\n")
print("| variant | runs | attack | special | ally (demon) | dash | chain | burn | combo | DPS | Special uses / min | dashes / min | combat rooms / run |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|")
for w in ['blade', 'blade·rogue', 'blade·maul', 'bow', 'bow·volley', 'bow·rain', 'staff', 'staff·glyphs', 'staff·summoner']:
    a = agg.get(w)
    if not a: continue
    m = lambda k: st.mean(a[k])
    print(f"| {w} | {len(a['dps'])} | " + ' | '.join(f"{m(k):.0%}" for k in KINDS) + f" | {m('dps'):.1f} | {m('spec_per_min'):.1f} | {m('dash_per_min'):.1f} | {m('rooms'):.1f} |")
print("\n# complete")
