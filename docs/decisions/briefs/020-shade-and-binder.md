# Brief 020: Shade rework (HD-020) and Binder's demon (HD-022), night 2026-10-31

Input for the council and decision 020. Both topics are variant reworks on 0.97.74; they share one brief and one council round per persona.
Labels: **computed** = arithmetic from CONFIG / logs; **guessed** = nobody measured it. "Paper DPS" ignores travel, misses and boons.

## What Maciej asked (2026-10-31, decision 018 and tonight's prompt)

- **Shade** (Duelist II, `rogue`): "too weak; the fighting distance is much shorter; the Special does not feel powerful or rewarding."
  His ideas: (1) more reach, (2) **the Special gives crits for a time window, not for one hit**, (3) **two weapons (two blades)**, to be judged.
- **Binder** (Occultist III, `summoner`): "the demon is somewhat useless": Special-slot boons do nothing for it (no freeze, no burn), foes do not
  target it, so it runs after enemies and does little. Tonight's rule: **the demon must matter** (Special boons act on the demon, foes target it)
  **at a similar total power: move strength from the staff to the demon, do not add.** Bot before and after.
- Not in scope: the class look (decision 019, a separate build), the demon's art (HD-058, a prototype tonight), names.

## Data: Michał's 0.97.74 runs (one run per variant, so signals, not verdicts; computed from `playtests/2026-10-31-michal.json`)

| Run | Pact | Result | Damage per combat room, biomes 1 / 2 / 3 / 4 | Clear s per room | Special share of damage dealt |
|---|---|---|---|---|---|
| Shade | 2 (Horde 2) | death, King (riposte 6× = 228 of 353) | 11.5 / 28.3 / **42.3** / 15.3 | 31.7 / 31.9 / 36.2 / 19.0 | **5%** (100 vanishes, 30 per use = one crit swing) |
| Blade (base) | 4 (Hard Hits 1, Horde 3) | win | 15.7 / 20.5 / 28.5 / 41.0 | 25.2 / 28.5 / 28.6 / 20.9 | 14% |
| Binder | 2 (Horde 2) | win, 213 damage taken (safest run he logged) | 0 / 4.3 / 0 / 7.2 | 27.5 / 36.6 / 27.2 / 20.1 | demon 9% (6455), attack 40%, combo 29%, Searing Edge burn 18% |
| Maul | 4 (Hard Hits 1, Horde 3) | death, Vault room 5 | 13.5 / 34.7 / 55.8 | 27.9 / 24.6 / 43.8 | Quake 9% |

Confounds: Shade was his first 0.97.74 run, Blade came the next morning; Shade had the easier Pact. Maciej's own Shade runs: 3 rooms (0.97.70, aborted).

**Bot before (0.97.74, this night):** see the table appended at the end of this brief (expert = near-perfect dodges; m20 = misses 20% of telegraphs).

## Shade today (CONFIG.variants.rogue, 10b)

- Daggers: 15 damage per slash, wind 0.04 + active 0.04 + recovery 0.12 = 0.2 s, **reach 64 px, arc 110°**; paper **75 DPS** (computed).
  Blade: 20 / 20 / 32 over 0.98 s = **73 DPS**, reach **88 / 88 / 92**, arc 130°, **swing armour ×0.6** while swinging (Shade: none).
  Reach: Shade is **27-30% shorter** (computed). Move while slashing: Shade ×0.7, Blade ×0.35.
- Backstab ×1.5 when you stand > 110° off the foe's facing. Michał: 254 backstabs in a run (~10% of hits, computed roughly from attack damage / 15).
- Vanish (RMB): cd 6 s, 1.4 s; non-boss foes within 220 px act on a decoy where you stood; you move ×1.15 as a shadow; taking damage ends it.
  Ambush: the first swing out of the shadow (or within 0.5 s after) is a Special crit (×2). **The Special's damage is one extra 15 per 6 s ≈ +2.5 DPS**
  (computed), which is the 5% in the log. Its real value is defensive (the decoy); that is not what Maciej feels as "rewarding".
- The ambush swing is kind `special` with the Blade, so it **breaks the King's / Oathknight's guard** (like the Blade's lunge). Plain slashes into a raised guard
  from the front are parried and trigger the King's riposte when you are within 280 px: fast weak hits feed the riposte (Michał's death).
- Talents (decision 017, built in 0.97.74): T1 Flanker / Heartseeker (backstab angle and mult), T2 Thick Smoke / Quick Smoke (vanish length / cd;
  Quick Smoke: the ambush breaks no guard), T3 Smoke Cloak (×0.5 damage taken while hidden) / **Shadow Run (ambush ×1.5 instead of a crit)**.

### Shade levers (all guessed until the council sets them)

- **R. Reach:** 64 → 72-80 px (Blade 88). Arc 110 → 120°.
- **W. Crit window** (Maciej): the ambush opens a window of W s in which **every slash crits** (×2). Extra damage = 75 DPS × W per vanish cycle:
  W = 1.0 → +12.5 DPS average (+17%), 1.5 → +18.8 (+25%), 2.0 → +25 (+33%) (computed at cd 6 s, no boons). Crit boons and augments multiply this
  (Superconductor, crit-triggered chain lightning `sparkGap`): at 5 crits a second a crit-on-hit effect fires ~5-10× more often than today.
  Open details: does the window start at the ambush swing, or when the shadow ends; does each window hit count as `attack` (Attack boons) or `special`;
  does the window also make backstabs crit (×2 × ×1.5 = ×3) or is it the larger of the two (today's ambush rule).
- **T. Two weapons** (Maciej): today one short blade is drawn though the text says "two daggers". Readings:
  T1 visual only: both daggers drawn, slashes alternate hands (a look change: per the prototype rule it is shown to Maciej first, not built tonight);
  T2 two moves: the main hand slashes (wide, short), the off hand thrusts (narrow, longer reach), alternating; gives reach without making the whole weapon long;
  T3 a twin strike: every Nth swing hits with both blades (e.g. 2 × 15).
- **K. King riposte:** keep as is (Shade must read the guard), or make the crit window's first swing (the ambush) the guard breaker it already is.
- **Talents that the rework touches:** Shadow Run's "ambush ×1.5 instead of a crit" becomes "window hits ×1.5 instead of crits" or a shorter window;
  Quick Smoke (vanish 0.7 s, cd 4 s) gives ~1.5× more windows per minute; the window length must be checked against it.

## Binder today (CONFIG.variants.summoner, 10b)

- Bolts as the Staff: 7 damage, a burst of 3 every 0.5 s = **42 paper DPS**; each bolt hit +1 Charge (max 12; 0 → 12 in about 2 s of hits).
- RMB (cd 9 s) spends all Charge on a demon: blow 14 + 0.5 / Charge (**20 at full**), wind 0.22 + rest 0.45 s = **30 paper DPS** while in reach,
  lives 5 + 0.4 / Charge (**9.8 s at full**), so it is up almost all the time (computed), ×0.5 to bosses, knockback 140 per blow (it pushes its target away
  and has to walk after it), seeks the foe nearest to it within 380 px of you. Foes ignore it; it takes no damage; it blocks nothing.
- Its blows go through `allyHit`: no boons, no crits, no on-hit effects; its kills drop Embers but trigger no heal / on-kill boon.
- **Realized:** Michał 67 summons (average Charge 11.1) → 6455 damage = **96 per summon vs ~294 on paper (33%)**, about 10 DPS over its life (computed).
- Special boons for Binder: **Cinder Burst** (special dmg +30% × rarity, Burn 5/s on special hits), **Hoarfrost** (special hits slow 40%),
  **Reaping** (special dmg +15% × rarity, heal 3 × rarity per special kill): **dead** today. Overcharge (cd −25%) and Updraft (on cast) work.
- Talents: T1 Marking Bolts (the demon goes for your bolts' mark, bolts 7 → 6) / Spike Bolts; **T2 Greater Demon / Bound Strikes** (Bound Strikes = the first
  blow per summon is a Special hit, demon life ×0.6: exactly the fix that becomes a no-op if every blow is a Special hit); T3 Blood Bond / Soul Swap.
- Binder is already the **safest** variant in Michał's log (0-7 damage per room). Giving the demon aggro adds safety on top.

### Binder levers (guessed)

- **S. Special hits:** the demon's blows count as Special hits (`hitEnemy`, kind `special`): specDmg, Cinder Burn, Hoarfrost slow, crits, augments
  (Execution, Glacial Edge, Surge chain lightning), on-kill (Reaping heal, Grim Harvest cooldown). Rate: ~1.5 blows a second vs a Staff rune every 4.5 s, so
  per-hit effects fire ~7× more often (computed). Options: all blows; all blows but on-kill / heal effects capped (e.g. Reaping heals at most N per summon);
  or effects only on every Nth blow.
- **A. Aggro:** non-boss foes act on the demon (the Shade's decoy machinery: while a foe thinks, the player is a Proxy at the demon's position) when the demon is
  closer to them than you, or within R px of it. The demon gets "HP" as lost life: each hit it takes drains life (e.g. 1 s per 8 damage, the Blood Bond rate).
  Shots aimed at it fly at it and hurt you only if you stand in their path. Bosses: never, or only wind-ups started while it is the nearest.
- **M. Mobility fix:** knockback 140 → ~40 so it stays on its target (realized 33% of paper is mostly walking, guessed).
- **P. Power shift (Maciej's rule):** bolts 7 → 6 (−14% bolt DPS) or 7 → 5.5, Charge per hit, demon life / cd, ×0.5 vs bosses → ?.
  Target: total damage per room close to today's Binder, with the demon's share well above 9% (a target share is the council's call: 30%? 40%?).
- **Talent fallout:** Bound Strikes needs a new meaning if every blow is a Special hit (e.g. "the first blow is a heavy crit" or "Special effects ×2 on the
  first blow"); Blood Bond's drain rate must match the new aggro drain.

## Constraints no persona may break

No easy modes or hand-holding; readable, fair attacks; side view only; original IP; one HTML file; Pact 0 = the plain game to the bit (variant code only,
`G.variant` null returns early, `PACT0_BASE` stays 0.97.72). One build per variant tonight; the night ends on ALL PASSED. Nothing that the docs mark
FOR MACIEJ TO DECIDE gets built without a council majority, and then it is flagged.

## Questions for the council

1. Shade: which levers (R, W, T, K), with which numbers; window start, kind and stacking with backstab; Shadow Run / Quick Smoke after the change.
2. Shade "two weapons": T1 / T2 / T3, or none tonight (and why).
3. Binder: S (which effects, any caps), A (who aggroes, how the demon takes damage, bosses), M, and the P numbers that keep total power close to today.
4. Binder talents: what Bound Strikes becomes; Blood Bond's rate.
5. What the playtest (and the bot after) must show for each (a gate), and how to undo.
