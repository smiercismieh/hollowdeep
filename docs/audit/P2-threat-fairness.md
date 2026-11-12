# Audit P2: threat fairness (topic 5)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-11 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code` (file:line), `computed` (script in `tools/audit/`), `log` (human exports, n given), `research` (cited), `guessed`.

## 1. Question

For every foe and boss attack: how long is its tell, how long is the window to answer it, what avoids it, and how does that compare with what a human
can react to? Which attacks are below a fairness bar, and where do two fair attacks become unfair together? The bot's survival is not evidence (plan).

## 2. Method

- `tools/audit/p2_attacks.py` -> `data/p2-attacks.md`: 59 attacks (6 biome-1 foes, 6 Warden, 4 biome-2 foes, 9 Kiln, 5 biome-3 foes, 7 Thornmother,
  9 court foes + sunshaft, 9 King, 3 Pact) with numbers read from CONFIG through node. Columns: **tell** = first visible cue to damage (wind-up; for lunges
  and lobs the travel or flight is added, because damage lands after it); phase 3 of a boss divides wind-ups by `phase3Speed` (`bossT`,
  `src/11b_boss_warden.js:14`, used by all four bosses' modules); **window** = for aimed attacks, the time left after the aim locks (lock part + travel at a
  typical distance); area; the avoid; the human hit share. Formulas are in the script header; they are arithmetic on CONFIG, not measured frames.
- `tools/audit/p2_tells_human.py` -> `data/p2-tells-human.md`: the calibration log (`src/07g_calib.js`, from 0.97.56) in every human export that has it:
  19 runs (Maciej 13 on 0.97.57-0.97.73, Michał 6 on 0.97.74; Pact 0-4): per telegraph key, count / in range / dodged / hit; damage by source; tell-to-hit
  histogram. Per boss fight and per player (computed inline, numbers in 3.4).
- Code reads where the table needed a mechanism: the King's guard and riposte (`src/16r_boss_king.js:62-67, 104-108, 137-141, 281-302`), the elite's ring
  (`src/11_enemies.js:451-455`), concurrency caps (`src/11e_enemies_court.js:80, 163, 222`, `src/11_enemies.js:340`, `src/13_chambers.js:4`, `CONFIG.biomes[].rangedCap`).
- Reaction-time references: web search (research), 3.1.
- Panel (plan: combat, soulslike): `data/p2-brief.md`, answers `data/council-P2-r1-combat.md`, `data/council-P2-r1-soulslike.md`, challenge in 3.6.
  Both personas ran as general-purpose subagents on Opus with the `council-persona` rules in the prompt (the custom agent types are not loaded in this cloud
  session).
- **Not done:** telegraph shape and colour per attack (only the area is listed; the drawing code was not read per attack); frames from the real game
  (no screenshot of any telegraph was rendered); the calibration log's own approximations (walking out of reach counts as a dodge; 07g header) were not
  corrected; no audio by ear (a wind-up sound plays for the King's guard and combo, `Sfx.play('windup')`, but loudness and timing were not judged).

## 3. Findings

### 3.1 Reaction-time references (research)

| Reference | What it measured | Number | How solid |
|---|---|---|---|
| Woods et al. 2015, *Factors influencing the latency of simple reaction time*, Frontiers in Human Neuroscience 9:131 | simple visual RT, one expected stimulus, mouse button, ages 18-65 | mean 231 ms (213 ms after hardware correction), SD about 27 ms (n = 1469); 238 ms in a second sample (n = 189); +0.5 ms per year of age | high for the lab floor; a game cue is neither single nor expected |
| Claypool et al., WPI, reaction time of game players (browser study) | simple vs 2- and 3-choice RT, web interface, about 150 players | about 325-350 ms mean simple RT in a browser (skill groups); a second choice +~50%, three choices about x2; self-rated gaming skill: small, mostly not significant effect | mid: web timing adds unmeasured latency; the relative effects are the useful part |
| Input + display latency of this game | browser, 60-240 Hz screens | not measured here: guessed 30-80 ms | guessed |

Bar used in the table (an interpretation, stated so it can be argued with): **R** under 0.35 s cue-to-damage (below a simple RT plus latency for most
people: cannot be answered from the cue alone, needs anticipation), **A** 0.35-0.5 s (reachable when the player expects that attack; a choice between
answers pushes it past the bar), **G** 0.5 s or more. A separate flag **T**: the window after the aim locks is under 0.35 s, so the answer must be timed to
the visible wind-up (a countdown), not reacted to the lock.

### 3.2 The table, in short (`computed`, `data/p2-attacks.md`)

- **R (5 attacks, all follow-ups or punishes):** Oathknight riposte 0.34 s; Champion riposte 0.30 s; King riposte 0.30 s (0.25 s in phase 3); King combo
  cuts 2-5 0.28 s (0.23 s); King lunge spin 0.30 s (0.25 s).
- **A (8):** Swarmer pounce 0.49, Thrall lunge 0.44, Warden stomp 0.50 (0.38 in phase 3), Sporecap death cloud 0.45, Vinelasher bite 0.45, Lancer sweep 0.45,
  Champion cuts (chained, 0.30 s for cut 2 after a 0.48 s opener), King combo opener 0.50 (0.42).
- **T flag (3; a flag, not a class):** Thornmother lash (aim locks 0.2 s before the strike; 0.16 s in phase 3), Champion cut chain (also A), King lunge (lock 0.2 s + travel); the lash and the lunge are class G by cue-to-damage.
- **G:** the other 46 (59 - 5 R - 8 A), including every ranged shot and lob (cue-to-damage 0.8-1.7 s), every ground mark, all Kiln attacks, and every Pact addition
  (Lords echo cue 0.7 s and +0.15 s on the donor's tell; Anointed mortar 1.45 s; volatile death blast 0.9 s).
- Ranged threats (the plan's "fair and readable" constraint): none is R or A. The shortest aimed windows are the Vinelasher vine (lock 0.25 s + 0.20 s
  flight at 216 px: 0.45 s) and the Lancer thrust (0.22 s + about 0.17 s: 0.39 s), both after a 0.85 s visible aim.

### 3.3 Human hit share per attack (`log`, 19 runs, `data/p2-tells-human.md`; walking out of reach counts as a dodge)

| Highest hit share (hits / in-range telegraphs; attacks with at least 20 in range; Elite Gilded 2 / 9 and Champion riposte 1 / 6 left out as too small) | Tell class | Note |
|---|---|---|
| Elite slam (all elite brutes together) 19 / 100 (19%); Slag 8 / 26 (31%) | G (0.8 s) | mean tell-to-hit of the hits 1.1-1.4 s: the hits come from the **ring** after the slam, not the slam (`code`: ring from r 90 to 360 at 280 px/s, `src/11_enemies.js:455`); the ring is faster than the player (260 px/s), so the answers are being farther than 360 px at the slam, or a timed dash through it |
| King riposte 9 / 30 (30%) | R | 351 damage, the second largest single source in the logs |
| Warden stomp 7 / 24 (29%) | G, A in phase 3 | anti-hug: punishes standing in melee reach |
| Lancer sweep 8 / 31 (26%) | A | close-range answer of a ranged foe |
| Vinelasher bite 9 / 37 (24%) | A | follows a pull: the player arrives at bite range by the foe's own vine |
| Kiln vent 6 / 30 (20%) | G | anti-hug |
| King combo 26 / 164 (16%) | A opener, R chain | 747 damage, the largest single source |

The lowest: every ranged shot and lob 0-4% (Bonecaller 3%, Flarecaster 0%, Adept 8%, Thorncaller 4%, Hexer marks 0-3%); Swarmer 3%, Husk 5%,
Thrall 7% (short tells, low hit share: these are the most-seen attacks, 100-470 telegraphs each, and the player learns them). Tell-to-hit histogram of the
249 hits that came from a telegraph: 6 under 0.3 s, 79 at 0.3-0.5 s, 72 at 0.5-0.8 s, 62 at 0.8-1.2 s, 30 later.

### 3.4 Where the damage comes from in boss fights (`log` + `computed`, per player; `data/p2-tells-human.md` section 5)

| Boss | Maciej: fights, damage per fight | Michał: fights, damage per fight |
|---|---|---|
| Warden | 8, 25 | 6, 46 |
| Kiln | 5, 13 | 6, 77 |
| Thornmother | 5, 28 | 5, 34 |
| King | 5, 52 (combo + riposte: 15) | 5, 231 (combo + riposte: 205) |

The King's combo and riposte are 78% of all King damage in these logs (1098 of 1411; `data/p2-tells-human.md` section 5), and nearly all of it is Michał's: five fights on 0.97.74 at
Pact 2-4 with the new variants (Maul, Shade, Binder and others). Maciej's five King fights (0.97.57-0.97.73, Pact 0-2) took 15 per fight from the same
two attacks. One player, five fights: this is where to look, not a verdict on the attacks.

### 3.5 Mechanisms behind the R attacks (`code`)

- **The King's riposte is a timed dash, and its trigger can be unavoidable for a fast weapon.** He raises a guard (0.45-0.65 chance per try, by phase) when
  you press him; hits during the first 0.2 s of the raise land normally (`blocks`, `16r_boss_king.js:283`); a later hit from the front 80 deg is parried
  and, if you are within 280 px, starts the riposte (`:302`). The riposte wind-up (0.30 s, 0.25 s in phase 3) **turns toward you until 0.1 s before the
  strike** (`:139`), then dashes 170 px. So the answer is a dash timed into the last 0.1 s (dash i-frames 0.18 s cover the 0.14 s strike), or not hitting the
  guard at all. Stopping an attack string within the 0.2 s raise grace is below a simple reaction time (3.1), so a fast weapon that is mid-string when the
  guard goes up will sometimes trigger a riposte it could not have avoided by reaction; the guard's 1.1-1.4 s is the tell for the next hits, not for the
  ones already committed. Breakers: the Blade's Special and a heavy Bow shot break the guard instead (`:288`).
- **The King's combo chain:** cut count is fixed per phase (`K.combo.cuts[ph]` = 3 / 4 / 5, `:97`); wind-ups follow a fixed list 0.5, 0.3, 0.62, 0.28, 0.55 s
  (phase 3: 0.42, 0.25, 0.52, 0.23, 0.46); each tracks for 60% of its wind-up, then locks (`:111`). The chain is learnable (fixed rhythm per phase), not
  reactable cut by cut.
- **Court ripostes (Oathknight 0.34 s, Champion 0.30 s)** work the same way (a blow on the guard), turning toward you until 0.12 s before the strike
  (`11e_enemies_court.js:114`).
- **The lunge spin** (King, phase 2+) follows the lunge at 0.30 s (0.25 s): the lunge's own 0.7 s wind-up is its tell.

### 3.6 Combinations (`code`; human check: none, #37)

| Case | What overlaps | Limits in code | Risk |
|---|---|---|---|
| F2 thrall packs | thrall lunges (0.44 s) + death flares (0.6 s, r 62) + burning pools + Flarecaster lobs (up to 3 ranged) | no attack cap found for thralls (no `maxAttacking` / `maxPouncing` in their code: absence of a match); ranged cap 3 (`rangedCap`) | the shortest unlimited melee tell in the game in groups; human hit share stays low (7%, 126 in range) |
| F3 Vinelasher pull -> bite | the vine pulls you up to about 136 px toward the lasher (0.22 s x 620 px/s, stopping at its body: `src/11c_enemies_roots.js:77`), then the bite (0.45 s) is in range | up to 3 ranged foes (`rangedCap`) | 24% bite hit share: the pull delivers the player into an A-class attack |
| Elite slam ring in a crowded room | an unlocked ring that outruns the player (280 vs 260 px/s) over other telegraphs | elite chambers 3 and 6 in biomes 1-3, chamber 6 in biome 4 (`eliteChambers`) | 19% hit share at a 0.8 s tell (3.3) |
| Court: 2 melee attackers + 2 ranged + a sunshaft | knight cuts (0.5 s) / ripostes (0.34 s) + Lancer lanes + Adept crescents (out and back) + drifting shafts | 2 melee attackers at once (`courtTurnFree`), ranged cap 2 | the cap was designed for this; the crescent's return path is a second, delayed threat from one cast |
| Wrathful Lords III | a donor attack every 14 s on top of the host's own | echo only when the host is idle and about to pick (CHANGELOG 0.97.32); the King does not guard while his echo's root lines are live (`16r_boss_king.js:64`, 0.97.35) | #94 says the root echo can continue into a guard / riposte; the code line above blocks a NEW guard while lines are live, so #94 may be partly fixed: not checked in play |
| Boss phase 3 | every boss wind-up shortened by 1.2-1.3 (`bossT`) | floor at 60% (`bossT`) | moves the Warden stomp and King combo opener from G to A |

### 3.7 Dash charges at the hit (`log`, `data/p2-tells-human.md` section 4)

Of 317 logged hits, 74 (23%) came with no dash charge left, 97 with one, 117 with two, 29 with three. Three in four hits happened with a dash in hand,
so most damage is not a resource shortage: the answer existed and was not used in time, or was used wrong.

### 3.8 Panel (combat, soulslike) and the moderator's challenge

Raw answers: `data/council-P2-r1-combat.md`, `data/council-P2-r1-soulslike.md`. Both reject a single cue-to-damage cutoff and propose a **response budget**
(tell minus latency minus time to safety) with a lower bar for a certain follow-up or a punish the player chose, and a higher bar for an unannounced or
two-answer threat. Both name the same main case: the King's riposte, and why: **commitment before the guard is readable**.

Challenge (claims checked now):

| Claim | Check | Verdict |
|---|---|---|
| A click buffers 0.2 s and a held LMB chains swings, so a blow can be committed before the guard is readable (both) | `CONFIG.blade.inputBuffer` 0.2 (`src/01_config.js:39`); `want = inp.lmb || ...` (`src/10_player.js:38`); guard raise 0.2 s with hits landing normally (`16r_boss_king.js:283`) | confirmed (code) |
| The riposte of court foes skips the two-attacker cap (combat) | `courtGuardBlocks` starts `riposte_w` with no `courtTurnFree` call (`src/11e_enemies_court.js:56`) | confirmed (code): a riposte can be a third melee attack |
| King combo: cut 4 in phase 3 locks about 0.09 s before it lands (soulslike) | 0.28 / 1.2 x 0.4 = 0.093 s (computed) | confirmed |
| Walking out after cut 1 fails, a dash works (combat) | 0.3 s x 260 px/s = 78 px of walking (computed); the 82 px needed was not rechecked | plausible |
| Elite ring: a dash through it leaves a 40 ms timing window (soulslike) | the band (16 px) plus the hurt radius (12 px) crosses the player in about 0.02-0.05 s at the relative speed of a dash (160 px in 0.14 s) and the ring (280 px/s); with 0.18 s i-frames the usable start window is about 0.13-0.16 s (computed) | **refuted** (overstated by about 3x); the 19% hit share stands |
| #94: the riposte can come while the echo's root lines are live (combat) | since 0.97.35 the King does not start a guard while `G.echoLines` is non-empty (`16r_boss_king.js:64`); an echo starts only when he is idle (CHANGELOG 0.97.32) | **probably stale**: the overlap #94 describes looks blocked in code; not checked in play |
| Lords III pairs (Warden orbs over Thornmother roots; Kiln rain marks around the Warden's phase-3 stomp) can leave no safe gap (soulslike) | donors in `CONFIG.pact.lords.echo` (thorn <- warden burst, warden <- kiln rain x4) confirmed; whether gaps line up was not computed | plausible, unmeasured |
| 0 dash charges as a measure (combat) | already logged (`dc`): 23% of hits (3.7) | the field exists; the "overlapping telegraphs within 0.5 s" part does not |

No second round: the one refuted claim does not change either persona's conclusion, and no conflict between them is left (they differ only in the
numbers of the budget bar: 0.35 / 0.5 s against 0.45 s for an unannounced threat).

## 4. Interpretation

1. **Ranged threats meet the fairness constraint on paper.** (high for the numbers, mid for "fair": no frames were rendered) No shot, lob, lane or mark has a
   cue-to-damage under 0.8 s, and the human hit shares are the lowest in the game (0-8%).
2. **The fairness problem, if there is one, is the King's riposte, and it is a commitment problem, not a tell-length problem.** (mid-high: code confirmed,
   human share 30% at n = 30, two personas independently) The guard's 0.2 s raise equals the attack input buffer, and a held button chains swings, so the
   blow that triggers the riposte can be decided before the guard is visible. The riposte itself is then a 0.25-0.30 s tracking dash that only a timed
   dash answers. The court knights share the mechanism and also escape the two-attacker cap. Whether players actually trigger it with pre-committed blows is
   not logged (the decisive measurement, 5.A).
3. **Short tells on common foes are not a problem in the data.** (mid) Swarmer, Husk and Thrall tells are the shortest outside the court (0.30-0.35 s
   wind-up) and have hit shares of 3-7% over 100-470 telegraphs each: a learned rhythm. #37's "too much red in F2-F3" is not visible as a hit share; it may
   still be visible as damage in clusters, which the log does not record.
4. **The highest hit shares sit on long tells with a second stage:** the elite slam's ring (outruns the player), the Vinelasher's pull into its bite, the
   Lancer's sweep when you close in, and the anti-hug blasts (Warden stomp 29%, Kiln vent 20%). These are designed punishes for standing close; for the
   melee classes they are the cost of their range (decision 011's subject). (mid)
5. **The King's damage gap between the two players is the largest number in this part and the least interpretable.** (low) 205 vs 15 per fight from
   combo + riposte: one player each, different builds, Pacts and variants.
6. **Phase 3 moves two G attacks to A** (Warden stomp, King combo opener) by the global 1.2-1.3 divisor. (high, code)
7. Not examined: overlaps in actual rooms (needs a log field or a replay); telegraph colours and shapes; audio cues; any input latency on Maciej's PC.

What would prove the main claim wrong: most riposte-triggering blows clicked 0.35 s or more after the guard started (then it is greed, not a hidden
commitment), or a drill where players escape 80% of 0.25 s ripostes.

## 5. Proposals (not applied; cost in sessions S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | Log field per riposte (King, Champion, Oathknight): time from guard start to the click of the triggering blow, and whether it was a held / buffered input. Decides interpretation 2 | S (log-only, 07g; no gameplay change) | none |
| B | Log field per hit: number of other hostile telegraphs live within 0.5 s, so overlaps (#37, Lords III) become countable | S | none |
| C | If A shows pre-committed triggers: options for Maciej, e.g. a riposte answers only blows clicked after the guard was visible; or the guard raise 0.2 -> 0.3 s; or no phase-3 speed-up of the riposte wind-up | S each (a build; changes the plain game) | mid: the King gets easier for melee; Pact 0 replay moves |
| D | Court ripostes count against the two-attacker cap (`courtTurnFree`) | S (build) | low-mid: court difficulty drops a little |
| E | A Lab drill scene: the King's guard at a random moment inside a held-LMB string, n >= 30 tries a condition, for Maciej and Michał | M | his time |
| F | Close or reword KNOWN_ISSUES #94 after checking the 0.97.35 guard block in play (one Lords III King fight) | S | none |
| G | Measure input + display latency on Maciej's PC once (240 fps phone video, 20 clicks) so the bar's latency term stops being a guess | S (his 10 minutes) | none |

## 6. FOR MACIEJ TO DECIDE

1. **The King's riposte (interpretation 2):** first measure (A, E), or treat the commitment problem as known and pick a lever now (C)?
2. **Court ripostes outside the two-attacker cap (D):** intended (a punish is not an attack) or a bug?
3. **The fairness bar:** adopt a response budget (tell minus latency minus time to safety; lower for a certain follow-up or a chosen punish, higher for
   an unannounced or two-answer threat) as the rule for new attacks in `docs/rules/foes-bosses.md`?
4. **Elite ring that outruns the player (280 vs 260 px/s):** intended (the answer is a timed dash) or should walking out be possible?

## 7. Handoff

- **P3 (variants):** the riposte problem depends on the weapon: fast strings (Blade combo, Shade's daggers, held LMB) are exposed, the Blade's Special and a
  heavy Bow shot break the guard instead (`16r_boss_king.js:288`); the Maul's slow slam and ranged variants mostly avoid it. Anti-hug blasts are the cost of
  melee range.
- **P5 (texts):** the Codex explains the guard and riposte (`src/wiki/wiki_text.js:117, 155`, found in P5); whether a tip does in the game is P5b's.
- **P7 (process):** KNOWN_ISSUES #94 looks stale (0.97.35 blocks a new guard while echo lines are live). The calibration log already has `dc` and `tg`; two
  more log-only fields (A, B) would settle this part's open questions.
- **P8:** questions 1-4 go into decision 027. Cross-cutting: the one fairness finding is a commitment window, which only human play (or a drill) can measure.
