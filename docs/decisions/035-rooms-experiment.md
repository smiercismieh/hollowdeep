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
