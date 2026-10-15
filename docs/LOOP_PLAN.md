# Gameplay loop: plan (Maciej's decisions, 2026-10-10)

A thread separate from boss balance. The problem (Maciej): every player, even a less experienced one, beats the game with all 3 weapons; there is no reason to keep playing.
Diagnosis from the logs (`PLAYTESTS.md`): hub upgrades don't decide anything (wins with 0 upgrades); the causes are (1) the boon snowball: 17–22 per run,
rarity rising with depth, everything stacks, so "build" = "take everything"; (2) no goal after a win: the hub is bought out after about 2.5 wins,
Embers are worthless after that, the shrine is dead.

## Decisions

1. **Boon slots** (a deep rework instead of just cutting numbers): Maciej, yes.
2. **The Pact instead of New Game+**: modular difficulty modifiers with ranks, a separate record per weapon. Maciej, yes.
3. **Classes: postponed.** Maciej's idea: a class independent of the weapon, not every class with every weapon; its own moveset, skills, base stats
   (attack, HP, speed). Postponed because it multiplies balance and art work with 3 unbalanced weapons; instead, later, **weapon variants** (aspects).
4. **Numbering:** the Thornmother balance chat takes the next number; this thread takes the next free one at build time.
5. **We remove the top view completely** (game and Codex) along with these changes: the toggle, the top-view art, the placeholder shapes, the `profileOn()` branches.
   Reason (Maciej): the mechanics changes will touch the stats of all enemies anyway; cheaper future animations and enemy variants.

## Build order (Maciej: A and B accepted and done: 0.97.07, 0.97.08)

| # | Build | Scope | Touches the save? |
|---|---|---|---|
| A | Side view only (**done, 0.97.07**) | removal of the top view from the game, the Codex, the tests and the bot; zero gameplay changes | no |
| B | Slots (**done, 0.97.08**, variant a) | enforced Attack / Special / Dash slots, 4 new boons + augments, swap rule, card UI and HUD, bot, Codex | no |
| C | Passives and offers (**done, 0.97.16**) | passives about −25%, a swap carries augments, cooldown for rejected cards + fill for a thin pool | no |
| C2 | Rarity and swaps (**done, 0.97.22**) | upgrades only Common → Rare (Epic only from the roll), REPLACES card with a 50% chance | no |
| D | The Pact (**done, 0.97.23**) | 8 modifiers with ranks, record per weapon, Ember multiplier | no: its own key `hollowdeep.pact.v1` |
| D.2 | Wrathful Lords III | an extra attack for each of the 4 bosses | – |
| E | Hub and economy | upgrades that change the run instead of +5%, unlocks for Pact levels | yes, new `saveVersion` (reset) |
| F | Weapon variants | 1 per weapon to start | – |

A separate from B (Maciej, agreed): if something breaks, we know whether it is the art or the mechanics. A does not need a long playtest (screenshots + one run).

## Slots: current state in the code

Boons already have a `slot` field, but nothing enforces it (only a label on the card, sorting, a filter in the Codex):
- **Attack (5):** Searing Edge (Ember), Frostbite (Rime), Static Strike (Volt), Gale Force (Zephyr), Heavy Hand (Wraith): complete.
- **Dash (5):** Blazing Wake, Glacial Step, Dash Strike, Second Wind, Featherlight: Zephyr has 2, Wraith 0.
- **Special (2):** Cinder Burst, Overcharge: Rime, Zephyr, Wraith missing.
- **Passive (8):** Kindled Spirit, Brittle, Ice Ward, Live Wire, Fleet Foot, Vitality, Bloodletting, Last Stand.

## Slots: design (for approval)

Summary for Maciej (2026-10-10): Attack 5, Dash 5, Special 2, Passive 8 (+7 combo, 41 augments). Note: passives are the largest group
and 3 of them are damage multipliers (Kindled Spirit, Brittle, Live Wire), so slots alone won't stop the snowball. Variants:
(a) 1 per slot, passives unlimited (recommendation; a limit only if the logs after build C still show the snowball);
(b) the same + a passive limit (e.g. 4).

- **Attack, Special, Dash: one boon each.** Passive unlimited.
- Each family gets one boon for each slot (5 × 3). 4 are missing; Second Wind (+1 dash charge, a pure stat) moves to Passive:
  - **Rime / Special – Hoarfrost:** special hits slow strongly and for long (e.g. 50% for 3 s × rarity).
  - **Zephyr / Special – Updraft:** using the special returns a dash charge and gives a short burst of speed.
  - **Wraith / Special – Reaping:** special +damage; special kills heal.
  - **Wraith / Dash – Soul Drain:** dashing through an enemy drains it (small damage + 1 HP per enemy, a cap per dash). Dash Strike = damage, Soul Drain = survival.
  - Every new boon must work with the sword's lunge, the bow's fan and the staff's rune. 2 augments per new boon (8 new), so picking a new boon doesn't lower the augment chance.
- **Swap:** a boon card for an occupied slot shows "Replaces: X". The new one gets the higher of the two rarities (a swap doesn't punish),
  the old one's augments are lost. A combo boon, once taken, stays even when a component is gone.
- **Effect:** fire from all sources at once requires giving all three slots to Ember; that's a decision, not the default pick. Heavy Hand / Gale Force compete with the element on attack.
- To do in B: card (slot, "Replaces"), HUD (boons grouped by slot), bot (prefers empty slots), Codex, tests.

## Build C after the slots playtest (Maciej, 2026-10-11)

Data: `PLAYTESTS.md`, conclusions from 0.97.10–0.97.13 (3 wins, each weapon once) and 0.97.08 (death with the sword).

**Maciej's decisions:**
- **No passive limit.** Instead, lower multipliers and passive values (Vitality, Ice Ward, Last Stand, Fleet Foot, Live Wire, Brittle, Kindled Spirit, Bloodletting, Second Wind). Reason: a limit would require choosing what to throw out, i.e. another swap card.
- **No cut to the number of boon rooms and no door split** into "new boon" / "upgrade": not needed now, offers already have a swap limit.
- Build C in a separate chat (this thread is already long).

**Problems from the logs to resolve in build C** (weakening passives alone doesn't remove them):
1. **Dead swap cards:** 69 shown, 3 taken (4%). The first boon in a slot stays until the end of the run. Probably because a passive (even a weaker one) always adds power, while a swap is an exchange with no gain that loses augments. Candidates: a swap carries the augments to the new boon or gives a free upgrade; show a swap less often when the slot has augments.
2. **Pool exhaustion:** after the slots are filled and most passives collected, offers repeat the same rejected cards (sword 0.97.13: Vitality 10 of 22 offers, 0 taken). The swap limit (0.97.13) turns surplus swaps into passives, so it reinforces this. Candidates: a boon rejected 2 times loses weight for a few rooms; with a thin pool, a higher chance of an upgrade / augment.
3. **Max HP:** staff 289, bow 238 at the King (start 100); weakening Vitality will cover it.

**Thornmother, pollen wave (Maciej, 2026-10-11):** with the bow the dash is hard to time and at first it looked unavoidable, but it stays unchanged.

## The Pact: sketch (build D)

Modifiers with ranks 1–3, each changes behaviour, not just HP: fewer boon doors / lower rarity; less healing; elites with an affix;
enemy density; shorter enemy recovery after an attack (never a shorter windup: readability); no rerolls; enemy damage +X%; finally the bosses
(faster phases / an extra attack; the most expensive). Level 0 = the base game, accessible to new players but not trivial. Record per weapon (later per variant).

## Economy: sketch (build E)

One currency (Embers). They buy breadth, not power: upgrades that change the run (start with a chosen boon, a revive, augment chance),
weapon variants (some unlocked by a win at a given Pact level), pool extensions. The Ember multiplier grows with the Pact: the shrine makes sense again.
Cut the percentage +5% or keep it as a small starter set.

## Later

- A fourth weapon: only with a new "verb"; candidate: a parry weapon (buckler + short blade), fits the Court's guard.
- Classes (Maciej's idea, decision 3).

## Build B: result (0.97.08)

- Maciej (2026-10-10): variant (a), i.e. 1 boon per slot and unlimited passives; "let's go with the proposal and see". Burn is in almost every run, but builds become different over time; too few logs for decisions on specific boons.
- Done as designed (4 boons, 8 augments, swap, combo stays). Numbers in `CONFIG.boons` (hoarfrost, updraft, reaping, soulDrain, aug).
- Bot, same seeds (21–24), god mode, before → after: sword 798 → 1075 s, bow 985 → 1234 s, staff 767 → 958 s; boons per run 18–21 → 12–16; bosses 3–4 about 1.5–2× longer. The bot takes the first card without a swap, so its builds are random; a human will put together a stronger one.
- Conclusion for C: the slots alone took away a lot of power. Build C (fewer boons) only after the 0.97.08 playtest, otherwise two changes at once and we don't know which did what.

## Build C: result (0.97.16)

- Maciej (2026-10-11, separate chat): of the three passive-cut proposals he chose the **lighter** one (about −25%, not −40%); **a swap carries augments** (the new boon gets as many of its own random augments as the old one had; the card lists them); **cooldown + fill** (rejected 2 times = a 4-offer break; missing cards are upgrades / augments). Number: we stay on 0.97.x.
- Passive numbers (Common): Kindled 19%, Brittle 15%, Live Wire 7.5%, Ice Ward 7.5%, Fleet Foot 9%, Second Wind recharge 7.5% per step, Vitality 30 HP, Last Stand 30%, Bloodletting 1 / 2 / 3 HP.
- My note, which Maciej didn't have to decide: 4% of swaps taken is not a bug in itself (a swap should be rare); the bug was the dead card in the offer.
- Offer simulation (150 runs × 24 offers, player as in the logs, second half of the run): dead cards 2.13 → 1.08 per offer, offers with ≥ 2 dead 80% → 31%, repeats 0.49 → 0.18. Cost: about 4 more augments per run (2.5 → 6.4), 1.7 fewer boons. Risk: end of run = "take an augment" (KNOWN_ISSUES #55).
- Next: playtest 0.97.16, then D (the Pact).

## Build C: playtest (0.97.20, 2026-10-11)

- Maciej with each weapon (3 wins, fresh save) + a friend (had played before: death at the Warden, then a win, about 32 min of play + 17 min AFK). Details: `PLAYTESTS.md`.
- Dead passives: better (the cooldown works, fills taken in 45%). Swaps: no change (3 of 46), carrying augments didn't help.
- **The passive cut eaten by rarity:** fills gave mostly upgrades (7 per run), 9 of 11 boons end at Epic. Runs shorter and lighter than 0.97.10–0.97.13 (n = 1 per weapon).
- The friend (less experienced, first roguelike) beats the game on the second attempt on a fresh save. That fits Pact level 0 (accessible, not trivial); the "nothing is at stake" problem is Maciej's and D solves it.
- For Maciej to decide before D: how to limit rarity (fills without upgrades / lower rarity multipliers / slower growth with depth) and what to do with REPLACES cards (show less often or leave as is).

## Before D: rarity and swap cards (Maciej's decision 2026-10-14, build 0.97.22)

- Recount of the 0.97.20 logs: the passive cut mostly held (−21% against a −25% target); the real problem is 9 of 11 boons at Epic (rarity means nothing) and the REPLACES card dead in every other offer.
- Offer simulation (`tools/offersim.js`: the real offer code from the game + a pick model fitted to Maciej's offers from 0.97.20), average per run, at the end of the run Common / Rare / Epic:
  - now: 7.0 upgrades, 3.8 augments, 1.1 / 3.3 / 6.7, rarity sum 21.2;
  - A (fills only with augments): 4.2 / 6.2, 1.9 / 4.6 / 4.8, −7%;
  - B (multipliers 1.0 / 1.4 / 1.8): card counts unchanged, −16% power from rarity, still almost everything Epic;
  - C (rarity growth with depth halved): Epic 6.7 → 5.7, −6%;
  - E (upgrade only to Rare): 3.6 / 6.3, 0.1 / 8.9 / 2.4, −7%;
  - REPLACES card with a 50% chance without A / E: more fills, so more upgrades and Epic (6.7 → 6.9).
- **Decision: E + REPLACES 50%** (my recommendation). B and C stay for 0.98 and as Pact ranks. Result of 0.97.22 in the simulation: Epic 6.1 → 2.3, Rare 3.6 → 8.7, upgrades 6.1 → 3.5, augments 3.3 → 6.0, swaps 0.95 → 0.53 per run.
- Risk: more augments = more untested combinations (KNOWN_ISSUES #19, #63). A swap gains one reason (Epic in a slot only through a swap or the first drop), but it is still a sideways move (#64).
- Next: playtest 0.97.22, then D (the Pact).

## The Pact: design and decisions (build D, 0.97.23, Maciej 2026-10-14)

Data before the design (logs 0.97.10–0.97.20, `tools/offersim.js`):
- The HP margin depends on the weapon: the sword finishes bosses with a few HP (0.97.20: King 8, Warden 18; 0.97.13: Warden 9, King 16), the bow and staff in 0.97.20 don't drop below 73. In rooms the lowest HP is 50–100. A naive log replay (the same hits × m, healing × h, no player adaptation): sword 0.97.20 dies at +10% damage and at healing ×0.5; the bow survives +35% (22 HP), the staff +35% (45 HP). Every damage / healing modifier hits mainly the sword, so a record per weapon is necessary.
- Rarity after 0.97.22 is a weak lever: no growth with depth = Epic 2.3 → 1.0, but the rarity sum only −11% (more Common = more upgrades to Rare). Fewer offers works more strongly (augments, combo). That's why Scarce Gifts combines both.

Maciej's decisions: all 8 modifiers; Wrathful Lords III in D.2; unlocked by the first win, all ranks at once; records and ranks in a separate key, they survive the reset in E (recommendation: with the build version next to the record); cost 1 pt / rank, Anointed and Lords 2; Embers +10% per point; Deadline −2 HP/s; one build.

| Modifier | Cost | I | II | III | Source of numbers |
|---|---|---|---|---|---|
| Hard Hits | 1 | +10% damage | +20% | +35% | direction from the log replay, numbers guessed |
| Relentless | 1 | enemy rest ×0.8 | ×0.65 | ×0.5 | guessed (windups unchanged) |
| Horde | 1 | waves +20% | +35% | +50%, next wave at 4 enemies | guessed |
| Anointed | 2 | elites 1 affix | + 1 enemy of the last wave | elites 2, 2 enemies, Champion 1 | guessed |
| Drought | 1 | healing ×0.75 | ×0.5 | ×0.25 | direction from the log replay |
| Scarce Gifts | 1 | no rerolls, flat rarity | + boon doors 0.25 | + no boon in the Threshold | offersim: rarity sum −11 / −18 / −25%, augments 6.0 → 5.0 / 3.4 / 2.4 |
| Deadline | 1 | 4:00 per biome | 3:20 | 2:45 | your biomes in 0.97.20: 127–222 s |
| Wrathful Lords | 2 | phases at 75% / 45% | + boss rest ×0.75 | (D.2) | guessed |

Result (0.97.23): Pact 0 reproduces 0.97.22 to the bit (5 seeds, up to 1100 s of play, including death and a win). Mortal bot, 3 weapons × 4 seeds: Pact 0 wins 6/12 or 3/12 (noise of the same table), Hard Hits III 0/12, Horde III about 2× damage per room, Lords II damage from bosses +46%, Pact 10 3/12, Pact 18 and 28 0/12. The bot barely feels Relentless and Scarce Gifts (perfect dodges, takes the first card).


## What should keep players in the loop (conversation 2026-10-14, after build D)

- Maciej: the Pact alone is a difficulty knob + a record; the question is how the loop should engage. My answer: D is half the loop; missing are a reward for Pact levels (E), run variety (F) and a "next step" visible in the hub.
- Maciej hasn't played roguelikes for long; the longest was Brotato. What kept him: **comparing himself with friends** and **non-obvious builds**.
- Conclusion for decisions after the D data (not decided): (1) comparing = records per weapon / variant × Pact level that are easy to show to friends (a result card with the build to paste, possibly a shared weekly seed with a fixed Pact); (2) non-obvious builds = weapon variants that change the rules (like the characters in Brotato) and conditional boons / augments instead of "+%"; today the logs show converging builds (fire, "take everything"). Possible change of order: F (variants) before E, or E in a lighter version (rewards for the weapon × Pact grid).
- First the data from the D playtest: whether the modifiers change the way of playing or only add numbers.

## After the 0.97.23 playtest (Pact 0, 2026-10-14): swaps and Epic

- The REPLACES card at 50% (0.97.22) took the swap away when the slot had the wrong boon; Maciej waited with his pick for a slot (sword: Dash empty until the 11th room, staff: Special until the 16th). The conclusion "swaps are dead" applied to slots in which he had a boon that fit his build.
- Maciej's decisions (0.97.24): a swap in every offer again + slot rest (2 rejected swaps for a slot = 4 offers without swaps for it); Rare → Epic 15% per offer when the Common → Rare upgrade doesn't come up (never from a fill). Rejected: a swap depending on augments in the slot (in the simulation almost the same as going back to 100%, because slots rarely have augments). Later: reforging in the Threshold (an offer for slots only).
- Simulation 0.97.23 → 0.97.24: Epic at the end 2.2 → 3.7, Rare 8.7 → 7.0, augments 6.2 → 4.8, swaps 0.54 → 0.88.

## Direction: a game fit for release (Maciej, 2026-10-14)

- The game is still for Maciej and friends, but we judge ideas as if it were going to reach a wider audience. Decisions justified earlier only by "4 of us play it" (e.g. a save reset without migration, no accessibility options, keyboard + mouse controls only) need a fresh assessment before any release, but don't block work now.
- The strongest data so far: a friend (first roguelike) beats the game on the second attempt; Maciej wins with every weapon without upgrades. For the genre that's a very short road to the first win, so meta-progression (E) and run variety (F, room types) have little "runway".


## Night 2026-10-15 (autonomous, council of 5 personas): E, F, D.2

Branch `night/2026-10-15` (merged into `main` 2026-10-15), report `docs/night/REPORT.md`, decisions `docs/decisions/001–005`.
- **E (0.97.29–0.97.30):** hub with 12 entries (Might / Vigor 3, Swiftness / Quick Dash 2, no Keen Eye; new Augury, Exile, Shard Purse, Wider Stock; gates for a win at Pact 2 / 4 / 8), about 7 080 Embers in total; saveVersion 5. Shards (run only) and the Forge in the Threshold (Boon / Temper / Augment / Mend / Whetstone / Reroll, 3 per visit). **E3 (the Pact 0 curve) on hold:** the log replay showed that every global change kills the sword and doesn't move the bow / staff (TO DECIDE: weapon balance in 0.98).
- **F (0.97.31):** variants Riposte (sword: parry, counter = Special crit), Volley (bow: stuck arrows, recall), Glyphs (staff: 3 traps); unlocked by a win with the weapon at Pact ≥ 2; variant record (`bestV`) and the ✦ mark.
- **D.2 (0.97.32):** Wrathful Lords III = echo: Warden ← the Kiln's rain, Kiln ← the Warden's march (phase 2), Thornmother ← the Warden's orbs, King ← roots (phase 2); the echo replaces an attack of the host, every 14 s.
- Not done: phase D (result card, weekly seed, goal grid, slot reforge) – done in round 2 of the night (decision 004, 0.97.33–0.97.36); slot reforge rejected.
- **Round 2 (morning 2026-10-15, decision 004): phase D done.** 0.97.33 result card (Copy result), 0.97.34 goal grid (Pact screen → Goals, thresholds 0/4/8/12/16/20/25/30), 0.97.36 **Weekly Descent** (a shared run of the week: ISO week in UTC, weapon and Pact from a hand-picked list, no upgrades / variants / Embers, its own RNG streams for rooms and offers, record of the first and the best attempt). Slot reforge rejected (council 4 of 5). 0.97.35 / 0.97.37: Lab with variants, Volley bench, King echo fixes, a tip about the Forge, "Next goal" under Descend, `logsum.py` line `night:`.
