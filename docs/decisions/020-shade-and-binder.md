# Decision 020: Shade rework (HD-020) and Binder's demon (HD-022), night 2026-10-31

Brief: `briefs/020-shade-and-binder.md` (data: Michał's 0.97.74 runs + the bot "before" table). Round-1 summary: `briefs/020-round1-summary.md`.
Council: Ola (casual), Kuba (roguelite fan), Marta (soulslike), Tomasz (systems), Agnieszka (producer), Rafał (combat), Iga (progression); two rounds.
Built on the night branch: Shade in 0.97.76, Binder in 0.97.77 (0.97.75 = HD-053, circles). Every number is **guessed** unless marked computed.

## Why (data in short, computed)

- Shade: Special share 5% (Michał) / 3-5% (bot); the ambush adds one extra 15 per 6 s ≈ +2.5 DPS. Bot: 2-3 wins of 10 vs the Blade's 8-9, 1.5× the Blade's damage
  per room, rooms 3-7 s slower. Reach 64 px vs the Blade's 88-92 (−27-30%).
- Binder: demon 9% of damage (Michał), 22-25% (bot, which summons on cooldown with full Charge); realized ~33% of its 294 paper damage per summon (Michał);
  Cinder Burst / Hoarfrost / Reaping do nothing for it; foes ignore it; knockback 140 pushes its target away from a 34 px reach.

## Round 2 finals

| | Ola | Kuba | Marta | Tomasz | Agnieszka | Rafał | Iga |
|---|---|---|---|---|---|---|---|
| 1 window | 1.5 | 1.5 | 1.5 | 1.5 (cd/4) | 1.5 | 1.5 | 1.5 (cd/4) |
| 2 ends on damage | no | no | **yes** | no | no | **yes** | no |
| 3 Quick / Thick | 1.0 / 2.0 | 1.0 / 2.0 | 1.0 / 2.0 | 1.0 / 2.0 | 1.0 / 2.0 | 1.0 / 2.0 | 1.0 / 2.0 |
| 3 Shadow Run | ×1.5 no crit, 2.0 s | any-angle backstab, 2.0 s | ×1.5 no crit, 2.0 s | ×1.5 stacking, 2.5 s | ×1.5 no crit, 2.0 s | ×1.5 no crit, 2.0 s | any-angle backstab ×1.5, 2.0 s |
| 4 proc limits | chain 1 / swing, leech 0.5 s | same | same | same | same | same | same |
| 5 bolts; demon | 6; 20, life = | 6; life 4 + 0.3 / Ch | 6; = | 6; blow 16 + 0.25 / Ch | 6; = | 6; = | 6; = |
| 6 demon crits | yes | yes (own stream) | yes (not `G.rng`) | **no**, procs every 3rd | **no** | yes (not `G.rng`) | yes, every 3rd blow |
| 7 aggro | 160 + nearer | 160 + nearer | 160 + nearer, melee only | 160 + nearer | 160 + nearer | 160 + nearer | 160 + nearer |
| 8 Bound Strikes | 1st blow crit + stagger, ×0.6 | crits on bolt-hit foes | 1st heavy crit, ×0.6 | blows 1, 4, 7 heavy, ×0.7 | 1st crit + heavy, ×0.6 | 1st crit + 0.5 s stagger, ×0.6 | 1st crit + heavy, ×0.6 |

## Decision: Shade (0.97.76)

1. **Reach 64 → 76 px, arc 110 → 120°** (6 of 7 in round 1; 86% of the Blade's reach, computed).
2. **Crit window:** the ambush swing (the first swing out of the shadow, or within 0.5 s after it ran out) opens a window of **1.5 s** (7 of 7) in which every slash
   **crits**. Only the ambush swing itself is a `special` hit (it still breaks guards); the window's slashes are `attack` crits (7 of 7). Crit and backstab:
   **the larger applies, never ×3** (6 of 7). The window does **not** end when you take damage (5 : 2; Marta and Rafał dissent).
   Paper: +75 × 1.5 / 6 = **+18.8 DPS (+25%)** over a 6 s cycle, Special share ~5% → ~25-35% (computed; boons excluded).
3. **Window = cooldown / 4 for every Smoke talent** (7 of 7): Quick Smoke 1.0 s (cd 4), Thick Smoke 2.0 s (cd 8): each +18.8 DPS on paper (computed).
   **Shadow Run:** window 2.0 s, its slashes deal ×1.5 instead of a crit (the larger of that and a backstab; 4 of 7; Kuba and Iga wanted the same shape as
   "backstabs from any angle", Tomasz ×1.5 stacking for 2.5 s). Paper: +75 × 0.5 × 2.0 / 6 = +12.5 DPS (computed) for the faster shadow.
4. **Proc limits while playing Shade** (7 of 7): Spark Gap chain lightning at most once per swing; Bloodletting's crit leech at most once per 0.5 s.
   Without them crit-on-hit effects fire ~2.9× as often as today at base crit chance (Tomasz, computed).
5. **King's riposte stays** (7 of 7): plain slashes into a raised guard are parried; the ambush breaks it; then the window pays.
6. **Two weapons: not built tonight** (7 of 7). Both daggers drawn (T1) is a look change for a prototype (Maciej's rule for visual changes, and decision 019
   holds the variant look); an off-hand thrust with longer reach (T2) is the favoured shape for later (Rafał, Kuba), but it is a second reach fix on top of 1.
7. Tell: the daggers glow and a status chip with a draining ring shows the window (Ola, Rafał). Provisional art (a bright edge on the blade), to be redone with the variant look.

## Decision: Binder (0.97.77)

1. **Every demon blow is a Special hit** (7 of 7): Special damage boons (Cinder Burst, Reaping), Burn and slow (Cinder Burst, Hoarfrost), augments that read
   Special hits. **Heals and cooldown refunds from demon kills: at most 2 per summon** (Reaping heal, Grim Harvest; median of 1 / 2 / 3).
2. **Crits on demon blows: yes, but not from `G.rng`** (5 : 2; Agnieszka and Tomasz: no crits). Implementation choice tonight (the council named no mechanism except
   Iga's "every 3rd blow"): a per-demon crit meter adds your crit chance on every blow and crits when it reaches 1, so crit boons count and nothing is rolled.
   The CLAUDE.md rule "an ally never draws from `G.rng`" stays true.
3. **Foes go for the demon** (7 of 7): a **non-boss** foe within **160 px** of the demon that is **nearer to it than to you** acts on it (the Shade's decoy machinery:
   while it thinks, the player is a proxy at the demon's position). **Bosses never.** An attack that lands on the demon drains **1 s of its life per 8 damage**
   (Blood Bond's rate). Shots aimed at it fly at it and hurt you only if you stand in their path. Marta (melee foes only) is the dissent.
4. **King / court guards:** a guarded demon blow is blocked **without a riposte** and never breaks the guard (Marta, Agnieszka: must).
5. **Knockback 140 → 40** (6 of 7; Rafał 30) so it stays on its target.
6. **Power shift: bolts 7 → 6** (7 of 7): −14% bolt DPS (42 → 36 paper, computed); demon blow 20 and life unchanged (5 of 7). Bosses still take ×0.5.
7. **Bound Strikes** (now that every blow is a Special hit): **the first blow after each summon is a forced crit and heavy (staggers non-boss foes)**; life ×0.6
   kept (5 of 7). Blood Bond keeps 8 damage per second of life.

## Dissents and what they warn about

- Marta, Rafał: a window that survives being hit rewards trading blows; revisit if Shade's Special share passes 25% (Iga) or its damage taken drops below the Blade's.
- Tomasz, Agnieszka: no crits on an ally; the meter keeps the rule but adds power. Tomasz: blow 16 + 0.25 / Charge if the demon share overshoots.
- Marta: ranged foes switching to the demon may make shots harder to read; flagged for the playtest.

## Gates (what the bot after and Maciej's runs must show)

- Shade: Special share 15-35%; damage per room and clear time move toward the Blade's (bot: not worse than before, ideally within ~20% of the Blade);
  boss fights not slower than before.
- Binder: total damage dealt per room within ±10% of before; demon share above 30% (bot) and visibly above 9% in his logs; damage taken (bot m20) not more
  than 20% below before (it is already as safe as the Staff).
- Both: no new crash, Pact 0 replay unchanged (variant code only).

## How to undo

- Shade: `CONFIG.variants.rogue.combo` range / arcDeg back to 64 / 110; `vanish.window` 0 turns the window off (the ambush is one crit again);
  talent windows in `CONFIG.talents.n`. Proc limits: `CONFIG.variants.rogue.procs`.
- Binder: `CONFIG.variants.summoner.demon.special` false (blows back to `allyHit`), `aggro.on` false, `knockback` 140, `binderBolt` 7 → the bolt damage.
- None of this touches the plain game (variant null): `PACT0_BASE` stays 0.97.72, the Weekly has no variants (ruleset unchanged).

## FOR MACIEJ TO DECIDE

1. "Two weapons": both daggers drawn (a prototype first) and later an off-hand thrust (a second attack shape), or keep one dagger.
2. Shade's window when you are hit: keeps running (built) or ends (Marta, Rafał).
3. Binder's demon crits: the crit meter (built) or no crits at all (Tomasz, Agnieszka).
4. Ranged foes and the demon: they may shoot it (built) or only melee foes switch (Marta).

## Bot after (night 2026-10-31; same seeds 201-210, same personas and Pacts as the "before" table in the brief)

```
persona | variant | pact | n | wins | dmg/room b1-2 | dmg/room all | clear s | boss s | dealt shares (special/ally/attack)
expert | blade·rogue (0.97.76) | hardHits1+horde3 | 10 | 9 | 5.5±1.5 | 6.7±1.9 | 23.1±1.2 | 92.1±13.9 | 7% / 0% / 81%
expert | blade·rogue (0.97.76) | horde2 | 10 | 8 | 3.2±1.3 | 4.6±1.2 | 23.8±1.1 | 89.6±13.2 | 9% / 0% / 83%
m20 | blade·rogue (0.97.76) | hardHits1+horde3 | 10 | 0 | 18.5±2.8 | 19.7±4.0 | 18.5±1.7 | 31.1±19.9 | 7% / 0% / 83%
m20 | blade·rogue (0.97.76) | horde2 | 10 | 0 | 16.5±2.8 | 18.4±3.5 | 18.3±1.9 | 45.0±13.8 | 8% / 0% / 89%
expert | staff·summoner (0.97.77) | hardHits1+horde3 | 10 | 0 | 6.9±2.1 | 7.3±2.3 | 32.6±2.1 | 88.7±8.8 | 0% / 26% / 67%
expert | staff·summoner (0.97.77) | horde2 | 10 | 3 | 2.9±1.2 | 3.2±1.0 | 28.6±1.5 | 92.0±8.2 | 0% / 25% / 60%
m20 | staff·summoner (0.97.77) | hardHits1+horde3 | 10 | 0 | 13.9±3.1 | 13.7±2.8 | 28.0±3.0 | 69.8±9.5 | 0% / 24% / 63%
m20 | staff·summoner (0.97.77) | horde2 | 10 | 0 | 8.6±2.4 | 9.0±2.8 | 27.7±2.1 | 74.3±10.7 | 0% / 29% / 61%
expert | staff·summoner (0.97.77, aggro off) | hardHits1+horde3 | 10 | 0 | 6.8±2.2 | 8.4±2.0 | 28.3±1.4 | 89.5±8.7 | 0% / 30% / 59%
expert | staff·summoner (0.97.77, aggro off) | horde2 | 10 | 1 | 2.6±1.2 | 3.2±0.8 | 25.7±1.8 | 91.9±9.6 | 0% / 27% / 60%
m20 | staff·summoner (0.97.77, aggro off) | hardHits1+horde3 | 10 | 0 | 9.2±2.5 | 9.3±2.5 | 23.9±1.4 | 74.4±11.0 | 0% / 31% / 60%
m20 | staff·summoner (0.97.77, aggro off) | horde2 | 10 | 0 | 6.2±1.5 | 6.7±1.6 | 25.2±2.2 | 78.8±8.1 | 0% / 30% / 66%
```

- Shade: gates met for the bot (wins 2-3 → 8-9 of 10; damage per room now below the Blade's: possible overshoot). What-if `vanish.window` 1.2: expert 9 / 8 wins,
  7.6 / 6.5 damage per room, 25 s rooms (Blade 10.1 / 6.4, 25 s): Blade level. The "special" column counts only the ambush
  swing; the window's crits are Attack hits (logged as `windowSwing`).
- Binder: total damage dealt per room unchanged (2356 vs 2387, −1%, computed: the power-shift rule held). Demon share 22-25% → 24-29%, below the 30% gate.
  **Damage taken rose** with aggro (m20 +35-60%; Brutes, Hexers, Flarecasters doubled: blasts aimed at the demon land on you next to it). Without aggro the
  m20 damage is back near the old level and the demon share is 27-31%. The council's premise (aggro adds safety) failed for the bot; FOR MACIEJ TO DECIDE.

## Two daggers: prototype (2026-11-01)

`prototypes/archive/classcard.inject.js`, view "Sztylety Shade'a": look only, gameplay unchanged, in the interim Steel palette (decision 019). A: the far hand holds the
second dagger low in front (drawn behind the body, darker). B: as A, and the combo's second slash is the far hand's (the near hand rests). C: both daggers in a
reverse grip. Motion recorded from the real sim (slashes, vanish, the ambush and its crit window, a dash); 1x / 2x zoom, x0.25 speed.
Seen in headless screenshots: C reads worst (the reversed blade crosses the body and the guard sticks out); in B the far hand's slash is partly hidden by the
body, which is how a side view shows it. Point 1 stays FOR MACIEJ TO DECIDE.

## Maciej's answers (2026-11-01)

1. Binder's aggro: **only melee foes** switch to the demon (Marta's round-2 position). Built in 0.97.78 (`aggro.types`). Bot m20 damage per room: 11.1 / 7.4
   (all foes 13.7 / 9.0, none 9.3 / 6.7, before 8.4 / 6.3).
2. Shade's window: **1.5 s, keeps running when you are hit** (as built).
3. Demon crits: he asked what the meter is (explained: your crit chance added per blow, a crit at 1; the same average as rolling, evenly spread). Kept unless he says otherwise.
4. Demon art (HD-058): **C (Hollow Familiar) with the marks in the class colour**; A and B do not fit; a second round of C. Shade's two daggers: **B** (hands
   alternate) fits best; the reverse grip is a good idea but the arms looked twisted: a second round.
5. Maul: the wind speed stays for now (HD-059). Quake (HD-057): **B (fault line) with the aim preview**: built in 0.97.79.
