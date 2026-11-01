# Night 2026-11-01: working state

- Branch: `night/2026-11-01` from `origin/main` ff4f489 (v0.97.81 + decision 021 docs).
- Start: 2026-11-01T21:42:53Z (22:42 Warsaw). Budget 8 h wall clock: ends 2026-11-02T05:42Z (06:42 Warsaw).
  Usage limit resets ~02:00 Warsaw (01:00Z): part of the night may be lost.
- heartbeat_handled: 2
- Heartbeat ids (k=1..9, due 22:43Z + (k-1) h): trig_01LwCUJvZniSwoz6a9whaPvR, trig_01TWifGh7R2DnFX5bD5wYDzp, trig_01REHA1iwipbm64uhLZypR6p, trig_01PC9NRqwfLR31jnLtVREggZ, trig_015RQirD3uZqbbdk7EqdQNum, trig_01MfmSAXmE3g3hBijEBmEPnr, trig_01Nrd4Y4LHy2ysvhoYHKPw6C, trig_017MX39YHM5XNRQ7GzXHBpFs, trig_01KrsDBJ4XD9XhciAu7e88Xx
- Night done: YES (2026-11-01 ~23:55Z). Report: docs/night/2026-11-01.md. Heartbeats 3-9 deleted. Delete this file at the merge.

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

- (setup) branch, this file, 9 heartbeats scheduled (21:43Z). Baseline suite: run in background (see report).
- 21:50Z topic 1: botbatch.js options --variants / --src-dates / --tal-tier / --tal / --tal-no-none, compact bt, .part flush. Tier-I batch started
  (scratchpad tal/run_tier.sh 1 tier1: sources blade 2026-10-24T14:26:02.405Z, bow 2026-10-24T14:44:40.504Z, staff/glyphs 2026-10-24T08:59:46.180Z;
  Pact hardHits1+horde3; biomes 2-4; seeds 301-308; expert; 648 runs, ~9 s each). Output: scratchpad/tal/tier1.json (+ .part every 40 runs).
- 22:05Z topic 2: tools/posesheet.js, sheets in docs/decisions/022-sheets/, proposal docs/decisions/022-figure-drawing-diagnosis.md.

## Next

0. Done 22:00Z: HD-060 card -> decide with a note. tools/talentsum.py (analysis), tools/combosim.js (topic 3 harness).
   Topic 3 batch running: scratchpad/combo/dps.json (+ .part), 36 builds x blade/bow/staff x crowd/warden/kiln x seeds 2701/2711/2721, jobs 1.
0b. Done 22:40Z: topic 3 measured (972 runs + 75 defence runs), proposal docs/decisions/023-combo-outliers.md. Baseline suite: 1 FAIL
   (botbatch determinism check, run while botbatch.js was being edited under load); the check re-run alone: SAME (full and stage+talent).
1. Done: topic 3 cards HD-062 (decide), HD-063 (decide), HD-064 (inbox), HD-065 (inbox). HD-060 -> decide.
   Tier 2-3 batch is chained to start automatically when tier1 ends (scratchpad tal/tier23.json, 864 runs, --tal-no-none).
2. Done 22:44Z: tier1 (648 runs) -> docs/decisions/024-talent-net-power.md tier I section. Tier 2-3 running since 22:44Z (~80 min);
   then m20 robustness batch auto-chained (scratchpad tal/run_m20.sh -> m20.json, tier I, biomes 2-3, seeds 301-306).
   23:30Z: tier 2-3 done (864 runs), 024 complete + 024-talent-tables.md. m20 robustness batch running (324 runs, ~30 min). (run_tier.sh "2,3" tier23 --tal-no-none). Analysis script tools/talentsum.py.
3. Topic 3 (combos): fixed-scene DPS harness in tools/, run while the tier 2-3 batch runs (jobs low).
6. Report.

## Heartbeats

| k | due (UTC) | arrived | action |
|---|---|---|---|
| 1 | 22:43 | 22:43:41 (on time) | nudge (mid-work; tier-1 batch running) |
| 2 | 23:43 | 23:43:22 (on time) | nudge (m20 batch running; report drafted) |
| 3-9 | 00:43-06:43 | deleted | scope finished |
