# Council usage and outcomes, 2026-10-15 to 2026-11-07 (audit P0 data)

Source for every row: the decision file named in it (`docs/decisions/NNN-*.md`), `docs/decisions/018-decisions-2026-10-31.md` for Maciej's later answers,
`docs/PLAYTESTS.md`, `docs/TEST_BACKLOG.md` (`[closed-not-played]` items), `docs/night/*.md`. Read on 2026-11-11 at commit 1d72039.
"Outcome" is a human verdict (Maciej's answer or a logged run), never a bot result. A frozen audit snapshot; the living copy is `docs/council/TRACK.md`.

## 1. Where the council ran

| Decision | Date | Personas x rounds | Subagent runs | Built that night? | Note |
|---|---|---|---|---|---|
| 001 hub, economy, Forge | 2026-10-15 | 5 x 1 | 5 | yes (0.97.29-30) | night, autonomous |
| 002 weapon variants | 2026-10-15 | 5 x 1 | 5 | yes (0.97.31) | night |
| 003 Wrathful Lords III | 2026-10-15 | 5 x 1 | 5 | yes (0.97.32) | night |
| 004 result card, goal grid, Weekly | 2026-10-15 | 5 x 1 | 5 | yes (0.97.33-36) | night, round 2 of the session |
| 007 weapon balance + 008 Riposte | 2026-10-16 | 7 x 2 | 14 (one brief pair per persona for both topics, night report 2026-10-16 line 84) | yes (0.97.48-49) | night; round 2 partly rerun after a stall |
| 009 after Pact 8 | 2026-10-16 | 7 x 2 | 14 | yes (0.97.50, "because the council was unanimous") | night |
| 011 melee | 2026-10-16 | 7 x 2 | 14 | no (analysis) | moderator's challenge between rounds |
| 014 classes and variants | 2026-10-25 | 7 x 2 | 14 | yes (0.97.64-70) | night; wall time 22:50-23:00 for both rounds |
| 015 talents, Embers, boon rooms | 2026-10-25 | 7 x 2 | 14 | no (design) | |
| 017 talent trees | 2026-10-26 | 7 x 2 | 14 | no (design) | personas checked the code |
| 020 Shade and Binder | 2026-10-31 | 7 x 2 | 14 | yes (0.97.76-77) | night; round-1 summary saved (the only one) |
| 026 visual audit | 2026-11-07 | 2 x 2 (combat, casual) | 4 | no (mockup) | Maciej's scope: readability only |

Total: 12 council runs over 13 decisions, **122 subagent runs** (computed from the table). Not used, said so in the file: 010 (Maciej's own decision),
012 (analysis), 011's decision session of 2026-10-22 ("no question contested enough"), night 2026-10-23, 019 / 021 / 025 (looks: Maciej's picks from mockups).

Raw persona answers: **none are in the repo.** Only the summary tables inside the decisions and one round-1 summary (`briefs/020-round1-summary.md`).
So a vote cannot be re-read or re-counted; this file audits the summaries.

## 2. What it advised and what happened

Verdict codes: **held** (a human verdict agrees), **overturned** (a human verdict went against it), **overridden** (Maciej decided otherwise before any test),
**unplayed** (built, no human run to date), **open** (no verdict yet).

| # | Decision | Council's advice (votes) | What happened | Verdict |
|---|---|---|---|---|
| 1 | 001 | Forge only in the Threshold, "a smith, not a pharmacy" (3 of 5 on place; all on shape) | Michał: used to the last Shard, never bought Mend (PLAYTESTS, 0.97.39 notes) | held (1 player) |
| 2 | 001 | Hub repriced for 5-8 runs to buy out (prices guessed) | Michał bought the ungated hub in 5 runs; judged "too fast" (decision 005) | overturned (target met on paper, wrong target) |
| 3 | 001 | Tomasz alone: Pact Ember multiplier 0.10 -> 0.03 (deferred to Maciej) | After Michał's Pact 8 win Maciej took 0.05 (005 annex) | held in direction (a single persona, not the majority) |
| 4 | 002 | Blade variant = Riposte (3 : 2; Ola: "a wall" for her) | Maciej: unplayable in crowds (2 runs) -> Bastion -> withdrawn | overturned; the dissent named the problem |
| 5 | 002 | Bow = Volley (4 : 1), Staff = Glyphs (4 : 1) | Volley "fun, rewards positioning" (1 run); Michał won Pact 8 with Glyphs | held |
| 6 | 003 | Lords III: one echo per boss, replaces an attack | never played outside the Lab bench (TEST_BACKLOG, closed in bulk 2026-10-31) | unplayed |
| 7 | 004 | Result card as text (5 of 5 for) | Maciej: "absolutely nobody uses it" -> removed (018, D6) | overturned |
| 8 | 004 | Weekly seed now (4 of 5), with separate RNG streams as the condition | built 0.97.36 by the session's own choice ("time was left"); one 20 s attempt in all logs | unplayed |
| 9 | 004 | Goal grid (3 for, 1 hidden, 1 neutral) | built; 018 D3: "records mean little today" | unplayed / no pull |
| 10 | 007 | Blade leech 1%, cap 10 (round 1: 4 of 7 for some heal-on-hit; round 2: **7 of 7**) | Maciej after 1 run: "changes nothing"; removed 0.97.52 (010) | overturned |
| 11 | 007 | (round-1 minority, dropped in round 2) Rafał: armour -30% while swinging; Marta: range +10 | Maciej's own pick in 010 = swing armour x0.6 + reach; target A met (0 deaths in 8 Blade runs, 011) | the dropped minority ideas were the ones that held |
| 12 | 007 | Knockback of hits 1-2 260 -> 120 (4 of 7) | kept through 010 | held |
| 13 | 008 | Riposte: fix, not replace (**7 of 7**); gate: >= 45% parries | 63% parries (gate met), 27 damage per room, death; Maciej: replace (008 update) | overturned; the gate measured the wrong thing (011 point 4) |
| 14 | 008 | Second variants later, after measuring (7 of 7) | Maciej unfroze them on 2026-10-25 (014) | overridden |
| 15 | 009 | No weapon levelling as XP / stats (7 of 7) | adopted; the base of talents as sidegrades (015) | held (adopted, never tested against the alternative) |
| 16 | 009 | First build = Feats, no power (7 of 7) | built 0.97.50; Feats at Pact >= 8 never played (closed in bulk) | unplayed |
| 17 | 009 | Embers do not pay for sidegrades (4 : 3) | Maciej: talents cost 300 / 600 / 1 000 Embers per tier (015) | overridden |
| 18 | 011 | Round 1: heavy hits stagger Brutes / Elites (**7 of 7**) | moderator's number: removing all Brute / Elite damage leaves 11.2 per room; all 7 moved | the unanimous round 1 was wrong by the session's own computation |
| 19 | 011 | Round 2: flinch + stagger, then edge band (7 of 7) | never built; Maciej set target A and closed melee as "balanced enough" (018, W2) | not needed |
| 20 | 011 | Withdraw Bastion; play the plain Blade first (7 of 7) | both done; those runs closed the topic | held |
| 21 | 014 | Second melee variant = Maul (7 of 7) | Maciej: "really OK" (018); Michał's single Maul run died in biome 3 | held (impression) |
| 22 | 014 | No class stats (7 of 7) | Maciej: no for now (018, D5) | held |
| 23 | 014 | Class names: set A Duelist / Ranger / Occultist (most points; 3 objections to "Duelist") | kept as working names; 019 later confirmed the objection (melee variants share no fantasy) | open (P5 of this audit) |
| 24 | 014 | Shade numbers (backstab x1.5, timer decoy...; DPS estimate assumed 20% backstabs) | bot: the backstab almost never lands on a boss (CHANGELOG 0.97.70); Maciej: "too weak" -> 020 | overturned |
| 25 | 014 | Binder: no boons on the demon | Maciej: Special boons doing nothing for the demon is the problem -> reversed 7 of 7 in 020 | overturned |
| 26 | 015 | Talents = sidegrade pairs, 3 tiers x 2, no stat nodes (7 of 7) | built as designed; Maciej: "fine in themselves" (018, 5.1) | held (impression; 024: the bot finds some talents dominant, so "zero-net" is a design intent, not a fact) |
| 27 | 015 | Trees for the new variants only after a human has played them (7 of 7; 017: 6 : 1) | Maciej: build tiers 2-3 for all nine at once (017 answers) | overridden |
| 28 | 015 | Split the boon rooms, about 1/3 upgrade doors (7 of 7) | Maciej: "good, keep as is" (018, 5.4) | held |
| 29 | 015 | Tier gates any win / Pact 4 / Pact 8 | Maciej first said 6 / 8, switched to 4 / 8 after the spacing note | held (council-informed) |
| 30 | 015 | (number from the council's own harness) combos change -0.1 per run | offersim: -0.45 +/- 0.10 (015, table) | wrong number |
| 31 | 017 | Found in the code: the Bow's charge makes 67.5 paper DPS, not 45 (Tomasz) | confirmed, fixed in 0.97.73 (#158); Maciej felt no large difference | held (a fact, not a vote) |
| 32 | 017 | Blade tree: Quick Hands / Long Edge on hits 1-2 only; Piercing Lunge path or spin (7 of 7) | adopted by Maciej | held (adopted) |
| 33 | 020 | Shade: reach 76, crit window 1.5 s that survives a hit (7 of 7; 5 : 2) | Maciej: keep as built (2026-11-01); no logged human Shade run since | open |
| 34 | 020 | Binder: foes go for the demon, all non-boss foes (7 of 7; Marta: melee only), premise "aggro adds safety" | bot m20: damage taken +35-60%; Maciej picked Marta's melee-only | overturned; the dissent held |
| 35 | 020 | Demon blows are Special hits (7 of 7) | Maciej's own request; built | held (his idea) |
| 36 | 026 | Top 3 = floor order, white bursts, Rain Cloak (2 of 2), with a measured gate on the white core | Maciej picked the same A / B / B; built 0.97.88; "all ok" | held |

## 3. Counts (computed from section 2; 36 rows)

| Verdict | Rows | Count |
|---|---|---|
| held | 1, 3, 5, 12, 15, 20, 21, 22, 26, 28, 29, 31, 32, 35, 36 | 15 |
| overturned by a human verdict | 2, 4, 7, 10, 13, 24, 25, 34 | 8 |
| wrong by the session's own check | 18, 30 | 2 |
| overridden by Maciej before a test | 14, 17, 27 | 3 |
| built, unplayed | 6, 8, 9, 16 | 4 |
| not needed / open | 19, 23, 33 | 3 |
| a dropped or dissenting position later held | 11 (and inside 4, 34) | 1 row, 3 cases |

Limits of this count: rows are my split of each decision into its main recommendations (another reader would cut them differently); "held" mixes logged runs,
Maciej's impressions and plain adoption; several verdicts rest on one run or one player. It supports patterns, not a hit rate.

## 4. Patterns (interpretation; confidence in brackets)

1. **Unanimity did not predict the outcome** (mid; n is small). Of the 7-of-7 items with a human verdict: held 15, 20, 21, 22, 26, 28, 32, 35; overturned 10, 13, 34;
   wrong by computation 18; overridden 14, 27; unplayed 16. Round 2 moved 007 from 4 of 7 to 7 of 7 on the lever that was removed after one run.
2. **Where it failed: predictions of how melee feels in play** (high for the pattern): rows 4, 10, 13, 24, 25, 34 are all "what will this be like in the hands /
   in a crowd". The personas read a brief; none can play. Where it held: "do not build this" advice (15, 22), "measure first" (20), structure (26, 28, 29),
   readability ranking from real frames (36) and facts checked in code (31).
3. **Round 2 as "read the others, then agree / hold / compromise" converges and drops minority ideas** (mid): 007 dropped swing armour and reach, which Maciej then
   chose himself; in 020 and 002 the lone dissent was the position that held. The one time round 2 added information was 011, where the moderator brought a
   computed number against the unanimous round 1.
4. **The most valuable single outputs were verifiable findings, not votes** (high): the Bow charge (31), the separate RNG streams as a condition of the Weekly (8),
   the cost-of-building grep in 017. They would have come from one reviewer with a lens and access to the code.
5. **Council consent was used as a licence to build at night** (high, from the files' own words): 009 "the council was unanimous on the first build, so a small
   version of it was built"; brief 020 "FOR MACIEJ TO DECIDE gets built without a council majority, and then it is flagged"; KNOWN_ISSUES 0.97.49 "the council took it
   on the night branch". Four council-shaped builds are unplayed (6, 8, 9, 16) and two were removed (7, 10). The night scope itself was Maciej's (LOOP_PLAN phases),
   so the council chose the shape, not the existence, of most of them; the Weekly (8) was the session's own choice against Agnieszka's "later".
6. **Persona files carry stale facts as if current** (high, code): `combat.md` cites the Riposte window (the variant is gone since 0.97.53) and "4-5x the Bow's damage"
   (before 0.97.52); `systems.md` "x(1 + 0.1 x level), max 28" (now 0.05 per point, `src/01_config.js:471`, max 30); `producer.md` "~14k lines", "9 upgrades", "4 reward
   kinds" (18 817 lines in `src/*.js` today; 12 tiles since decision 001; upgrade doors exist since 0.97.72); `soulslike.md` "Maciej reaches the bosses with 85-100% HP: too easy".
   A persona that opens with a stale number anchors on it.

# complete
