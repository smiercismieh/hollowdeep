# Audit P0: setup and the council

Session 1, 2026-11-11, local session, commit base 1d72039. No game change.
Second version: the first one (commit 132c5ca) was challenged by one methodologist subagent and corrected (section 2, "Challenge").

## 1. Question

Is the audit set up as planned, and is the advisory council (`docs/council/`) worth using in the parts that follow: where did it run, did its advice
survive contact with Maciej and the playtests, what does it cost, what is it missing for this audit, and what should change before P1-P8 use it?

## 2. Method

- Setup: `STATE.md` against `PLAN.md` (parts, topics), `git status`, `git fetch`.
- Council usage: every decision 001-026, the briefs, the night reports, STATUS, KNOWN_ISSUES, PLAYTESTS, TEST_BACKLOG, CHANGELOG, searched for the council
  and read where it ran. Each decision was split into its main recommendations (36 rows) and each row matched with what happened afterwards.
  Data and the coding rule: `docs/audit/data/council-usage.md` (sources per row).
- A verdict is a human one only: Maciej's answer (mostly decision 018) or a logged run. Bot results are not verdicts.
- Persona files checked against the code for stale facts (`src/01_config.js`, line count of `src/*.js`).
- **Challenge:** one subagent with the new `methodologist.md` persona, read-only, spot-checked 13 rows against the decision files and attacked the
  interpretation (raw answer: `data/council-P0-r1-methodologist.md`). **8 of the 13 rows needed a change; one was a factual error of mine** (I wrote that
  decision 008's gate "was met and measured the wrong thing"; the gate had a damage condition, failed on it, and its fallback was taken). I checked each
  objection in the source before accepting it; all the ones used here held. The rows, the counts and sections 3.3-5 below are the corrected version.
- **Could not be measured:** what the personas actually wrote (no raw answer is in the repo, only the summary tables and one round-1 digest); whether an
  advice that "held" would have been reached without the council (no control; only contested topics went to it); the token cost of past runs (never logged).
- **Limits of the coding:** the 36 rows are one reader's split, made knowing the outcomes; there was no second, blind coder. "Held" rests on logged runs in
  three rows and on Maciej's impressions in the rest. The counts support patterns at most, never a hit rate.

## 3. Findings

### 3.1 Setup

- `STATE.md` matched the plan (9 parts, same topics). Working tree clean; `origin/main` did not move; one unpushed docs commit (1d72039). (git)

### 3.2 Where the council ran (computed from the decisions)

- 12 council runs covering 13 decisions (001-004, 007+008, 009, 011, 014, 015, 017, 020, 026) between 2026-10-15 and 2026-11-07: **122 subagent runs**
  (4 x 5 personas x 1 round, 7 x 7 personas x 2 rounds, 1 x 2 personas x 2 rounds).
- 9 of the 12 ran inside an unattended night session (001-004, 007+008, 009, 014, 020, 026); 8 of those were followed by builds the same night (all but 026).
- Not used, and said so: 010 (Maciej's choice from options the session proposed), 012 (analysis), the 2026-10-22 decision session, night 2026-10-23,
  the looks decisions 019 / 021 / 025.

### 3.3 What happened to its advice (36 rows; `data/council-usage.md`, section 2)

| Verdict | Count | Rows (examples) |
|---|---|---|
| held by a human verdict | 8 | on logged runs: Forge as a smith (001), Volley and Glyphs (002), the Bow charge finding (017); on impressions: the Maul (014), talent format and boon-room split (015), HD-077 top three (026); one persona's Ember multiplier direction (001) |
| adopted, never tested | 6 | knockback (007), no weapon XP (009), withdraw Bastion and play the plain Blade first (011), no class stats (014), the tier-2 gate (015), the Blade tree fixes (017) |
| overturned by a human verdict | 6 | Riposte as the Blade variant (002), the result card (004), heal-from-hitting / the leech (007), "Riposte: fix, not replace" (008), Shade's numbers (014), the session's hub price synthesis (001) |
| premise changed or narrowed by Maciej | 2 | boons on the demon (014 -> 020), demon aggro scope (020, on a bot table) |
| wrong by the session's own check | 2 | 011's unanimous round 1 (stagger Brutes); 015's combo number (-0.1 against offersim's -0.45) |
| overridden by Maciej before a test | 3 | second variants later (008), Embers do not pay for sidegrades (009), trees only for played variants (015 / 017) |
| built, never played by a human | 4 | Lords III echoes (003), the Weekly and the goal grid (004), Feats (009) |
| not needed / open | 3 | the flinch + stagger package (011), class names (014), Shade's rework (020) |
| other | 2 | 007's minority levers (below); one row that was the brief's rule, not council advice (020) |

Facts behind the patterns (each from the decision file named):
- **Melee, three packages in a row.** 002 picked Riposte 3 : 2; 007 backed a heal from hitting (round 1: 4 of 7; round 2: 7 of 7; the 1% leech as its
  mechanism 5 of 7); 008 voted 7 of 7 "fix Riposte, do not replace". Each was withdrawn after the first one or two human runs: Riposte "unplayable in crowds";
  the leech "changes nothing" (one run, and that run was on the Riposte variant, so the leech verdict is confounded); the fixed Riposte failed the
  damage-per-room condition of its own gate and was replaced as that gate said. The explanation came afterwards from the logs, not from the council
  (011, computed: 45% of the Blade's damage could not be guarded at all).
- **007's minority levers.** Rafał proposed swing armour in round 1 and dropped it in round 2; Marta held "range" through both rounds without a majority.
  Decision 010 then built swing armour and longer reach, from options the session proposed in the chat and Maciej chose. Since then: 0 deaths in 8 Blade
  runs at Pact 0-2. That is not proof the levers worked: "target A" was written on 2026-10-22 with those runs already known, armour, reach and the leech
  removal shipped together, and the armour's share is unmeasured (#122).
- **011.** Round 1 was unanimous on staggering Brutes / Elites; the moderator computed that removing all their damage still left 11.2 per room; all seven
  moved. The file's own caveat: "the move in round 2 came from a moderator's number, not from the personas."
- **017.** The Bow charge exploit (67.5 paper DPS against the assumed 45) was found by a persona reading the code; confirmed and fixed in 0.97.73.
- **Night builds.** Three files give council consent as the reason to build an item that was Maciej's to decide: 009 ("the council was unanimous on the first
  build, so a small version of it was built"), brief 020 ("FOR MACIEJ TO DECIDE gets built without a council majority, and then it is flagged"), KNOWN_ISSUES
  0.97.49 ("the council took it on the night branch").
- **Unplayed.** TEST_BACKLOG has 18 `[closed-not-played]` items; at least five are about council-shaped features (Lords II-III, Feats, the Weekly twice).

### 3.4 Cost

- Subagent runs: 14 per topic in the 7 x 2 format; 122 so far (computed).
- Prompt payload per run = persona file (1.5-2.1 KB) + brief (2.1-21.9 KB). For brief 017: 14 x 23.6 KB = 330 KB, roughly 80k tokens (file sizes; 4 bytes per
  token is guessed). The harness overhead per subagent in past runs is not known.
- **One measured run** (this session's challenge, a persona that read sources to check claims): 118k tokens, 33 tool calls, 2.8 minutes. Fourteen runs of
  that kind would be about 1.6M tokens; brief-only runs cost less (how much less: not known).
- Wall time on record: both rounds in 10 minutes on 2026-10-25.
- Not known: what the builds shaped by council votes cost in sessions, and how many would have been built anyway. The night scopes were Maciej's
  (LOOP_PLAN phases C-F); the Weekly was the session's own choice ("time was left").

### 3.5 Gaps for this audit

- No lens for names and writing (P5), none for code maintenance (P7), none whose job is to attack the brief and the evidence (P1, P8).
- Five persona files stated the game's numbers as of mid-October as current (code): `combat.md` the Riposte window and "4-5x the Bow's damage";
  `systems.md` "x(1 + 0.1 x level), max 28" (now 0.05 per point, `src/01_config.js:471`); `producer.md` "~14k lines" (18 817 in `src/*.js`), "9 upgrades",
  "4 reward kinds"; `soulslike.md` "85-100% HP: too easy"; `progression.md` the hub total of 7 080 as the whole Ember sink (variant unlocks and talent tiers came later).
- No track record existed, and the raw answers were not kept: a vote cannot be re-read or re-counted.

## 4. Interpretation

1. **A council vote is not evidence.** (high, but as a statement about how the council is built, not from the tally.) Every persona is the same model reading
   the same brief; decisions 011, 014 and 020 say so themselves. The tally cannot test unanimity: only four unanimous items ever got a verdict from play.
2. **For melee, council packages did not survive play three times running.** (high as a fact; low on the cause.) Whether the personas cannot judge feel or
   the briefs simply had one or two runs of data cannot be separated, and feel is also the only kind of advice Maciej tested by playing. Advice on structure
   mostly "survived" untested. The practical reading is the same either way: such questions are settled by play, not by a round.
3. **The old round 2 can produce agreement without new facts.** (low: two cases, 007 and 011.)
4. **Some of the most useful outputs were checkable findings, not votes.** (low-mid: three examples I picked; nobody counted the code-read claims that were
   wrong, and without raw answers nobody can.) This session's challenge is a fourth example of the same kind: one reviewer with access to the sources found
   a factual error and several overstatements in this report. It is one trial, and the reviewer is the same model as the author.
5. **Council consent was written down as a licence to build at night.** (high that it was written; the cost is unknown.) This is the one finding that needs
   a decision rather than a procedure tweak.
6. **Whether the council paid for itself cannot be shown.** (stated as a limit.) There is no control and no base rate. It is cheap per run; it was treated
   as more than advice in at least the three places quoted above.

## 5. Changes applied to `docs/council/` (P0 may improve the council)

Support is the challenger's grading, which I accept. Most changes rest on one or two cases plus the plan's own request; they are cheap to undo, and that,
not strong evidence, is why they were applied.

| # | Change | Reason | Support | How to undo |
|---|---|---|---|---|
| 1 | README: "What it is, and what it is not": a vote is not evidence or a decision; good for / weak for / not for | interpretation 1 | supported (by construction) | delete the section |
| 2 | README: a panel of 2-3 personas is the default; the full seven only for a topic crossing three or more lenses | 026 ran with two personas (4 runs against 14); the plan asked for a lighter procedure | weak: one case, and in 026 the personas agreed with a ranking the session had measured | one paragraph |
| 3 | README: the old round 2 is replaced by a challenge: the moderator checks the checkable claims; a second round only if a claim was refuted or a real conflict is left | interpretation 3; this session's challenge | weak: two cases + one trial | one paragraph |
| 4 | README: round 1 adds "what observation would prove me wrong"; personas may read code and logs; every number tagged | 017's finding came from reading code | one case | one line |
| 5 | README: minority proposals are kept in the decision as alternatives with the measurement that would pick between them; numbers from votes are tagged "guessed (council)"; a gate is written before its runs and names its fallback | 007 (a lever dropped, a lever outvoted, both built later); 014 ("the council's ~74 DPS", "council medians" in CONFIG); 008 as the good example of a gate | minority: weak (hindsight, no count of minorities that were wrong); tag: supported | one paragraph |
| 6 | README: the brief describes at least two options and names no favourite | 011: all seven anchored on the brief's cheapest lever | weak: one case | one line |
| 7 | README: raw answers are saved per persona and round | none exist; a vote cannot be re-read | supported | one line |
| 8 | New `TRACK.md` with a coding rule (a brief's rule is not council advice; a bot result is not a verdict; report votes as they were) | no track record existed; my own first coding broke all three rules | supported | delete the file |
| 9 | New personas `wordsmith.md`, `maintainer.md`, `methodologist.md` | the plan named the first two as gaps for P5 and P7; the third answers interpretation 1 | no outcome evidence for the first two; the third: one trial (this session), same model | delete the files and the table rows |
| 10 | `combat.md`, `systems.md`, `producer.md`, `soulslike.md`, `progression.md`: "Looks at in Hollowdeep" now holds the lens and points to the brief and the code for numbers | stale facts (3.5) | supported (code) | `git checkout 1d72039 -- docs/council/<file>` |

Not changed: the seven play personas' character, values and voice; the constraints; `casual.md` and `roguelite_fan.md` (no stale facts found).
Known weaknesses of these changes: every persona is still the same model; a panel sees fewer lenses; the challenge step depends on the moderator actually
checking sources; `TRACK.md` is one more file to keep.

## 6. Proposals (not applied)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | Night sessions stop treating a council majority as a reason to build an item that is FOR MACIEJ TO DECIDE: they build what the night scope names and bring the rest as a question | S (a line in the night skill and CLAUDE.md) | low; fewer builds per night |
| B | For play-feel questions, a fixed Lab scene Maciej plays for a few minutes per option instead of a council round (decision 011 already proposed the scene) | M per topic (scene + export) | mid: needs his time, the scarce resource (018: "I cannot do that many runs") |
| C | Run one persona of a panel on a different model (the Agent tool takes a model) to see whether the answers differ in substance | S (one trial) | low; may show no difference |
| D | Drop the full seven-persona format altogether | S | mid: loses the cross-lens view for new systems |
| E | A second, blind coding of the 36 rows (a subagent that sees the advice and the outcomes but not this report), if the track record is to be used as a number | S | low; only worth it if someone wants a hit rate |

## 7. FOR MACIEJ TO DECIDE

1. **Night builds on a council majority (proposal A):** should a night session build only what your scope names, and never add or settle a "for Maciej"
   item on a vote? Today's practice, in the files' own words: a majority is enough, and the item is flagged.
2. **The lighter procedure (changes 2-3):** keep "panel of 2-3 by default, a challenge instead of round 2", or go back to seven personas and two rounds?
   The evidence for the change is thin (one or two cases each); the main argument is cost and that it is easy to revert.
3. **The three new personas and `TRACK.md` (changes 8-9):** keep, or remove some?
4. **Feel questions (proposal B):** do you want short Lab scenes to play instead of council predictions for melee / variant questions, knowing it costs
   your time per topic?
5. **A second model for one persona (proposal C):** try it once?

## 8. Handoff

- **Council in this audit:** use the revised README. Panels: P1 methodologist (+ systems if a number needs an economy reading); P2 combat + soulslike, asked
  for facts and for what to measure, not for a prediction of feel; P3 combat + roguelite_fan + systems; P4 systems + progression + casual; P5 wordsmith +
  casual + roguelite_fan; P7 maintainer + producer; P8 methodologist as the challenger of the synthesis. Save raw answers in
  `docs/audit/data/council-P<n>-r<round>-<persona>.md`.
- **A lesson for every later part (from this session's own error):** have the part's central table spot-checked against its sources by one read-only
  subagent before the report is final (one run, about 120k tokens, 3 minutes). Report votes and gates exactly as the files state them; separate "the brief's
  rule" from "the council's advice" and "Maciej's impression" from "a logged run".
- **For P1 (evidence grades):** a number that entered CONFIG as a council median is "guessed", whatever the decision file calls it (unlock gates and prices in
  014, Shade's window and reach and the heal cap per summon in 020, the feat caps in 009). "Target A met" for the Blade is a target written after its data;
  the swing armour's own effect is unmeasured (#122). Nothing above Pact 2 exists for the current Blade.
- **For P3:** Shade (020) has no logged human run since its rework; Binder's aggro rule is Maciej's pick on a bot table; the "zero-net" talent rule is a
  design intent that decision 024's bot pairs already contradict for some talents; Maciej's verdicts on the Maul, Shade and the talents rest on aborted runs
  or impressions (018, "Honest notes").
- **For P4:** Lords III, the Weekly, the goal grid, Feats and everything above Pact 2-4 have no human data (`TEST_BACKLOG`, 18 `[closed-not-played]` items).
  The result card was removed because nobody used it.
- **For P5:** the objection to "Duelist" (three personas in 014; 019 notes the melee variants share no fantasy) and the Ashcaller / Bonecaller / Flarecaster
  cluster are on record.
- **For P7 (process cost):** the council's cost per run is small; the process question is proposal A. `TRACK.md` is a new upkeep item to weigh there.
- **For P8:** questions 1-5 above go into decision 027.
