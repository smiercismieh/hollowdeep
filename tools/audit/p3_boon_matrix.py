#!/usr/bin/env python3
"""Audit P3 (HD-088), topic 4: boon x variant matrix. Rules from the hooks (src/09_combat.js:6-69, 09b boon apply(), 10b calls to
boonOnSpecial / specCdMult / atkSpeedNow), shares from data/p3-kinds.md (expert bot, 20 runs a variant, Pact 0).
Cell = the boon's first-order damage gain for that variant (computed: multiplier x the share of damage its hook touches), or a word where the
effect is not damage. Not measured with the boon taken: first-order arithmetic on the bot's damage mix only.

    python tools/audit/p3_boon_matrix.py > docs/audit/data/p3-boon-matrix.md
"""
import re, os
HERE = os.path.dirname(os.path.abspath(__file__))
rows = {}
for line in open(os.path.join(HERE, '..', '..', 'docs', 'audit', 'data', 'p3-kinds.md'), encoding='utf-8'):
    m = re.match(r'\| (\S+) \| (\d+) \| (\d+)% \| (\d+)% \| (\d+)% \| (\d+)% \| (\d+)% \| (\d+)% \| (\d+)% \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \|', line)
    if m:
        g = m.groups(); rows[g[0]] = dict(att=int(g[2]) / 100, spe=int(g[3]) / 100, ally=int(g[4]) / 100, dash=int(g[5]) / 100,
                                          dps=float(g[9]), spm=float(g[10]), dpm=float(g[11]))
V = ['blade', 'blade·rogue', 'blade·maul', 'bow', 'bow·volley', 'bow·rain', 'staff', 'staff·glyphs', 'staff·summoner']
# single-target hit rate of the basic attack (computed from CONFIG timings; see the P3 report 3.2)
HITS = {'blade': 3.1, 'blade·rogue': 5.0, 'blade·maul': 3.8, 'bow': 2.5, 'bow·volley': 3.3, 'bow·rain': 2.5, 'staff': 6.0, 'staff·glyphs': 6.0, 'staff·summoner': 6.0}
def pct(x): return f"+{x:.0%}"
out = []
out.append("# P3: boon x variant matrix (computed by `tools/audit/p3_boon_matrix.py`; rules from the hooks, shares from `p3-kinds.md`)\n")
out.append("Cells: first-order damage gain = the boon's multiplier x the share of the variant's damage its hook touches (bot damage mix, Pact 0); words where the effect")
out.append("is not damage. Special share includes Binder's demon (its blows are Special hits since 0.97.77, `src/10b_variants.js:629-636`; the log files them as 'ally').\n")
out.append("| boon (slot) | hook (code) | " + ' | '.join(V) + " |\n|---|---|" + '---|' * len(V))
def row(name, hook, f): out.append(f"| {name} | {hook} | " + ' | '.join(f(rows[v], v) for v in V) + ' |')
spec = lambda r: r['spe'] + r['ally']
row('Heavy Hand (Attack)', "atkDmg on kind 'attack' (09_combat:9)", lambda r, v: pct(0.25 * r['att']))
row('Gale Force (Attack)', 'atkSpeedNow (blade combo, bow cd / draw, staff burst, Volley interval, Maul wind)', lambda r, v: pct(0.2 * r['att']) + ' DPS')
row('Static Strike (Attack)', "20% per 'attack' hit, chain = f(hit damage) (09_combat:63)", lambda r, v: f"{0.2 * HITS[v]:.1f} procs/s")
row('Searing Edge (Attack)', "Burn on 'attack' hit (09_combat:61)", lambda r, v: 'works')
row('Frostbite (Attack)', "slow on 'attack' hit (09_combat:63)", lambda r, v: 'works')
row('Cinder Burst (Special)', "+30% Special damage + Burn on 'special' hit (09_combat:10, 67)", lambda r, v: pct(0.3 * spec(r)))
row('Reaping (Special)', 'Special damage + heal per Special kill (demon: at most healCap 2 per summon)', lambda r, v: pct(0.3 * spec(r)) + (' (heal capped)' if v == 'staff·summoner' else ''))
row('Hoarfrost (Special)', "slow on 'special' hit (09_combat:66)", lambda r, v: 'works' if spec(r) >= 0.15 else 'works (rare hits)')
row('Overcharge (Special)', 'specCdMult on every Special cooldown (10_player, 10b)', lambda r, v: f"{r['spm']:.0f}/min, up to {r['spm'] / 0.75:.0f} if cooldown-bound")
row('Updraft (Special)', 'boonOnSpecial on every Special (all variants call it)', lambda r, v: f"{r['spm']:.0f} uses/min")
row('Dash boons (Wake, Glacial Step, Dash Strike, Featherlight, Soul Drain)', 'the shared dash', lambda r, v: f"{r['dpm']:.0f} dashes/min (bot)")
row('Passives (Kindled, Brittle, Ice Ward, Live Wire, Fleet Foot, Second Wind, Vitality, Bloodletting, Last Stand)', 'global stats / conditions', lambda r, v: 'works')
out.append("\nAugment exclusions in code: only Shockwave (`src/09d_augments.js:128`: Blade and Bow, not Volley or Shade; the 0.97.55 rule). No boon is excluded by variant.")
out.append("Superseded: decision 014's \"Binder x Cinder Burst / Hoarfrost / Reaping do nothing\" (0.97.64) no longer holds since 0.97.77 (demon blows are Special hits).")
out.append("\n# complete")
print('\n'.join(out))
