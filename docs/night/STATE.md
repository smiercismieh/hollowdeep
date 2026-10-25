# Night 2026-10-25: working state

**NIGHT DONE (07:31Z):** every step finished; the checkpoint note and the final summary were sent together; heartbeats 9-13 deleted. Delete this file at the merge.

- Branch: `night/2026-10-25` from `origin/main` 72ecf003 (v0.97.63 + docs).
- Start: 2026-10-24T22:38Z (00:38 Warsaw). Budget: 12 h wall clock, ends 2026-10-25T10:38Z (12:38 Warsaw).
- **Checkpoint 07:30Z (09:30 Warsaw):** build with class layer + hub + unlocks + both melee variants (a, b), ALL PASSED, full docs;
  then SendUserMessage (Polish): what is in it, how to play the new variants, commit hash, `git merge --ff-only` command.
  If a/b are not ready: say what is ready and what is missing.
- heartbeat_handled: 8
- Heartbeat ids (send_later, k = 1..13, due start + k h, 23:38Z ... 11:38Z): trig_01GLwFRNpBUk1Gwm3Vggwxwj, trig_013NP9DgmSBqeCzknSBWBtJz, trig_01M5gg689DVLoQkPBuhNuszB,
  trig_01Gu86njxmFTeC4WHmMjVbnS, trig_013Ca2UEsAFytiFZK3J9ZSFR, trig_0189pJq5rGneeGWzH7TcRAq1, trig_01ESi7GAwWo3KtvecKEh4QHF, trig_01VMJDVTHyvDi3P5bNfzf8aQ,
  trig_01TMjFSmLoigJbgDDrLeKE65, trig_01JVvsVbAagj43iEqSYfyMVk, trig_01WAiNaAxv1xEJSsgZ1v3Nnr (11), trig_01FBGGgAKdTtZCArF5N1Pzm8 (12), trig_01AxHnGExh5j63wmutHqt7QS (13).
  (11-13 hit a creation rate limit first and were retried a minute later.)

## Plan (Maciej's prompt, 2026-10-25)

Topic: classes and weapon variants. Cards: new HD-044 "Klasy i warianty: struktura" (doing, this session creates it), HD-045
"Drzewko talentów per wariant" (inbox, card only). Related: HD-029, HD-017, HD-019, HD-020, HD-021, HD-022, HD-023, HD-007.
Numbers HD-044..HD-049 belong to this session (the parallel D3 chat uses HD-011 and HD-050+).

Maciej's decisions (record as decision 014):
1. Three classes, ids melee / ranged / magic (= Blade / Bow / Staff). Display names: propose 2-3 sets (class + weapon), he picks; stable ids in code, names in CONFIG.
2. Hub: pick one of 3 classes, then one of 3 variants (base + 2). Prepare for a per-variant talent tree (per-variant progress in data, room in the layout), do NOT build it.
   Functional screen from existing UI parts; final look later from prototypes. Buttons on the floor, button test in regression.
3. Class stats (base HP, move speed, ...): analyse with data (logs, bot) and the council. Majority for -> SEPARATE, LAST build of the night, CONFIG switch,
   easy to undo (moves PACT0_BASE and week.ruleset, describe it). Else a proposal + Lab switch. Visual class distinction: just enough to tell apart.
4. Third variants unfrozen (decision 011 q7). Each: build, test, conclusions. Order and limits (max ~2 h each; if a concept fails, stop, describe, move on):
   a) Melee rogue (HD-020: two daggers, short vanish, multiplier from stealth / from behind). Must work in crowds and vs projectiles (lesson of Riposte/Bastion).
      Vanish is not an easy mode (readable enemy reaction, ranged attacks stay fair).
   b) Melee second missing variant: 3 concepts filling a gap neither base Blade nor rogue covers; council picks one; build.
   c) Magic summoner (HD-022: Special summons a demon fighting beside you for a while). New ally AI system; v1 simple
      (targeting, no player block, kills count as yours?, boons, boss parts, src in log, G.rng, side art PROFILE_ART, regression test).
   d) Ranged arrow rain (HD-021: delayed AoE Special at a marked spot).
5. Boons: check each boon x new variant pair; fix copy where it does not fit (CARD_TEXT + desc, "card texts" test); list senseless pairs in HD-023, no rebuild.
6. Unlocks: Pact threshold + Embers (e.g. a Pact 3 win opens a variant, then it costs Embers). Propose thresholds and prices (computed / guessed, link HD-007),
   build in CONFIG. Already unlocked variants (Volley, Glyphs) stay unlocked; no saveVersion reset.
7. Morning: Maciej must play every new variant without grinding unlocks, and his runs must log the variant id. Choose a way (Lab or a clearly described
   test switch that cannot reach the game after merge); describe it in the 09:30 note and the report.

Order: Step 0 -> one shared brief 014 for the council (classes, names, stats, hub, unlocks, 3 concepts for the 2nd melee variant, rogue rules)
-> build: class layer + hub + unlocks (plain game unchanged) -> a) -> b) -> [checkpoint 09:30] -> c) -> d) -> maybe class-stats build -> report.
Each build a separate commit 0.97.64+, ALL PASSED, full docs; G.variant null = base game bit for bit (Pact 0 replay).

Do NOT touch (parallel D3 chat on d3/2026-10-25): tools/botbatch.js, tools/meleesum.py, docs/decisions/012-*. Bot runs with a new variant: copy the
script to the scratchpad. Nothing on main, no Project doc changes, no tags.

Report: Polish in chat, English in docs/night/2026-10-25.md: what was built, council decisions with votes, FOR MACIEJ TO DECIDE (class names, stats,
unlock thresholds and prices, summoner rules), what to test and in which order, known issues, uncertain, heartbeat log, merge / undo, last hash.
Send dist/hollowdeep.html and dist/hollowdeep-wiki.html (at the checkpoint and at the end). Update board cards (HD-044, HD-045, notes on HD-017/019/020/021/022/023/029/007).

## Done

- Step 0: branch, STATE.md, heartbeats, tasks, npm install, baseline regression ALL PASSED (87 checks, ~6 min).
- Brief 014 written (`docs/decisions/briefs/014-classes-and-variants.md`); council round 1 launched 22:50Z.

- Council done (2 rounds, scratchpad answers summarised in decision 014). Decision 014 written.
- Build 0.97.64: classes + class panel + unlocks (Pact + Embers) + `?unlock=all`, ALL PASSED (88 checks).
- Build 0.97.65: Shade (rogue), ALL PASSED (89 checks). Bot (react 0.25, P0, seeds 101-103): Shade 1/3 wins vs base Blade 3/3, slower (hint only).

- Build 0.97.66: the Maul, ALL PASSED (90 checks). Bot: Maul 2/3 wins, 17-20 min (base Blade 3/3, 15 min).

- Build 0.97.67: Binder (summoner), ALL PASSED (91 checks). Bot: Binder 0/3 (all at the Thornmother) vs base Staff 2/3.

- Build 0.97.68: Downpour (rain), ALL PASSED (92 checks). Bot: rain 1/3, base Bow 1/3.

- Build 0.97.69: class stats as a Lab-only proposal, ALL PASSED (93 checks).

- Build 0.97.70: Shade daggers 12 -> 15 after the god-mode boss check, ALL PASSED. Report updated (boss times per variant). Board: meta 0.97.70, HD-020 note.

## Next

1. Report written (`docs/night/2026-10-25.md`); board cards updated (HD-044 playtest, HD-020/021/022/029 playtest, HD-017 decide, notes on 007/019/023, meta 0.97.69).
2. At 07:30Z: checkpoint note (SendUserMessage, Polish) + SendUserFile dist/hollowdeep.html and dist/hollowdeep-wiki.html; then the final summary,
   mark the night done here, delete heartbeats 9-13 and the checkpoint reminder if unused. checkpoint_sent: yes (07:31Z, with the final summary)
3. If time is left before 07:30Z: nothing else is in scope; do not start new systems.

## Heartbeats

| k | due (UTC) | arrived | action |
|---|-----------|---------|--------|
| 1 | 23:38 | 03:38 (with 2-5) | stall 23:37-03:38 (session idle ~4 h, cause not visible; likely the usage limit): continued |
| 2 | 00:38 | 03:38 | ignored duplicate (handled by the resume) |
| 3 | 01:38 | 03:38 | ignored duplicate |
| 4 | 02:38 | 03:38 | ignored duplicate |
| 5 | 03:38 | 03:38 | nudge: resumed from the Next list (step 5, class stats) |
| 6 | 04:38 | 04:38 | on time; nothing left in scope, waiting for the 07:30Z checkpoint |
| 7 | 05:38 | 05:38 | on time; waiting for the 07:30Z checkpoint |
| 8 | 06:38 | 06:38 | on time; waiting for the 07:30Z checkpoint |
