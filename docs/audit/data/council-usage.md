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

Revised 2026-11-11 after the challenge (`council-P0-r1-methodologist.md`): 8 of the 13 rows it checked needed a change, one of them a factual error (row 13).
The first version is in git (commit 132c5ca).

Coding rule:
- A row is **council advice** only if the brief did not already fix it (a rule given by Maciej or the brief is not the council's).
- **held**: a human verdict (Maciej's answer after playing, or a logged run) agrees. The evidence behind it is named, because it is often an impression.
- **adopted**: taken up and kept, never tested against an alternative.
- **overturned**: a human verdict went against it. **premise changed**: Maciej changed the requirement, or decided on a bot result.
- **overridden**: Maciej decided otherwise before any test. **unplayed**: built, no human run to date. **open**: no verdict yet.
- A bot result is never a verdict.

| # | Decision | Council's advice (votes) | What happened | Verdict |
|---|---|---|---|---|
| 1 | 001 | Forge only in the Threshold, "a smith, not a pharmacy" (3 of 5 on place) | Michał: used to the last Shard, never bought Mend (PLAYTESTS, 0.97.39 notes) | held (log, 1 player) |
| 2 | 001 | Hub price: Tomasz ~11 000 (~11 runs); the session's synthesis built ~7 080 for "5-8 runs" (prices guessed) | Michał bought the ungated hub in 5 runs; judged "too fast" (decision 005) | the synthesis was overturned, not the persona |
| 3 | 001 | Tomasz alone: Pact Ember multiplier 0.10 -> 0.03 (deferred to Maciej) | after Michał's Pact 8 win Maciej took 0.05 (005 annex) | held in direction (one persona) |
| 4 | 002 | Blade variant = Riposte (3 : 2; Ola against: a timing window is "a wall" for her) | Maciej: unplayable in crowds (2 runs) -> Bastion -> withdrawn | overturned (the dissent's reason was a different one) |
| 5 | 002 | Bow = Volley (4 : 1), Staff = Glyphs (4 : 1) | Volley "fun, rewards positioning" (1 run); Michał won Pact 8 with Glyphs (1 run) | held (thin) |
| 6 | 003 | Lords III: one echo per boss, replaces an attack | never played outside the Lab bench (TEST_BACKLOG, closed in bulk 2026-10-31) | unplayed |
| 7 | 004 | Result card as text (5 of 5 for) | Maciej: "absolutely nobody uses it" -> removed (018, D6) | overturned |
| 8 | 004 | Weekly seed now (4 of 5), separate RNG streams as the condition | designed only; then built in 0.97.36 by the session ("time was left"); one 20 s attempt in all logs | unplayed |
| 9 | 004 | Goal grid (3 for, 1 hidden, 1 neutral) | built; 018 D3: "records mean little today"; its TEST_BACKLOG question is still open | unplayed / no pull (weak) |
| 10 | 007 | A heal that comes from hitting (round 1: 4 of 7; round 2: 7 of 7), as a 1% leech, cap 10 (5 of 7) | removed in 0.97.52 after one run, which was Blade · Riposte at Pact 2 (confounded with the variant); Maciej: "changes nothing" | overturned (1 run, confounded) |
| 11 | 007 | Minority levers: swing armour -30% (Rafał, round 1; dropped by him in round 2); range +10 (Marta, both rounds; no majority, not built) | 010: the session proposed swing armour x0.6 and reach +14 / +18 px in the chat, Maciej chose both. 0 deaths in 8 Blade runs at Pact 0-2 afterwards; "target A" was written on 2026-10-22 with those runs known; armour, reach and the leech removal shipped together | the minority levers were built later; their effect cannot be separated |
| 12 | 007 | Knockback of hits 1-2 260 -> 120 (4 of 7) | retained through 010 | adopted |
| 13 | 008 | Riposte: fix, not replace (7 of 7). Gate: parries >= 45%, no deaths from the miss lock, damage per room <= the base Blade; "otherwise replace" | next run: 63% parries, 27 damage per room, a death: the gate failed on damage and its fallback (replace) was taken | overturned, by the decision's own gate after 1 run |
| 14 | 008 | Second variants later, after measuring (7 of 7) | Maciej unfroze them on 2026-10-25 (014) | overridden |
| 15 | 009 | No weapon levelling as XP / stats (7 of 7) | the base of talents as sidegrades (015) | adopted |
| 16 | 009 | First build = Feats, no power (7 of 7) | built 0.97.50 "because the council was unanimous"; Feats at Pact >= 8 never played | unplayed |
| 17 | 009 | Embers do not pay for sidegrades (4 : 3) | Maciej: talents cost 300 / 600 / 1 000 Embers per tier (015) | overridden |
| 18 | 011 | Round 1: heavy hits stagger Brutes / Elites (7 of 7) | moderator's number: removing all Brute / Elite damage leaves 11.2 per room; all 7 moved | wrong by the session's own computation |
| 19 | 011 | Round 2: flinch + stagger, then edge band (7 of 7) | never built; Maciej closed melee as "balanced enough" (018, W2) | not needed |
| 20 | 011 | Withdraw Bastion; play the plain Blade first (7 of 7) | both done; those runs closed the topic | adopted |
| 21 | 014 | Second melee variant = Maul (7 of 7) | Maciej: "really OK" (018), on a 10-room abort in his log; Michał's one Maul run died in biome 3 | held (impression, thin) |
| 22 | 014 | No class stats (7 of 7) | Maciej: no for now (018, D5) | adopted |
| 23 | 014 | Class names: set A Duelist / Ranger / Occultist (most points; 3 objections to "Duelist") | kept as working names; 019 notes the melee variants share no fantasy | open (P5 of this audit) |
| 24 | 014 | Shade numbers (backstab x1.5, timer decoy; the DPS estimate assumed 20% backstabs) | Maciej: "too weak" (a 3-room abort in his log; Michał's one run) -> 020 | overturned (thin) |
| 25 | 014 | The demon's kills do not count for on-kill boons (Kuba, no objection); 014 calls the built result "the council's no boons on the demon" | Maciej: Special boons doing nothing for the demon is the problem; brief 020 made "Special boons act on the demon" the night's rule | premise changed by Maciej (one persona's unopposed rule) |
| 26 | 015 | Talents = sidegrade pairs, 3 tiers x 2, no stat nodes (7 of 7) | built; Maciej: "fine in themselves" (018, 5.1; no 0.97.74 run in his log) | held (impression, log n = 0) |
| 27 | 015 | Trees for the new variants only after a human has played them (7 of 7; 017: 6 : 1) | Maciej: build tiers 2-3 for all nine at once (017 answers) | overridden |
| 28 | 015 | Split the boon rooms, about 1/3 upgrade doors (7 of 7) | Maciej: "good, keep as is" (018, 5.4) | held (impression) |
| 29 | 015 | Tier gates: tier 2 Pact 4 (6 of 7); tier 3 "Pact 6 or a feat" (median of 3 / 3 / 1) | Maciej: 6 / 8, then 4 / 8 after the session's spacing note | tier 2 adopted, tier 3 not |
| 30 | 015 | (number from the council's own harness) combos change -0.1 per run | offersim: -0.45 +/- 0.10 (015, table) | wrong number |
| 31 | 017 | Found in the code: the Bow's charge makes 67.5 paper DPS, not 45 (Tomasz) | confirmed, fixed in 0.97.73 (#158) | held (a fact, not a vote) |
| 32 | 017 | Blade tree: Quick Hands / Long Edge on hits 1-2 only; Piercing Lunge path or spin (7 of 7) | taken by Maciej | adopted |
| 33 | 020 | Shade: reach 76, crit window 1.5 s that survives a hit (7 of 7; 5 : 2) | Maciej: keep as built (2026-11-01); no logged human Shade run since | open |
| 34 | 020 | Demon aggro (the brief's rule) for all non-boss foes (6 : 1; Marta: melee only), premise "aggro adds safety" | bot m20: damage taken +35-60%; Maciej narrowed it to melee-only on that table | narrowed by Maciej on a bot result (not a play verdict) |
| 35 | 020 | Demon blows are Special hits (7 of 7) | the brief's rule (Maciej's request) | not council advice |
| 36 | 026 | Top 3 = floor order, white bursts, Rain Cloak (2 of 2), a measured gate on the white core | the ranking was measured by the session; the two personas agreed with it; Maciej picked the same A / B / B; built 0.97.88; "all ok" | held |

## 3. Counts (computed from section 2; 36 rows)

| Verdict | Rows | Count |
|---|---|---|
| held (human verdict; mostly impressions or one run) | 1, 3, 5, 21, 26, 28, 31, 36 | 8 |
| adopted, not tested | 12, 15, 20, 22, 29, 32 | 6 |
| overturned by a human verdict | 2, 4, 7, 10, 13, 24 | 6 |
| premise changed / narrowed by Maciej | 25, 34 | 2 |
| wrong by the session's own check | 18, 30 | 2 |
| overridden by Maciej before a test | 14, 17, 27 | 3 |
| built, unplayed | 6, 8, 9, 16 | 4 |
| not needed / open | 19, 23, 33 | 3 |
| minority levers built later, effect not separable | 11 | 1 |
| not council advice | 35 | 1 |

Limits: the rows are my split of each decision, made knowing the outcomes (no second, blind coder); "held" rests on logged runs in 3 rows (1, 5, 31) and on
impressions in the rest; several verdicts rest on one run or one player; only contested topics went to the council, so there is no base rate to compare with.
The counts support no hit rate.

## 4. Patterns (interpretation; confidence in brackets)

1. **The tally cannot say whether unanimity predicts anything** (stated as a limit). Of the unanimous items only four reached a verdict from play: 13 (overturned
   by its own gate), 21, 26, 28 (held on impressions); one more was wrong by computation (18). The rest were adopted, overridden or never played.
   That a vote is not evidence follows from how the council is built (one model, one brief; the caveats in 011, 014, 020), not from this count.
2. **Three melee packages in a row did not survive the first human run** (high as a fact: rows 4, 10, 13; the reason came later from the logs, 011's diagnosis).
   Whether the cause is "personas cannot judge feel" or "the briefs had one or two runs" cannot be told apart (low). Feel is also the only kind of advice
   Maciej tested by playing; structure advice survived mostly untested.
3. **Round 2 moved positions without new facts at least once** (low: two cases). In 007 heal-from-hitting went from 4 to 7 of 7 and Rafał dropped his armour
   lever; in 011 all seven moved, and the file says the cause was the moderator's number.
4. **Some single outputs were checkable findings rather than votes** (low-mid: three examples picked by the author, no count of code-read claims that were
   wrong, no raw answers to count them in): the Bow charge (31), the RNG streams for the Weekly (8), the cost-of-building grep in 017.
5. **Council consent was written down as a reason to build at night** (high that it was written: 009 "the council was unanimous on the first build, so a small
   version of it was built"; brief 020 "FOR MACIEJ TO DECIDE gets built without a council majority, and then it is flagged"; KNOWN_ISSUES 0.97.49 "the council took it
   on the night branch"). What it cost is not known: the night scopes were Maciej's, and the Weekly was the session's own choice.
6. **Persona files carried stale facts as if current** (high, code): `combat.md` cited the Riposte window (the variant is gone since 0.97.53) and "4-5x the Bow's
   damage" (before 0.97.52); `systems.md` "x(1 + 0.1 x level), max 28" (now 0.05 per point, `src/01_config.js:471`, max 30); `producer.md` "~14k lines", "9 upgrades",
   "4 reward kinds" (18 817 lines in `src/*.js` today; 12 tiles since decision 001; upgrade doors exist since 0.97.72); `soulslike.md` "Maciej reaches the bosses with
   85-100% HP: too easy".

# complete
