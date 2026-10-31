# Council 020, round 1 summary (Shade + Binder)

Seven answers (Ola casual, Kuba roguelite fan, Marta soulslike, Tomasz systems, Agnieszka producer, Rafał combat, Iga progression). Full texts in the night's
scratchpad; the decision file quotes them. Counts are out of 7.

## Shade: agreed (no round 2 needed)

- **Reach 64 → 76 px** (6; Agnieszka 72). **Arc 110 → 120°** (6; Marta keeps 110).
- **Crit window from the ambush swing** (6; Rafał: only when the ambush lands). Window slashes are `attack` crits; **only the ambush swing stays `special`**
  and breaks guards (7). **Crit and backstab: the larger applies, never ×3** (6; Kuba: ×2.5 additive).
- **K: keep the King's riposte** (7): the guard reads, the ambush breaks it, then the window pays.
- **T: no two-weapon mechanic tonight** (7). T1 (both daggers drawn) is a look change: a prototype for Maciej. T2 (an off-hand thrust) is the favourite shape
  for later (Rafał, Kuba), a second reach fix on top of R (Tomasz, Iga).
- Red flags: crit-on-hit procs (Spark Gap chains, Live Wire, Bloodletting leech) fire ~2.9× more often at base crit chance (Tomasz, computed; 1.3× with
  Superconductor); a HUD timer and glowing daggers so the window reads (Ola, Rafał).

## Shade: contested (round 2)

1. **Window length:** 1.5 s (Ola, Marta, Kuba, Agnieszka, Iga = cd / 4) vs 1.2 s (Rafał, Tomasz). +18.8 vs +15 paper DPS (computed).
2. **The window ends when you take damage** (Rafał, Marta) or runs out regardless (others silent).
3. **Talents:** Quick Smoke window 1.0 s (5; Iga's rule "window = cd / 4" gives every Smoke the same +18.8 DPS) vs 0.8 / 0.72; Thick Smoke 2.0 s (Iga).
   **Shadow Run:** window hits ×1.5 instead of crits, longer window (2.0 s Kuba / Agnieszka, 2.5 Marta, 1.6 Rafał, 1.8 stacking with backstab Tomasz), or
   "window slashes are backstabs from any angle" (Iga).
4. **Proc limits:** none, or one chain per swing / leech at most every 0.5 s (Tomasz, Kuba).

## Binder: agreed

- **S: every demon blow is a Special hit** (7). **Heals and cooldown refunds per summon capped** (7; cap 1 / 2 / 3 / 9 HP: median **2**).
- **A: non-boss foes act on the demon; bosses never** (7). Radius 150-180 px (median **160**), **closer to the demon than to you** (6; Kuba: only foes it hit in
  the last 2 s, no ranged foes). **Each 8 damage it takes costs 1 s of its life** (7, Blood Bond's rate kept).
- **M: knockback 140 → 40** (6; Rafał 30).
- **Bosses ×0.5 kept** (all who said). Binder is already the safest run: gate on damage taken (bot m20 not more than 20% below before; Ola, Marta, Iga, Tomasz).
- **King's guard (Marta, critical):** `blocks()` parries any `special` hit from the front and sends the riposte at the player within 280 px. A guarded demon blow
  must be blocked without a riposte and never break the guard.

## Binder: contested (round 2)

5. **Bolts 7 → 6** (5) or → 5.5 (Ola, Rafał). Demon blow 20 kept (Agnieszka) or 14 + 0.25 / Charge (Tomasz); life 4 + 0.3 / Charge (Kuba).
6. **Crits and procs on demon blows:** full Special hits (most) vs no crits, procs only every 3rd blow (Tomasz: allies never draw `G.rng`).
7. **Aggro condition:** radius + closer to the demon (6) vs only foes it hit in the last 2 s (Kuba).
8. **Bound Strikes** (it becomes a no-op): first blow a forced crit + heavy (staggers non-boss foes), life ×0.6 (Ola crit only, Rafał 0.5 s stagger ×0.75,
   Marta, Agnieszka = 4); a leash 160 px with blows ×1.4 (Iga); crits on foes your bolts hit (Kuba); every 3rd blow heavy (Tomasz).

## Bot before (0.97.74, night 2026-10-31; appended after round 1)

`node tools/botbatch.js --personas expert,m20(miss 0.2) --weapons blade,blade:rogue,blade:maul,staff,staff:summoner --pacts horde2 / hardHits1+horde3 --seeds 201-210`;
hub: Arsenal + Sorcery only (the standard bot set, not Michal's full hub). 10 runs per row; mean ± 1.96 SE over runs (computed). The bot dodges almost perfectly at
miss 0; m20 misses 20% of telegraphs. Staff and Binder die mostly at the Thornmother (a known bot weakness there), so their win rates say little.

```
persona | variant | pact | n | wins | dmg/room b1-2 | dmg/room all | clear s | boss s | dealt shares (special/ally/attack)
expert | blade | hardHits1+horde3 | 10 | 8 | 7.9±2.7 | 10.1±2.2 | 25.1±0.7 | 100.7±13.1 | 10% / 0% / 82%
expert | blade | horde2 | 10 | 9 | 4.3±1.1 | 6.4±1.2 | 24.4±0.8 | 94.2±10.5 | 11% / 0% / 79%
expert | blade·maul | hardHits1+horde3 | 10 | 5 | 15.2±2.3 | 14.2±2.4 | 25.8±2.0 | 100.8±14.4 | 15% / 0% / 77%
expert | blade·maul | horde2 | 10 | 7 | 8.2±1.1 | 7.1±1.2 | 30.1±1.4 | 129.1±17.7 | 15% / 0% / 76%
expert | blade·rogue | hardHits1+horde3 | 10 | 2 | 13.2±3.0 | 15.1±2.8 | 28.3±3.1 | 114.8±22.3 | 3% / 0% / 81%
expert | blade·rogue | horde2 | 10 | 3 | 9.4±2.1 | 9.7±2.8 | 31.1±2.4 | 114.8±19.3 | 3% / 0% / 90%
expert | staff | hardHits1+horde3 | 10 | 4 | 3.9±1.7 | 4.5±1.6 | 26.0±1.6 | 79.3±8.1 | 36% / 0% / 55%
expert | staff | horde2 | 10 | 4 | 1.8±0.9 | 3.7±1.3 | 27.6±1.1 | 96.3±11.6 | 35% / 0% / 57%
expert | staff·summoner | hardHits1+horde3 | 10 | 2 | 4.1±1.7 | 4.5±1.6 | 25.8±1.5 | 90.0±8.6 | 0% / 22% / 67%
expert | staff·summoner | horde2 | 10 | 2 | 3.0±1.1 | 3.9±1.2 | 27.4±1.5 | 102.8±13.3 | 0% / 24% / 67%
m20 | blade | hardHits1+horde3 | 10 | 0 | 16.6±3.5 | 19.2±4.9 | 20.6±1.3 | 49.6±11.6 | 11% / 0% / 76%
m20 | blade | horde2 | 10 | 0 | 12.9±1.8 | 16.4±4.5 | 20.0±1.7 | 56.3±14.3 | 9% / 0% / 88%
m20 | blade·maul | hardHits1+horde3 | 10 | 0 | 22.2±1.6 | 22.2±1.6 | 22.7±1.2 | 28.2±21.7 | 15% / 0% / 82%
m20 | blade·maul | horde2 | 10 | 0 | 17.3±2.2 | 17.3±2.2 | 23.3±1.3 | 30.9±14.5 | 16% / 0% / 82%
m20 | blade·rogue | hardHits1+horde3 | 10 | 0 | 26.4±3.8 | 26.5±3.8 | 20.2±2.2 | 45.1±24.0 | 4% / 0% / 92%
m20 | blade·rogue | horde2 | 10 | 0 | 24.2±1.3 | 24.9±2.2 | 19.9±2.0 | 43.5±26.8 | 5% / 0% / 87%
m20 | staff | hardHits1+horde3 | 10 | 1 | 9.7±3.1 | 9.8±3.1 | 24.7±2.3 | 73.6±10.0 | 38% / 0% / 54%
m20 | staff | horde2 | 10 | 2 | 5.5±2.0 | 5.9±2.1 | 26.0±2.2 | 79.1±8.7 | 36% / 0% / 60%
m20 | staff·summoner | hardHits1+horde3 | 10 | 0 | 8.7±2.7 | 8.4±2.6 | 24.6±1.5 | 67.4±11.3 | 0% / 25% / 70%
m20 | staff·summoner | horde2 | 10 | 1 | 6.9±1.6 | 6.3±1.5 | 24.8±1.6 | 77.8±8.5 | 0% / 23% / 70%
```

Read (computed from the table): Shade wins 2-3 of 10 (Blade 8-9), takes 1.5x the Blade's damage per room (expert, all rooms) and 1.5-1.9x (m20),
clears rooms 3-7 s slower, Special share 3-5%. Maul wins 5-7 of 10, takes 1.9x the Blade's damage in biomes 1-2 (expert). Binder's demon deals 22-25% for
the bot (Michal 9%: the bot summons on cooldown with full Charge and stays near it); Binder takes the Staff's damage per room, wins less (2 vs 4 of 10).
