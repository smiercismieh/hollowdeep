# Decision 027b: decision pack for decision 027 (31 open questions)

Night 2026-11-18b, analysis only (no game change). Decision 027 (`docs/decisions/027-audit-2026-11.md`) has 36 questions; Q6, Q9, Q13, Q15 (measure
first) and Q33 were answered on 2026-11-18, so 31 are open. This file is a synthesis by one session, **no council**; every recommendation is a
proposal and stays FOR MACIEJ TO DECIDE. A `spot-check` agent read the facts below against their sources (result at the end).
Sources: the audit parts `docs/audit/P0`-`P7`, `P8-synthesis.md`, the KNOWN_ISSUES triage proposal of 2026-11-18, the code (file:line given).

**How to answer in about 15 minutes:** read "The fast answer" (one screen). Bundles A-C are recommendations that keep today's direction; each is
one "yes" or a list of exceptions. Only the single questions (section D) need a pick, and for those tonight's three brainstorm files give the options.

**If wrong** (the cost of a wrong answer):
- **R** = cheap to reverse: a line of text, a rule, a doc, or a CONFIG switch; the plain game (Pact 0) does not move.
- **R+** = reversible, but it changes the plain game: one build each way, `PACT0_BASE` and the Weekly ruleset move. Several R+ changes batched into one
  build move `PACT0_BASE` once.
- **E** = expensive: sessions to build and sessions to unwind (a new mechanic, renames across the game and its docs), or it steers later work in a way
  that is hard to take back.

## The fast answer

| Bundle | Questions | "Yes" means | If wrong |
|---|---|---|---|
| **A. Process and evidence rules** | Q1, Q2, Q3, Q4, Q5, Q7, Q10, Q11, Q12, Q17, Q34, Q35, Q36 | the council advises and never decides; the lighter council stays; rules for bot claims, provenance and new attacks are written down; KNOWN_ISSUES is trimmed by the 2026-11-18 proposal; one record per build; the board's `value` field goes | R (all 13) |
| **B. After the run list** | Q8, Q14, Q16, Q20 | nothing is built before your `docs/RUN_LIST.md` runs; then the riposte lever and the court cap are decided together (one build, one `PACT0_BASE` move), the riposte sound is weighed in the same choice, and the balance phase follows the order in Q14 | R / R+ |
| **C. Keep today's game** | Q18, Q19, Q22 | the elite ring stays as it is; the danger reds become one token when HD-070 starts; one boon pool for all variants | R / R+ |
| **D. Single questions** | Q21 + Q23 (variants), Q24 + Q25 (Embers and the Pact top), Q26 (biome 1 opening), Q27-Q32 (names) | each has a recommendation below, taken from tonight's brainstorms (`029-variant-identity.md`, `028-embers-and-pact-top.md`, `030-names.md`); "D as recommended" accepts all of them | R to E |

A full answer can be one line, for example: *"027b: A, B, C, D as recommended"*, or *"A yes except Q36; B yes; C yes; D: Q21 as recommended, Q24 keep the
door, names set A, direction up"*. One question needs an answer of its own: **do you skip hub upgrades on purpose?** (028, it changes how the economy
data reads).

## A. Process and evidence rules (13 questions, all R)

**Q1. Night builds on a council majority.** The night skill says "build what has a majority" while CLAUDE.md says FOR MACIEJ items are proposed, not
built; audit P0 found council consent written down as a licence to build at night (P0 4.5).
**Recommended: yes**, a night builds only what its scope names (plus clear bugs); a majority yields a proposal. Edit: the night skill's council
paragraph and one line of `docs/council/README.md`. Tonight's scope already works this way. **Depends on:** nothing. **Makes** Q2 and Q3 low-stakes
(the council then never decides anything).

**Q2. The lighter council** (a panel of 2-3 personas, a challenge instead of round 2). The evidence for it is thin (one or two cases each, P0 5); the
case is cost: a full council in two rounds is 14 persona runs, a panel with a challenge 3-5 (computed).
**Recommended: keep.** Tonight's topics 2-4 run it, so the night report adds three cases to judge it by.

**Q3. The three support personas** (wordsmith, maintainer, methodologist) **and `docs/council/TRACK.md`**.
**Recommended: keep all.** They join a panel only when the topic is theirs; the wordsmith runs tonight on the names.

**Q4. Short Lab scenes instead of council predictions for feel questions.** Feel is where the council failed three times running (P0 4.2), and
you agreed to a fixed run list (Q9).
**Recommended: yes, with a limit:** only when a feel question blocks a build, at most one scene per topic, about 10 minutes of your play, started
from the Lab's existing stage start (a new screen would need a mockup and a prototype first). The King drill (RUN_LIST item 4) is the first case.
**If wrong:** R (your time).

**Q5. One persona on a different model, once.**
**Recommended: yes, once,** on a topic whose claims can be checked, so the challenge can count refuted claims per model. Expect n = 1 to be hard
to read: only a difference in substance would matter. **If wrong:** one extra agent run.

**Q7. A written minimum for bot claims** (P1 5.B-C: name the metric, n per side and an interval; clear time first; no win rate under 200 runs a
side; a flagged result is rerun on fresh seeds with its own new base before it gets a name).
**Recommended: yes**, into `docs/rules/tools-and-logs.md`. **Makes possible:** Q8, Q11, Q14 and Q22's check (all of them quote bot numbers).

**Q10. Reword the win columns of KNOWN_ISSUES #150, #153, #154 as unreadable (n = 3).**
**Recommended: yes.** It is the "reword" group of the triage proposal, so it is done in Q35's pass. **Depends on:** Q35.

**Q11. Rerun decision 024's defence verdicts before the talent cards HD-066-069.** A +0.4% placebo produced +20 pp at 60 seeds once (P1 3.5).
**Recommended: yes**, on 40+ fresh seeds with fresh "none" rows, before HD-066-069 are acted on; Lance needs no rerun (tight interval, computed
cause, P1 4.4). Machine time only. **Depends on:** Q7.

**Q12. A provenance word in CONFIG comments** (`human 0.97.xx`, `bot n=60 clear`, `calc`, `guessed`).
**Recommended: yes, for new and changed numbers only;** no pass over old numbers (`docs/audit/data/p1-config-evidence.md` already grades them).
**Feeds:** Q14 (the balance phase starts from that grade sheet).

**Q17. A response budget for new attacks** (tell minus latency minus time to safety; lower for a certain follow-up or a chosen punish, higher for an
unannounced or two-answer threat; P2 6.3).
**Recommended: yes,** as a rule for new attacks in `docs/rules/foes-bosses.md`, the latency term tagged guessed until it is measured once (P2 5.G:
about 10 minutes with a 240 fps phone video). No retro-fit of old attacks beyond what P2 flagged.

**Q34. Records per build** (eight places today: P7 3.3).
**Recommended:** one JSON record per build generates the CHANGELOG entry, the patchnotes file and its README row, the STATUS version line and the
TEST_BACKLOG items (a script in `tools/`); patchnotes stay as your reading copy. Also cap the STATUS version line at the last three builds (today
lines 5-6 of `docs/STATUS.md` repeat every build back to 0.97.58, about 4 KB).

**Q35. Close old L rows of KNOWN_ISSUES in batches unless reconfirmed.**
**Recommended: yes:** apply the 2026-11-18 proposal (`docs/audit/KI-triage-2026-11-18.md`: 136 open rows -> about 44 open defect rows and one
"Balance inputs" table of 22) in one docs session, then close L rows older than about 30 builds unless reconfirmed. Closed rows stay in git and in
the file's Fixed section. **Includes** Q10.

**Q36. The board's `value` field.** Empty on every card: 85 of 85 at the audit; on 2026-11-18b none of the board's cards has a value (query, computed).
**Recommended: retire it** and keep the order in `order` plus the decisions. Alternative if you want a priority signal: fill it only on `decide`
and `ready` cards (about 10 today).

## B. After the run list (4 questions)

**Q8. The ranged bot's Thornmother root dodge (HD-050).** The ranged bot dies at the Thornmother in most runs, so its win rate and score measure one
boss (P1 4.3).
**Recommended: not now.** The bot work Q14 proposes (clear time at 60 seeds, `combosim.js` on bosses) does not need the ranged bot to survive the
Thornmother. Revisit only if a balance item needs ranged boss times or win rates. **If wrong:** R (a session later). Any bot rule change shifts every
later bot number, so keep the old rule selectable. **Depends on:** Q14, Q7.

**Q14. Where the balance phase starts.** Weakest evidence first (augments and boon effects, talents, King and court, the Pact ladder: P1 risk rows
1-4) or the boss time curve, which has the most human data (row 7)?
**Recommended: neither alone; in this order:** (1) your run list, which also brings the boss-time curve's missing data (RUN_LIST item 1, #44);
(2) bot ranking of risk rows 1-2 (augments / boon effects with `combosim.js` on two bosses, talents per tier at 60 seeds of clear time): machine
time, after Q7 and Q11; (3) the King and the court, once Q15's lever is picked from the riposte rows; (4) the Pact ladder, once Q24 / Q25 say
what its top gives. Written out step by step in `briefs/032-balance-phase-plan.md` (prepared tonight). **If wrong:** R, but it steers several sessions.
**Depends on:** Q7, Q11, Q12, Q15, Q25.

**Q16. Court ripostes outside the two-attacker cap: intended or a bug?** Code: a parry starts `riposte_w` with no `courtTurnFree` check
(`src/11e_enemies_court.js:56`), while the riposte states count against the other knights' cap (`:11`); the cap's own comment says "at most `max`
of them winding up or striking at once" (`:12`).
**Recommended: a bug** by the cap's own definition, **fixed together with Q15's lever** in one build (one `PACT0_BASE` move), after the riposte rows
(0.97.91 logs court ripostes, 0.97.93's `ov` counts overlapping telegraphs) show how often it happens. The whole lever menu for Q15 / Q16 / Q20, with
what each changes and which pattern in the rows points at it, is prepared in `briefs/031-riposte-levers.md`. **If wrong:** R+ (the court gets a little easier).
**Depends on:** Q15.

**Q20. A riposte wind-up sound of its own** (today the parry's 'block' is the cue; P6 3.3). Fact: the game's sounds draw from `Math.random`, not
`G.rng` (`src/04_audio.js:17, 47, 79`), and play no part in the simulation, so a sound-only change leaves the plain game identical
(no `PACT0_BASE` move).
**Recommended: add it to the menu for Q15's lever** after the run list (it is audit P6's proposal B, not one of P2's three levers, and P6 itself says
"measure, then decide"): if the riposte rows show many hits with a late dash or none, a distinct wind-up sound is the only option that changes no
timing. It moves no `PACT0_BASE`, so it can ship with the lever or on its own. **If wrong:** R. **Depends on:** Q15.

## C. Keep today's game (3 questions)

**Q18. The elite ring outruns the player (280 vs 260 px/s).** Code: the ring grows from r 90 to 360 at 280 px/s (`src/01_config.js:78`), the
player walks at 260 (`:16`); the slam's tell is 0.8 s; 19 of 100 elite slams hit humans, nearly all through the ring (P2 3.3, log). Computed
(straight walk directly away, no walls or foes in the way): the ring gains only 20 px/s on a walking player, so it catches one who is already
walking away at the slam only from about 110 px or closer (about 130 px counting half the ring's 16 px band and a 12 px hurt radius, guessed);
the 0.8 s tell is worth about 208 px of walking. The ring punishes standing
still or late moves, not walking out early.
**Recommended: intended, no change.** **If wrong:** R+ (one CONFIG number).

**Q19. One token for the "danger" reds.** Four of the five reds are within a few steps of each other (#ff2d55, #ff3c5f, #ff3d6e, #ff3c6e);
#ff5a78 is lighter (P6 3.1).
**Recommended: yes, one token,** applied when HD-070 (design system) starts, not as its own build: a visible colour change goes through a mockup,
a prototype and a build (CLAUDE.md). The mockup also shows whether #ff5a78 means something else. **If wrong:** R (drawing only).

**Q22. One boon pool with a value spread of about 5x by variant, or boons priced per variant?** (Cinder Burst is worth about +15% DPS to Glyphs
and +3% to Shade: bot mix, P3 3.5.)
**Recommended: keep one pool.** The spread is a source of build variety, and per-variant pricing doubles the surface to balance while human data
is thin. Run the 60-seed bot check of the four extreme pairs (P3 5.A) in step (2) of Q14 and reopen only if a pair is an outlier on clear time.
**If wrong:** R. **Depends on:** Q21 (an LMB of its own changes the attack / Special mix that sets the spread), Q7.

## D. Single questions (pick)

Tonight's three brainstorm files carry the options; their recommendations are copied here (each file's section "Recommendation for the pack").

**Q21. Downpour, Glyphs, Binder: the base weapon plus a new RMB, or an LMB of their own?** Three of nine variants differ from their base only by the
RMB (P3 3.2); Glyphs is the bot's strongest Occultist (+16% room DPS over the Staff) and Binder its weakest (-28%); nobody has played the reworked Binder.
**Recommended (`029-variant-identity.md`, panel of 3):** Glyphs keeps the Staff's bolts (3 of 3: its RMB is already its main damage); Binder gets
**Chain lash** (a mid-range chain whip that drags foes in and earns Charge: the missing risky-range verb), 3 of 3, but only after one human run of today's
Binder and a 3-minute Lab scene; Downpour gets interplay, **arrows shot through your own rain become storm arrows** (2 of 3), with Squall (a short-range
fan) as the fallback if a Lab count shows players rarely shoot through the rain. **If wrong** (built, then undone): E (M or L per variant; the variant's
tier I talents are redone with it). **Depends on:** Q23, Q30. **Moves:** Q22.

**Q23. Should a future variant fill the missing guard / mobility / risky-ranged verb, and is the Bastion's return on the table?** No variant has a
guard, a mobility verb or a ranged risk (P3 3.3). The Bastion was withdrawn 7 of 7 in decision 011 (a shield meets at best the 55% of damage that can be
guarded; 68% of its room damage came from body blasts).
**Recommended (029, 3 of 3):** risky range first, through Binder's Chain lash; the guard verb goes to HD-028's fourth weapon (a dodge-counter or a
buckler parry, reusing the Bastion's perfect-guard code); mobility later; **the Bastion stays withdrawn.** **If wrong:** R (a direction).

**Q24. The Ember door: keep, make it worth taking, or remove it once Embers have nothing to buy** (taken on 24 of 407 offers, 6%; P4 3.4) **and Q25.
talent tier III at Pact 8 with each variant** (you set the gates on 2026-10-25).
**Recommended (`028-embers-and-pact-top.md`, panel of 3):** Q24: the Ember door turns into a **Shards door** once your bank could buy everything open
right now (3 of 3; numbers guessed), plus **a mark for a Lords III win** on its record (#95). Data behind it: Michał took the Ember door on 18% of offers
before his hub buyout and 6% after; you take it on 4-6% and buy no hub upgrades at all. Q25: **keep it** (2 of 3) until someone has a second Pact 8 win;
a class-wide route (a Pact 8 win with any variant of the class) is the prepared fallback. **First a question back to you:** do you skip hub upgrades on
purpose, to test the plain game? **If wrong:** R (a CONFIG switch; the Pact 0 replay runs on a fresh save and does not move). **Depends on:** each other,
HD-006 / HD-010.

**Q26. Biome 1 chamber 1 repeats its foe types in three runs of four** (76% of human run pairs share the set, 3 distinct sets in 72 runs; P4 3.5).
The cause is in CONFIG: only three foe types are unlocked in chamber 1 (husk, swarmer, bonecaller; `CONFIG.biomes[0].unlockChamber`), and biome 4
chamber 1 has two (oathknight, adept).
**Recommended: widen it, keeping its threat budget** (options in `briefs/033-biome1-opening.md`: letting the Hexer take the shooter's place drops
"two runs share the set" from ~74% to ~45%, one Brute allowed to ~27%, both ~17%, in a model of the wave code; keep the first run's first room as
today), shipped in the same build as another
plain-game change (Q15 / Q16) so `PACT0_BASE` moves once. It is your call whether the calm, repeated opening is intended. **If wrong:** R+.

**Q27-Q32. Names:** Q27 Ember (fire family) vs Embers (currency); Q28 the Hades set Boon / Pact / Codex / Deadline; Q29 the Staff's meter (Charge has
five meanings); Q30 the variant scheme (by style or by the object in hand); Q31 the Warden's two names; Q32 Whetstone, Wraith, the direction words
(the title climbs out, the button says Descend) and the one-word-per-state pass.
**Recommended (`030-names.md`, wordsmith + casual):** take the four picks both personas agree on, whatever the set: **rename the fire family (Blaze), keep
Embers; the Staff's meter becomes Focus; "The Warden" everywhere** (it is already the biome's `bossName`, and it drops one "Hollow"; this replaces this
pack's first draft, which said "The Hollow Warden"); **variants named by the object in hand.** Then a set: **C, minimal** (keep Pact, Boon, Codex; Deadline
becomes Guttering or Burnout), unless Hades distance matters to you, then **A, Torch** (Murk for the ladder, Gift, Annals). Rejected by tonight's web check:
Vow (Hades II's difficulty modifiers), Burden (Rogue Legacy 2's), Tallow (a currency in Tainted Grail: Conquest), Peril (Wildermyth's difficulty). The
direction (Q32) is a real question: up (Rise) or down (Descend), or both if the hub sits above the Crypt (one hub line). **If wrong:** R per word, E for a
whole set (texts, the Codex, Feats and records labels, docs; ids stay).

## How the questions depend on each other

- **Q7** comes before every bot-based step: Q8, Q11, Q14, Q22's check.
- **Q15's lever** (after the run list) is one build with **Q16**; **Q20** (sound only, no `PACT0_BASE` move) is weighed in the same choice.
- **Q21** and **Q23** set **Q30** (naming by verb exposes the variants that do little of their own) and change **Q22**'s spread.
- **Q24** and **Q25** go together, and touch **Q27** (if the currency gets a new job, its name matters more) and **Q28** (the ladder's name).
- **Q35** includes **Q10**; **Q34** gets simpler after **Q35**.
- **Plain-game moves** (R+): Q16, Q26, and Q18 / Q24 only if they change. Batch them into one build, so `PACT0_BASE` and the Weekly ruleset move once.
- **Q14** waits for Q7, Q11, Q12, Q15 and Q25.

## Spot-check

A `spot-check` agent (Sonnet; read-only) checked the pack against the sources on 2026-11-18 ~22:35 UTC. Held: coverage (each of the 31 questions once,
no meaning changed), 17 facts in A, 8 in B, 10 in C, 17 in D, 9 dependencies, both computed claims (Q2: 14 vs 3-5 runs; Q18 recomputed from the ring's
hit test `|dist - r| < thick / 2 + hurtRadius`, `src/12_projectiles.js:113`: ~110 px, ~130 px with the band, 208 px of walking; the player's finite
acceleration makes the real distance slightly larger) and the sound / replay claim (the Pact 0 replay compares a string built from G state, the player
and the foes, `tests/regression.js` ~1830-1850). Fixed after it: Q20 called the sound "first on Q15's lever menu" (it is P6's proposal, not one of
P2's levers); Q34's STATUS line reference (lines 5-6); Q21's extra Binder / Downpour runs are marked as this pack's addition; Q24 and Q29 now carry
027's full wording. Noted: the audit parts count 134 open KNOWN_ISSUES rows, the 2026-11-18 triage 136 (two rows added in between). Not checkable by
the agent: the board query of Q36 (no board access; this session ran it) and the files 028-030, written later tonight.
