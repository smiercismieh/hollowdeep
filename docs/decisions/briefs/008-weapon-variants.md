# Brief 008: weapon variants, fixing Riposte, Volley, second variants (night 2026-10-16)

Context: brief 007 (weapon balance) and decision 002 (variants, Polish). Rules from decision 002 still hold: a variant **changes rules, not numbers**;
unlocked by a win with that weapon at Pact ≥ 2; first win with a variant gives a mark (✦) and a variant record, no power; each variant needs a Codex
entry, a regression check and a Lab scene if it changes the load. The base weapon (variant null) must stay bit-identical (Pact 0 replay).

## Variants today (CONFIG.variants, guessed numbers)

- **Blade · Riposte:** RMB replaces the lunge + spin special. A guard of **0.22 s** parries blows whose source is within ~124 px (110 + body) and
  any projectile; ground marks (rings, zones, pools, root lines, fissures, lava) and since 0.97.39 body blasts (Warden stomp / leap, Kiln exhaust /
  vent / overheat, Thornmother thorn ring, King spin, Brute slam) are never parried. Facing is not checked (the gold arc is only drawn).
  Success: 0 damage, 0.25 s i-frames, Special-slot boons and augments fire, cd 0.3 s, and the **next swing within 1.5 s is a forced crit of kind
  Special** (hit 1 = 20 × 2 = 40). Miss: **0.4 s with no attack and no dash**, special cd 1.2 s.
- **Bow · Volley:** no charge; 14 every 0.3 s (47 DPS vs 45 base); arrows stick in the floor (max 6, 6 s); RMB (cd 4 s) recalls them through foes,
  12 each, once per foe per arrow, kind Special, 0.15 s line telegraph.
- **Staff · Glyphs:** RMB places a glyph (spends Charge like the rune), arms in 0.6 s, erupts when a foe enters ¾ of its radius; max 3 (a 4th replaces
  the oldest), fade after 10 s, cd 2.5 s.

## Data

- Riposte (Maciej, 0.97.46, Pact 2, one run): **9 parries, 20 misses (31%)**, 9 ripostes; died on the Warden at 54% boss HP (stomp × 3, which is not
  parryable); 300 damage taken in biome 1 (Blade base in the same evening: 84–130). Maciej: "one crit for a perfect parry is not worth the risk;
  0.22 s window and you must stand right in front of the foe".
- Warden attacks a parry can meet: sweep (wind-up 0.75 s, 30 dmg), charge (0.95 s, 28), ring of shots (12 each). Not parryable: stomp (0.5 s, 24),
  slams, leap. Common foes: Husk lunge (wind-up 0.35 s, 10), Brute / Elite Brute melee, Bonecaller bolts.
- Volley (Maciej, one Pact 2 win): 126 recalls, 1.5 damage taken per room (lowest of any weapon), boss times close to the base Bow
  (King 1:43 vs 1:22). Maciej: "very strong on single targets, but fun, rewards positioning".
- Glyphs (Michał, Pact 8 first try): 193 glyphs, 173 eruptions, 10 faded; 17:38, faster than his Pact 2 / Pact 0 runs with the base Staff.
- Bot (decision 004, appendix 2, n = 3): Volley 2/3 vs base Bow 0/3; Glyphs 1/3 vs base Staff 2/3; the bot cannot parry.
- The Blade's real problem (brief 007): it takes 3–7× the damage of the ranged weapons. A parry variant that removes the Blade's only gap-closer
  and AoE (the lunge + spin) makes that worse unless the parry pays for itself.

## Questions

A. **Riposte:** fix or replace? If fix: window (and whether it should be "start-up + active" frames), what a success gives (damage, area, stagger,
   heal, reflect projectiles, a Special charge), what a miss costs, whether facing should matter, which attacks are parryable. If replace: with what
   rule-changing Blade variant (not numbers).
B. **Volley:** does single-target strength need a change now (data is one run), and if so which rule (not a raw nerf)?
C. **Second variant per weapon (optional, base + 2):** worth it now or after the balance pass? If yes, give one candidate per weapon with its rule,
   its cost (the Blade's would be the riskiest), and unlock condition (e.g. win the first variant at Pact ≥ 4, or a goal-grid cell).
D. What must the playtest show (Riposte success rate, deaths, use)?
E. Red flags (readability, fairness, performance, boon combinations that break).
