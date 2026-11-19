# Decision 029: variant identity (night 2026-11-18b, brainstorm)

Board: HD-094 (this topic), HD-028 (a fourth weapon with a new verb). Decision 027 Q21 (an LMB of their own for Downpour, Glyphs, Binder?) and Q23 (the
missing verbs; the Bastion). **Nothing is built; every point is FOR MACIEJ TO DECIDE.** Brief: `docs/decisions/briefs/029-variant-identity.md`.
Panel (light procedure): combat (Rafał), roguelite_fan (Kuba), producer (Agnieszka); raw answers `briefs/029-r1-<persona>.md`; one challenge (section 4).
No mockup: every concept below reads in words (the brief's rule: a picture only when a concept cannot be read without one). Feel is what the council
predicts worst (`docs/council/README.md`), so every recommendation ends in something to play, not a build.

## 1. The concept sheet (the central table)

Paper numbers from CONFIG (`computed`); new numbers `guessed`; bot shares from audit P3 (20 runs per variant). Votes are out of 3.

| Variant | Concept | The verb it adds | Build cost | What it breaks | Panel |
|---|---|---|---|---|---|
| **Binder** | **a. Chain lash**: LMB a chain whip at mid range (~130 px, an arc of ~90°, `guessed`) that hits and drags the first light foe in; Charge from lash hits | a caster who has to stand close to earn Charge and feed the demon: **the missing risky-range verb** | M (Rafał, Agnieszka: reuses the Blade's arc hit and Glyphs' Drawing Bolts pull, `src/10c_talents.js:66`) or L (Kuba: the arc, the drag, a new Charge source and tier I together); a rig pose for the lash | tier I (Marking / Spike Bolts modify bolts) is redone; on-hit boon value moves (Q22; Kuba: fewer hits likely push Static Strike below its 1.2 procs/s); the bot has no rule for it; the look already carries the chain (HD-086) | **3 of 3**, two of them only after one human run of today's Binder |
| | b. Command: clicking a foe sends the demon at it | aiming the ally | S | it is today's Marking Bolts talent made the base; helps only while the demon is out | 0 |
| | c. Blood price: bursts cost HP, hit harder | self-harm resource | S-M | overlaps Blood Bond (tier III) | 0 |
| **Downpour** | **c. Through the storm**: LMB as the Bow; arrows shot through your own rain become storm arrows (+1 pierce or one chain hop, `guessed`). Kuba: with a cloud that lingers ~3 s (`guessed`) | place the rain, then shoot through it: the RMB becomes a lens for the LMB | S (one live rain at most: 6 s cooldown > 0.6 s delay + 1.2 s rain, `computed`); with a lingering cloud S-M and a DPS change | today's rain is up 1.2 s of every 6 (20%, `computed`), so without a longer cloud it may go unnoticed; the bot must aim through the rain | **2 of 3** (Kuba, Agnieszka) |
| | a. Squall: LMB a short fan, full damage close, falling off with range | risky range inside the Ranger | M-L: replaces both tier I talents (they rest on the draw); a new bot range rule | on-hit boons scale with pellets (5 point-blank hits = 5 procs: Q22 widens); Kuba: it is the Bow's fan-of-3 RMB moved to the LMB | **1 of 3** (Rafał, after Binder) |
| | b. Sky arc: lobbed arrows with a splash | (a fifth ground area) | M | the Kiln already lobs arcing shots into r 50 splashes (`CONFIG.kiln`, `src/01_config.js:556`): a player lob would read as a boss attack | 0 (dropped) |
| **Glyphs** | **none**: keep the Staff's bolts | (its RMB is already its main damage: 51% Special share, 22 uses a minute, `bot`) | - | - | **3 of 3** |
| | a. Scribed line / b. Sigil bolts / c. Seal | a drawn attack / delayed sigils / a guard that feeds Charge | L / M / M | a: line collision every frame, cost unmeasured; b: a fourth delayed mechanic, and Glyphs is already the bot's strongest Occultist (+16%); c: a guard meets the same 55% ceiling as the Bastion | 0 (parked) |

**Missing verbs (Q23).**

| Verb | Where | Panel |
|---|---|---|
| **Risky range** | first, as the Binder's LMB (Chain lash): one build answers Q21 and Q23 together | 3 of 3 |
| **Guard** | not in today's classes; leave it to HD-028's fourth weapon. Rafał: a dodge-counter (a dash timed through a blast pays a riposte), because blasts were 68% of the Bastion's room damage and only the dash (0.18 s untouchable, `code`) answers them; Kuba: a buckler parry. Both reuse the Bastion's perfect-guard payoff code | 3 of 3 (HD-028) |
| **Mobility** | later: bot data cannot judge it (Agnieszka) | 1 said so, none against |
| **The Bastion** | **no**, not back as it was; its perfect-guard code is the part worth keeping | 3 of 3 |

## 2. Conflicts and the minority

- **Which variant needs its own LMB most:** Binder (2: Rafał, Agnieszka: the weakest on the bot at -28%, today's version unplayed, its LMB is the Staff's
  bolts at 6/7 = 36 paper DPS) vs Downpour (1: Kuba: 77% of its damage is the Bow's attack, it plays as "a Bow with weather").
- **Downpour:** interplay c (2) vs Squall a (1). Rafał's objection to c (the rain is up 20% of the time) is accepted by Kuba, who adds the lingering cloud; that
  cloud is the open number. **What would pick between them:** the share of arrows that cross the player's rain in a 3-minute Lab scene (Kuba: under ~15%
  means c fails; Agnieszka: under 10%); if c fails, Squall is the fallback.
- **When Binder's lash is built:** now (Rafał) vs after one human run of today's Binder (Kuba, Agnieszka). Nobody has played the demon rework (0.97.77).

## 3. Before anything is built (what to play or measure)

1. **One run of today's Binder** (Maciej or Michał), Pact 0, with the export. Proves the panel wrong if it already feels distinct to the player.
2. **A 3-minute Lab scene, lash vs bolts** (a melee pack + one or two shooters, Pact 0): damage taken per minute, DPS, Charge per minute, the distance of lash
   hits, and a screenshot showing the lash hides no foe telegraph. Proves the lash wrong if it takes Blade-level damage at below-Blade DPS, or if more than
   70% of lash hits land at its maximum reach (Rafał): then it is a short-range bolt, not a risk.
3. **Downpour c:** a Lab scene with a lingering cloud, counting the arrows that cross the rain (log field), then the 10-15% bar above.

Round 2 tonight (if time) writes the Chain lash and Through-the-storm numbers out for such a prototype (description only).

## 4. Challenge (claims checked tonight)

- **Confirmed (`code` / `computed`):** Binder's bolts x6/7 (`CONFIG.variants.summoner.boltScale`); 36 paper DPS (P3); the rain's 20% uptime (1.2 / 6 s); one live
  rain at a time (0.6 + 1.2 < 6); the dash's 0.18 s untouchable (`CONFIG.dash.invuln`, "11 frames" at 60 fps); the Kiln's lobbed splashes at
  `src/01_config.js:556` (inside `CONFIG.kiln`); Glyphs' 51% Special share and +16% (P3); the Bastion's 68% / 55% (decision 011).
- **Overstated:** Agnieszka's "the bot holds the Staff at d < 430" (`src/14_bot.js:120`) is the Kiln fight's rule, not the bot's general Staff rule; the point
  (a lash needs its own bot rule) stands. Her file counts (Binder in 8 files, Downpour in 7) depend on the grep: `summoner` appears in 12 modules (`computed`).
- **Not checkable tonight:** every feel claim ("a Bow with weather", "players may not notice the rain"); that is what the Lab scenes are for.

## 5. FOR MACIEJ TO DECIDE

1. **Q21:** Glyphs keeps the Staff's bolts (3 of 3)? Binder gets Chain lash after one run of today's Binder (3 of 3)? Downpour: interplay c (2) or Squall (1),
   after a Lab count?
2. **Q23:** risky range first through Binder's lash; the guard verb goes to HD-028's fourth weapon; mobility later; the Bastion stays withdrawn (3 of 3)?
3. **Who plays the one Binder run** (you or Michał), and is a 3-minute Lab scene per concept acceptable (decision 027 Q4)?

Undo for any later build: each concept is variant-scoped (hooks return early for `G.variant` null), behind its own CONFIG switch, same variant id, no
`saveVersion` change; the Pact 0 replay does not move. Tier I talents of a changed variant are redone in the same build (decision 017).

## 6. Recommendation for the pack (027b, section D)

Q21: Glyphs none; Binder a (Chain lash) after one run of today's Binder; Downpour c, Squall as the fallback, decided by a Lab count. Q23: risky range first
(Binder), guard to HD-028, Bastion no.

## Spot-check

A `spot-check` agent (Sonnet, read-only) checked sections 1, 2 and 4 against the raw answers, P3, decision 011 and the code on around midnight UTC (2026-11-18/19): 11 of
11 positions and votes, section 2, and 9 of 9 computed numbers held (`summoner` in 12 modules confirmed). Fixed after it: the Chain lash's cost now shows
Kuba's L next to the M of the other two, with his Static Strike point; the pull at `src/10c_talents.js:66` is named as Glyphs' Drawing Bolts. Rafał's raw
answer cites `10c_talents.js:17` for Binder's talents (that line is Glyphs'; Binder's is 18): a slip in his answer, not in this file.


## Round 2: Chain lash, sharper (iteration, night 2026-11-18b)

All new numbers `guessed`, anchored on CONFIG (`code`) so the paper DPS matches today's Binder (decision 020: similar total power).

| Number | Proposal | Anchor |
|---|---|---|
| Reach | 130 px (centre to centre) | Blade 88-92, Shade 76, the Maul's jab 82; Binder's bolts reach ~450 (720 px/s x 0.62 s) |
| Arc | 90° | Blade 130° |
| Timing | wind-up 0.12 s, active 0.06, recovery 0.24: a lash every 0.42 s (2.4 a second) | Blade hits 0.33-0.38 s each |
| Damage | 15 a hit, at most 2 foes a lash | single target 15 / 0.42 = **35.7 DPS** = today's bolts 3 x 6 / 0.5 = 36 (`computed`); up to 71 into two |
| Drag | the first foe hit with knockback resistance under 0.5 moves 50 px toward you; never elites, the Champion or bosses | the Drawing Bolts pull (Glyphs talent) |
| Charge | +2 a hit (max 12) | bolts give +1 a hit at up to 6 hits a second; the lash 2.4 x 2 = 4.8 a second single target, so the demon comes a little later |
| Move while lashing | x0.6 | Blade x0.35, the Staff firing x0.7 |
| Damage kind | attack (Attack boons apply) | the bolts are attack today |

**Is 130 px risky? (corrected by the challenge below):** the Husk attacks within 115 px **centre to centre** (`src/11_enemies.js:94-100`), so a lash at
full reach stands just outside it; the Brute's trigger reaches 138 px but its slam hits only within 102 px. At full reach the lash is safe, and the risk comes
only from closing in. Today's Binder stands at up to ~450 px.

**Tier I redone with it:** Marking Bolts -> Marking Lash (the demon goes for the foe you last lashed); Spike Bolts -> Long Lash (reach 130 -> 160, damage
15 -> 12). Both `guessed`.

**Minimal Lab prototype (a description, not code):** behind a Lab-only switch (`CONFIG.variants.summoner.lash.on`, false = today; the plain game and the
replay untouched). Two Lab stages with melee packs and shooters (biome 1 chamber 4, biome 3 chamber 2), the same seed, Pact 0, 3 minutes each with the
lash and with the bolts. Logged: damage taken a minute, combat DPS, Charge a minute, demons a minute, and lash hits by distance (0-60, 60-100, 100-130 px).
**Gates, written before any run:** keep it if the lash takes at most 1.6x the bolts' damage a minute (`guessed`) with at least the bolts' DPS, and at most
70% of its hits land in the 100-130 px band (Rafał: otherwise it is a short bolt, not a risk); drop it if it doubles damage taken with no DPS gain
(Agnieszka). Before the prototype: one human run of today's Binder (section 3).

**Challenge (combat persona, Rafał, round 2; raw `briefs/029-r2-combat.md`), accepted:**
- **The Husk trigger was wrong** (centre to centre, not edge to edge; see above). With equal DPS (35.7 vs 36) the lash gives nothing back for standing ~320 px
  closer than the bolts. **His frame data:** wind-up 0.12 s, active 0.07, recovery 0.16: a lash every 0.35 s, 15 a hit = **42.9 DPS, x1.19 the bolts**
  (`guessed`); a dash already cancels any attack (`src/10_player.js:117`), so a short recovery adds no safety. (The Blade's hits take 0.30 / 0.30 / 0.38 s.)
- **Charge does not matter:** it fills to 12 in 2.5 s and the demon's cooldown is 9 s (`computed`).
- **Move while lashing x0.35, not x0.6:** x0.6 is 156 px/s, faster than the Husk (150) and every foe in the list, so a player could walk backwards while
  lashing and never be caught.
- **Gates by the foes' triggers:** distance bands 0-102, 102-115, 115-130 px; keep it only if at most 50% of hits land at 115-130 (`guessed`); the damage gate
  needs a verdict between 1.6x and 2x (proposed: 1.6-2x = tune the reach down once and rerun); the distance gate needs Maciej playing, not the bot (the bot
  picks its own distance).
- **Moderator's note (not challenged, unplayed):** the drag (50 px toward you) brings a light foe from 130 to ~80 px, inside its own trigger: the lash pulls
  the danger in by itself. That may be where the risk lives, which only play can show.
