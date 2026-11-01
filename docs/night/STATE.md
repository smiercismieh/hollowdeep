# Night 2026-11-01: working state

- Branch: `night/2026-11-01` from `origin/main` ff4f489 (v0.97.81 + decision 021 docs).
- Start: 2026-11-01T21:42:53Z (22:42 Warsaw). Budget 8 h wall clock: ends 2026-11-02T05:42Z (06:42 Warsaw).
  Usage limit resets ~02:00 Warsaw (01:00Z): part of the night may be lost.
- heartbeat_handled: 0
- Night done: no

## Scope (Maciej's prompt, summarised)

ANALYSIS only, no builds. Do not change `src/` or `VERSION`, do not touch `main`.
Allowed: `tools/` (botbatch.js, new analysis scripts), `docs/night/`, `docs/decisions/` (proposals, not decisions), board cards.
No council. Do not fill `value` on the board; for outliers create cards (inbox / decide), do not build fixes; update HD-060; never comment on his play style.

Order and budget (on a limit, the last one drops first):
1. Net power of talents and variants (board #160, #165, decision 017: pairs A / B / none, spread ±5-10%), ~3 h.
   Add a talent option (G.tal) and pair choice to botbatch.js. 9 variants x none / each tier-I talent (then II-III) x >= 3 biomes
   (--stage-from maciej) x >= 8 seeds, fresh page per run. Report median and spread: room time, damage taken, boss time, wins,
   each talent vs "none". Mark within-noise results. Conclusions only as a ranking + list of outliers (dominant or dead). Numbers computed / guessed.
2. HD-060 analysis of character drawing / animation (read only), ~2 h, while batch 1 runs. Inventory: what decides the weapon hand (#169),
   where the thick arms come from, why the Maul looks like a longer sword (#170). Control sheet of the current state from real frames:
   each variant x several aim angles x rest / swing / Special. Diagnostics, not a look proposal. Decision doc in docs/decisions/ (proposal):
   options (patch the current skeleton / rebuild / other) with cost in sessions and risk for the save replay and regression tests
   (drawing must not touch G or G.rng), + recommendation whether HD-060 goes before the weapon looks for variants. No new looks, no mockups.
3. Overpowered combos (#19, #15, #52, #63), ~2.5 h. Fixed scene and seed, pairs and triples of boons with augments (Spark Gap + Forked Bolt + Surge,
   Sunder on the Kiln's armour, Glacier Skin + Defiance, fire stacks from #15). Measure DPS. Top ~15 outliers with the mechanism, no CONFIG numbers.
Report buffer 0.5 h.

Report: `docs/night/2026-11-01.md` (layout as the previous one): how the night went with times and stalls, results in short, FOR MACIEJ TO DECIDE,
HD-060 recommendation, what did not fit, what is uncertain (bot near-perfect, no parry / Forge; headless), heartbeat table, how to merge (git merge --ff-only).
Final: Polish summary in chat + last commit hash. No dist to send (no build).

## Done

- (setup) branch, this file.

## Next

1. Heartbeats (9), task list, npm install, baseline suite.
2. Read STATUS, decision 017, board cards #160/#165/#169/#170/HD-060/#19/#15/#52/#63; botbatch.js.
3. Topic 1: botbatch talents option; start batch (tier I).
4. Topic 2 while batch runs.
5. Topic 3.
6. Report.

## Heartbeats

| k | due (UTC) | arrived | action |
|---|---|---|---|
