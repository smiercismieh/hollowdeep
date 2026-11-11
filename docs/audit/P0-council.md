# Audit P0: setup and the council

Session 1, 2026-11-11, local session, commit base 1d72039. No game change.

## 1. Question

Is the audit set up as planned, and is the advisory council (`docs/council/`) worth using in the parts that follow: where did it run, did its advice
survive contact with Maciej and the playtests, what does it cost, what is it missing for this audit, and what should change before P1-P8 use it?

## 2. Method

- Setup: `STATE.md` against `PLAN.md` (parts, topics), `git status`, `git fetch`.
- Council usage: every decision 001-026, the briefs, the night reports, STATUS, KNOWN_ISSUES, PLAYTESTS, TEST_BACKLOG, CHANGELOG, searched for the council
  and read where it ran. Each decision was split into its main recommendations (36 rows) and each row matched with what happened afterwards.
  Data: `docs/audit/data/council-usage.md` (the sources are named per row).
- A verdict is a human one only: Maciej's answer (mostly decision 018) or a logged run. Bot results are not verdicts.
- Persona files checked against the code for stale facts (`src/01_config.js`, line count of `src/*.js`).
- **Could not be measured:** the token cost of a council run (never logged); what the personas actually wrote (no raw answer is in the repo, only the summary
  tables in the decisions and one round-1 summary); whether a recommendation that "held" would have been chosen without the council anyway (no control).
- The split into 36 rows is mine; another reader would cut it differently. Several verdicts rest on one run or one player's impression.

## 3. Findings

### 3.1 Setup

- `STATE.md` matched the plan (9 parts, same topics). Working tree clean; `origin/main` did not move; one unpushed docs commit (1d72039). (git)

### 3.2 Where the council ran (computed from the decisions)

- 12 council runs covering 13 decisions (001-004, 007+008, 009, 011, 014, 015, 017, 020, 026) between 2026-10-15 and 2026-11-07: **122 subagent runs**
  (4 x 5 personas x 1 round, 7 x 7 personas x 2 rounds, 1 x 2 personas x 2 rounds).
- 9 of the 12 ran inside an unattended night session (001-004, 007+008, 009, 014, 020, 026); 8 of those were followed by builds the same night (all but 026).
- Not used, and said so: 010 (Maciej's own decision), 012 (analysis), the 2026-10-22 decision session, night 2026-10-23, the looks decisions 019 / 021 / 025.

### 3.3 What happened to its advice (36 rows; `data/council-usage.md`, section 2)

| Verdict | Count | Examples |
|---|---|---|
| held | 15 | Forge as a smith (001), Volley and Glyphs (002), no weapon XP (009), withdraw Bastion and play the plain Blade first (011), the Maul and no class stats (014), boon-room split and talent format (015), the Bow charge finding (017), HD-077 top three (026) |
| overturned by a human verdict | 8 | Riposte as the Blade variant (002), the result card (004), the Blade leech (007), "Riposte: fix, not replace" (008), Shade's numbers and "no boons on the demon" (014), demon aggro for all foes (020), the hub price target (001) |
| wrong by the session's own check | 2 | 011's unanimous round 1 (stagger Brutes); 015's combo number from the council's harness (-0.1 against offersim's -0.45) |
| overridden by Maciej before a test | 3 | second variants later (008), Embers do not pay for sidegrades (009), talent trees only for played variants (015 / 017) |
| built, never played by a human | 4 | Lords III echoes (003), the Weekly and the goal grid (004), Feats (009) |
| not needed / open | 3 | the flinch + stagger package (011), class names (014), Shade's rework (020) |
| a dropped or dissenting position later held | 3 cases | swing armour and reach, proposed in 007's round 1 and dropped in round 2, are what Maciej chose in 010; Ola's "Riposte is a wall" (002); Marta's melee-only aggro (020) |

Facts behind the patterns (each from the decision file named):
- 007: round 1 was 4 of 7 for a heal-on-hit, round 2 was 7 of 7 for the 1% leech. Maciej removed it after one run ("changes nothing"). Rafał's round-1
  "armour -30% while swinging" and Marta's "range +10" were gone from round 2; decision 010 (no council) built swing armour x0.6 and longer reach, and
  decision 011 records target A as met with them (0 deaths in 8 Blade runs at Pact 0-2).
- 008: 7 of 7 "fix, not replace", gate "parries >= 45%". The next run had 63% parries, 27 damage per room and a death. Decision 011 (computed): 45% of the
  Blade's damage could not be guarded at all, so the gate measured the wrong thing.
- 011: round 1 unanimous on staggering Brutes / Elites; the moderator computed that removing all their damage still left 11.2 per room; all seven moved.
  The file's own caveat: "the move in round 2 came from a moderator's number, not from the personas."
- 014 -> 020: the council's Shade DPS estimate assumed 20% backstabs (the bot: almost never on a boss); "no boons on the demon" was reversed 7 of 7 six days
  later, after Maciej named it as the problem.
- 017: the Bow charge exploit (67.5 paper DPS against the assumed 45) was found by a persona reading the code; confirmed and fixed in 0.97.73.
- 009, brief 020, KNOWN_ISSUES (0.97.49 entry): a council majority was used as the bar for building an item that was Maciej's to decide
  ("the council was unanimous on the first build, so a small version of it was built"; "FOR MACIEJ TO DECIDE gets built without a council majority, and then
  it is flagged"; "the council took it on the night branch").

### 3.4 Cost

- Subagent runs: 14 per topic in the 7 x 2 format; 122 so far (computed).
- Prompt payload per run = persona file (1.5-2.1 KB) + brief (2.1-21.9 KB; the last four full briefs are 8.3-21.9 KB). For brief 017: 14 x 23.6 KB = 330 KB,
  roughly 80k tokens of payload (computed from file sizes; 4 bytes per token is guessed). The harness overhead of each subagent and any code it read are
  **not known** (never logged).
- Wall time: both rounds took 10 minutes on 2026-10-25 (night report; the only timing on record).
- Downstream: the summaries, the round-1 digest and the tables in each decision are written by the session; no figure on record.
- The larger cost is not the run but what was built on it: of the features shaped by a council vote, four are unplayed and two were removed (3.3).
  The night scopes themselves were Maciej's (LOOP_PLAN phases C-F), so the council chose the shape of those builds, not their existence; the Weekly was the
  session's own choice ("time was left") against one persona's "later".

### 3.5 Gaps for this audit

- No lens for names and writing (P5), none for code maintenance (P7), none whose job is to attack the brief and the evidence (P1, P8).
- Five persona files stated the game's numbers as of mid-October as current (code): `combat.md` the Riposte window and "4-5x the Bow's damage";
  `systems.md` "x(1 + 0.1 x level), max 28" (now 0.05 per point, `src/01_config.js:471`); `producer.md` "~14k lines" (18 817 in `src/*.js`), "9 upgrades",
  "4 reward kinds"; `soulslike.md` "85-100% HP: too easy"; `progression.md` the hub total of 7 080 as the whole Ember sink (variant unlocks and talent tiers came later).
- No track record existed: nothing compared advice with outcomes before this report.

## 4. Interpretation

1. **A council vote is not evidence, and unanimity did not predict the outcome.** (confidence: mid; the direction is clear, n is small.) Of the unanimous
   items with a human verdict, eight held and three were overturned (leech, Riposte fix, aggro), one was wrong by computation, two were overridden. The
   personas are one model reading one brief; decisions 011, 014 and 020 already say so in a caveat, but the builds did not wait for it.
2. **It fails on one kind of question: how something will play.** (high for the pattern, mid for its cause.) Six of the eight overturned rows are melee or
   variant feel. The personas cannot play, the briefs had one or two human runs, and the bot dodges too well to stand in. It holds on "do not build", "measure
   first", structure, readability judged from real frames, and on facts a persona verified in code.
3. **The old round 2 produced agreement, not information.** (mid; three cases.) "Read the others, then agree / hold / compromise" moved 007 to unanimity on
   the lever that failed and removed the two ideas that later worked. The one round 2 that added something (011) did so because the moderator brought a number.
4. **The council's best outputs were reviews, not votes.** (high.) The Bow charge, the RNG-stream condition for the Weekly, the cost-of-building grep: each is
   one reviewer with a lens and access to the code. Seven votes on a guessed number (a price, a multiplier, a window) produced a guessed number with a
   majority attached; the medians were then written into CONFIG.
5. **Used as a licence, it moved decisions away from Maciej at night.** (high that it happened; low on how much it cost, since his night scopes asked for builds.)
   This is the part of the cost worth a decision.
6. **Whether the council paid for itself overall cannot be shown.** (low.) Without a control there is no telling which of the 15 held rows the session would
   have reached alone. The honest reading: it is cheap to run, useful as a structured review, and was over-trusted as a decision procedure.

## 5. Changes applied to `docs/council/` (P0 may improve the council; each with its reason)

| # | Change | Reason (evidence) | How to undo |
|---|---|---|---|
| 1 | README: "What it is, and what it is not": a vote is not evidence or a decision; good for / weak for / not for | interpretation 1, 2 | delete the section |
| 2 | README: **panel of 2-3 personas is the default**; the full seven only for a topic crossing three or more lenses | 026 ran with two personas (4 runs against 14) and its result held; the plan asked for a lighter procedure; value came from single lenses (interpretation 4) | one paragraph |
| 3 | README: **the old round 2 is replaced by a challenge**: the moderator checks the checkable claims; a second round only if a claim was refuted or a real conflict is left; nobody moves because others disagree | interpretation 3 (007, 011) | one paragraph |
| 4 | README: round 1 adds "what observation would prove me wrong"; personas may read code and logs; every number tagged | 017's finding came from reading code; 008's gate | one line |
| 5 | README: minority proposals are kept in the decision as alternatives with the measurement that would pick between them; numbers from votes are tagged "guessed (council)"; a gate must measure the outcome, not a proxy | 007 (dropped ideas), 014 (the 74 DPS), 008 (parry rate) | one paragraph |
| 6 | README: the brief describes at least two options and names no favourite | 011: all seven anchored on the brief's cheapest lever | one line |
| 7 | README: raw answers are saved per persona and round | none exist today; a vote cannot be re-read (method limit above) | one line |
| 8 | New `TRACK.md`: one line per piece of advice when a human verdict arrives; seeded with a pointer to this audit's 36 rows | no track record existed (3.5) | delete the file |
| 9 | New personas `wordsmith.md` (names, texts), `maintainer.md` (code), `methodologist.md` (brief and evidence; challenges the framing, does not vote on design) | gaps 3.5; the plan named the first two; the third answers interpretation 1 and 3 | delete the files and the table rows |
| 10 | `combat.md`, `systems.md`, `producer.md`, `soulslike.md`, `progression.md`: the "Looks at in Hollowdeep" paragraph now holds the lens and points to the brief and the code for numbers | stale facts (3.5); a persona that opens with an old number anchors on it | `git checkout 1d72039 -- docs/council/<file>` |

Not changed: the seven play personas' character, values and voice; the constraints; `casual.md` and `roguelite_fan.md` (no stale facts found).
Limits of these changes: the new personas are still the same model, so the methodologist reduces shared framing but cannot remove shared blind spots;
a panel sees fewer lenses and can miss a cross-lens problem; `TRACK.md` is one more file to keep (a line per verdict).

## 6. Proposals (not applied)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | Night sessions stop treating a council majority as a reason to build an item that is FOR MACIEJ TO DECIDE: they build what the night scope names and bring the rest as a question (with a prototype where it is a feel question) | S (a line in the night skill and CLAUDE.md) | low; fewer builds per night |
| B | For play-feel questions, replace the council with a fixed Lab scene Maciej plays for a few minutes per option (decision 011 already proposed the scene) | M (scene + export per topic) | mid: needs his time, which is the scarce resource (018: "I cannot do that many runs") |
| C | Run one persona of each panel on a different model (the Agent tool takes a model) to test whether answers differ in substance | S (one trial on the next topic) | low; may show no difference |
| D | Drop the full seven-persona format altogether | S | mid: loses the cross-lens view for new systems |

## 7. FOR MACIEJ TO DECIDE

1. **Night builds on a council majority (proposal A):** should a night session build only what your scope names, and never add or settle a "for Maciej"
   item on a vote? Today's practice: a majority is enough, and the item is flagged.
2. **The lighter procedure (changes 2-3):** keep "panel of 2-3 by default, challenge instead of round 2", or go back to seven personas and two rounds?
3. **The three new personas and `TRACK.md` (changes 8-9):** keep, or remove some?
4. **Feel questions (proposal B):** do you want short Lab scenes to play instead of council predictions for melee / variant questions, knowing it costs
   your time per topic?
5. **A second model for one persona (proposal C):** try it once?

## 8. Handoff

- **Council in this audit:** use the revised README. Panels: P1 methodologist (+ systems if a number needs an economy reading); P2 combat + soulslike, asked
  for facts and for what to measure, not for a prediction of feel; P3 combat + roguelite_fan + systems; P4 systems + progression + casual; P5 wordsmith +
  casual + roguelite_fan; P7 maintainer + producer; P8 methodologist as the challenger of the synthesis. Save raw answers in
  `docs/audit/data/council-P<n>-r<round>-<persona>.md`.
- **For P1 (evidence grades):** a number that entered CONFIG as a council median is "guessed", whatever the decision file calls it (unlock gates and prices in
  014, Shade's window and reach and the heal cap per summon in 020, the feat caps in 009).
- **For P3:** Shade (020) has no logged human run since its rework; Binder's aggro rule is Maciej's pick against a bot result; the "zero-net" talent rule is a
  design intent that decision 024's bot pairs already contradict for some talents.
- **For P4:** Lords III, the Weekly, the goal grid, Feats and everything above Pact 2-4 have no human data (`TEST_BACKLOG`, 18 `[closed-not-played]` items).
  The result card was removed because nobody used it.
- **For P5:** the objection to "Duelist" (three personas in 014, confirmed by 019) and the Ashcaller / Bonecaller / Flarecaster cluster are on record.
- **For P7 (process cost):** the council's cost is small per run; the process question is proposal A. `TRACK.md` is a new upkeep item to weigh there.
- **For P8:** questions 1-5 above go into decision 027.
