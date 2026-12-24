# Decision 035: the rooms experiment (branch `proto/rooms-goals`, 2026-12-24)

Board: HD-100 (own rooms), HD-101 (goals), HD-102 (risk doors). Version `0.97.94-x1`, **not on `main`**.
Maciej: "działaj bardziej samodzielnie, realizuj kolejne pomysły, bazując też na symulacjach". So this file separates what he picked from what the session chose.

## Picked by Maciej

Totem: veiled (only hurt from inside its circle), a stake with skulls; the veil protects only the totem. Hunt: a commander; its circle also halves the damage
its guards take. The goal's text stands under the room's name.

## Chosen by the session: FOR MACIEJ TO DECIDE before any of it goes to `main`

1. **Placement:** in every biome one of the elite rooms is a hunt and one of rooms 2, 4, 5 has a totem (8 of 24 combat rooms, no goal in the duel).
2. **Vault:** brambles on the side walls (mockup option C). **Crypt:** a sluice with a current that shoves and never hurts (option C). All four layouts of each.
3. **Risk doors:** three risks (Swarm: waves +50%, Anointed: 3 affixed foes per wave, Restless: recoveries x0.4), at most one risky door per set, never in the
   first two rooms, on an upgrade door or in front of a goal room (one twist per room). Rewards: a boon from Rare up, +40 max HP, a double heal, Embers x2.5.
4. The commander strikes 2.2 times less often than an Elite Brute, HP x1.1. Foes the totem calls past the room's budget give no Embers and no on-kill effects.

## Switches

`CONFIG.roomGoals.on`, `CONFIG.crypt.own`, `CONFIG.roots.own`, `CONFIG.risk.on`. All off = the archive to the bit (0.97.72 and 0.97.63 in the regression suite).
Placement comes from the seed alone, nothing extra is drawn from `G.rng` for it. `week.ruleset` is 11 (the Weekly's rooms change).

## What the bot runs said (full runs, 10% missed warnings, no hub stats, `bot`)

| Room | Blade | Bow | Staff | against |
|---|---|---|---|---|
| Totem, damage in % of max HP | 4.3 | 11.8 | 3.2 | 7.0 / 5.0 / 1.6 in the same chamber without it |
| Hunt | 14.4 | 21.4 | 8.9 | 13.0 / 9.8 / 4.6 |
| Swarm | 13.4 | 10.1 | 3.8 | 9.3 / 6.6 / 2.9 |
| Anointed | 11.4 | 9.1 | 4.7 | 9.8 / 7.7 / 2.6 |
| Restless | 16.8 | 8.9 | 3.2 | 10.3 / 7.8 / 2.7 |

- 60 seeds per weapon. Bosses killed per run, all on against all off: Blade +0.17 ±0.56, Bow 0.00 ±0.47, Staff +0.15 ±0.58: no shift that this sample can see.
- Always taking the risky door: -0.17 / -0.18 / -0.22 (each ±0.4-0.6); never: -0.27 / -0.27 / +0.03. Neither rule stands out.
- The new layouts, sluices and brambles alone move nothing measurable.

What the runs changed on the way: the commander did 80% of the hunt's damage because it stands there from the first wave (hence the longer pauses); groups called
right next to the totem punished the Bow 5x (now they come at 200-300 px); a double max HP reward alone was worth +1 boss per run (now x1.6); a risk in
front of a goal room cost up to 57% of the Bow's HP (now never).

## Limits

The bot dodges almost perfectly, cannot lure guards out of the circle, does not use brambles on purpose and does not weigh doors. Totem rooms are easier than plain
ones for its Blade. No human has played any of it, and nothing was measured on a real GPU.

## Added the same night: the Binder's Chain lash (HD-094, decision 029)

Built without a mockup and before the human run of today's Binder that decision 029 asked for first (Maciej put it fourth in his order and gave the branch a free
hand). `CONFIG.variants.summoner.lash.on: false` gives the bolts back. Numbers from 029: reach 130, arc 90°, a lash every 0.35 s, two foes, drag 50 px. Changed after
the bot runs: damage 15 -> **20**, Charge 2 -> **3** a hit, move x0.35 -> **x0.5** (130 px/s, still slower than a Husk's 150, so Rafał's objection to walking backwards
holds). Tier I: Marking Lash (20 -> 18), Long Lash (reach 160, 17).

Fresh seeds 601-720, 120 runs a cell, `bot`; bosses killed per run paired by seed:

| | bolts | lash 18, x0.35 | lash 18, x0.5 | **lash 20, x0.5** | lash 22, x0.5 |
|---|---|---|---|---|---|
| 10% missed warnings: bosses against bolts | 1.87 | -0.14 ±0.34 | -0.15 ±0.32 | **+0.28 ±0.33** | +0.59 ±0.35 |
| damage per combat room / clear time | 7.4 / 21.5 s | 9.1 / 17.7 s | 8.5 / 18.0 s | **8.2 / 17.5 s** | 7.7 / 17.0 s |
| 25% missed warnings: bosses against bolts | 1.29 | -0.92 ±0.22 | -0.78 ±0.23 | **-0.73 ±0.23** | -0.52 ±0.25 |

- So it pays a player who dodges well and punishes one who does not (the Warden ends 67 of 120 sloppy runs, 28 with bolts).
- Against the gates of 029: damage taken in rooms is 1.1x the bolts' (limit 1.6x). The distance gate fails for the bot (about 63% of hits at 115+ px, limit 50%, measured
  before the last tuning), but the bot picks its own distance: only a person can answer whether it feels risky.
- FOR MACIEJ TO DECIDE after playing: keep, tune or drop.
