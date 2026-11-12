# P3: boon x variant matrix (computed by `tools/audit/p3_boon_matrix.py`; rules from the hooks, shares from `p3-kinds.md`)

Cells: first-order damage gain = the boon's multiplier x the share of the variant's damage its hook touches (bot damage mix, Pact 0); words where the effect
is not damage. Special share includes Binder's demon (its blows are Special hits since 0.97.77, `src/10b_variants.js:629-636`; the log files them as 'ally').

| boon (slot) | hook (code) | blade | blade·rogue | blade·maul | bow | bow·volley | bow·rain | staff | staff·glyphs | staff·summoner |
|---|---|---|---|---|---|---|---|---|---|---|
| Heavy Hand (Attack) | atkDmg on kind 'attack' (09_combat:9) | +20% | +20% | +18% | +20% | +20% | +19% | +14% | +11% | +16% |
| Gale Force (Attack) | atkSpeedNow (blade combo, bow cd / draw, staff burst, Volley interval, Maul wind) | +16% DPS | +16% DPS | +15% DPS | +16% DPS | +16% DPS | +15% DPS | +11% DPS | +9% DPS | +13% DPS |
| Static Strike (Attack) | 20% per 'attack' hit, chain = f(hit damage) (09_combat:63) | 0.6 procs/s | 1.0 procs/s | 0.8 procs/s | 0.5 procs/s | 0.7 procs/s | 0.5 procs/s | 1.2 procs/s | 1.2 procs/s | 1.2 procs/s |
| Searing Edge (Attack) | Burn on 'attack' hit (09_combat:61) | works | works | works | works | works | works | works | works | works |
| Frostbite (Attack) | slow on 'attack' hit (09_combat:63) | works | works | works | works | works | works | works | works | works |
| Cinder Burst (Special) | +30% Special damage + Burn on 'special' hit (09_combat:10, 67) | +4% | +3% | +5% | +4% | +4% | +5% | +11% | +15% | +9% |
| Reaping (Special) | Special damage + heal per Special kill (demon: at most healCap 2 per summon) | +4% | +3% | +5% | +4% | +4% | +5% | +11% | +15% | +9% (heal capped) |
| Hoarfrost (Special) | slow on 'special' hit (09_combat:66) | works (rare hits) | works (rare hits) | works | works (rare hits) | works | works | works | works | works |
| Overcharge (Special) | specCdMult on every Special cooldown (10_player, 10b) | 12/min, up to 17 if cooldown-bound | 10/min, up to 14 if cooldown-bound | 12/min, up to 16 if cooldown-bound | 16/min, up to 21 if cooldown-bound | 17/min, up to 23 if cooldown-bound | 11/min, up to 15 if cooldown-bound | 14/min, up to 18 if cooldown-bound | 22/min, up to 29 if cooldown-bound | 8/min, up to 11 if cooldown-bound |
| Updraft (Special) | boonOnSpecial on every Special (all variants call it) | 12 uses/min | 10 uses/min | 12 uses/min | 16 uses/min | 17 uses/min | 11 uses/min | 14 uses/min | 22 uses/min | 8 uses/min |
| Dash boons (Wake, Glacial Step, Dash Strike, Featherlight, Soul Drain) | the shared dash | 26 dashes/min (bot) | 25 dashes/min (bot) | 32 dashes/min (bot) | 16 dashes/min (bot) | 10 dashes/min (bot) | 14 dashes/min (bot) | 11 dashes/min (bot) | 9 dashes/min (bot) | 14 dashes/min (bot) |
| Passives (Kindled, Brittle, Ice Ward, Live Wire, Fleet Foot, Second Wind, Vitality, Bloodletting, Last Stand) | global stats / conditions | works | works | works | works | works | works | works | works | works |

Augment exclusions in code: only Shockwave (`src/09d_augments.js:128`: Blade and Bow, not Volley or Shade; the 0.97.55 rule). No boon is excluded by variant.
Superseded: decision 014's "Binder x Cinder Burst / Hoarfrost / Reaping do nothing" (0.97.64) no longer holds since 0.97.77 (demon blows are Special hits).

# complete
