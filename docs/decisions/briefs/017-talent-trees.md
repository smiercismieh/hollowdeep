# Brief 017: talent trees for all nine variants (HD-045, 2026-10-26)

Design only: no code, no build. Input for the council and for decision 017.

## What is fixed (decision 015 + Maciej, 2026-10-25 / 26)

- A talent is one of a **pair of sidegrades** per tier (A, B or none); **no stat nodes**; zero net power, the cost sits **in the same talent**.
- **3 tiers × 2, one axis per tier:** tier 1 = the attack's shape / tempo (LMB), tier 2 = the Special (RMB), tier 3 = armour / defence vs movement.
- Gates: any win with the variant / a win at Pact 4 / a win at Pact 8. Price per tier 300 / 600 / 1 000 Embers, both choices open together, switching free.
- The base Blade tree is set (tier 3 B = Footwork Guard for now). The screen is approved (`prototypes/talents.inject.js`): a talent card is a name,
  a one-line headline and **at most 2 number rows**.
- **Maciej, 2026-10-26 (changes 015):** all nine trees now, in their target version, not sketches. The new variants have not been played by a human, so every
  talent of a variant II / III rests on **how the mechanic works in the code today** (`src/10b_variants.js`, `CONFIG.variants`); the trees get corrected after the playtest.
- Build order (not this session): after HD-026's playtest, the frame + tier 1 of every variant, then tiers 2-3.

## Rules this brief applies

- Labels: **computed** (arithmetic from CONFIG / the logs), **guessed** (a number nobody measured). Every talent number below is guessed unless marked.
- "Paper DPS" ignores travel, misses and boons; it is the only fair way to compare shapes, and it is not what a player sees.
- Talent numbers combine **multiplicatively** across tiers (two tiers that both touch charge time multiply, two armour talents scale the damage reduction
  `1 − armour` by their factors). The talent's own numbers are written as before → after for the talent alone.
- Lessons that bind (decisions 009, 010, 011): no flat +X%; no reward for face-tanking (Bulwark Swings was dropped for that); a guard / block meets at most
  the ~55% of melee damage that is guardable (45% are body blasts and ground marks); **range is already the safe style** (Blade 3.5× ranged damage per room,
  2.5-5.0× interval, computed in 011), so a ranged / magic talent that adds safety must pay for it in the same talent; heavy hits interrupt wind-ups and
  break guards per weapon (`11e`: Blade Special, Bow charged shot; `11_enemies` Bulwark: also a full rune), so a talent that makes heavy hits more frequent
  is power, not shape.
- No-op check: a talent must change something a run actually meets. Found while drafting (computed from the code and the logs):
  - Glyph life (10 s): 15 of 509 logged Glyphs faded (3%), 482 erupted: "longer life" would be a no-op.
  - Staff Charge fills from 0 to 12 in 2 s of hits (6 bolts a second), the rune's cooldown is 4.5 s (Glyphs 2.5 s, Binder 9 s): faster Charge is a no-op
    unless the bolts miss a lot; slower Charge is a real cost.
  - Binder's demon at full Charge lives 9.8 s, the cooldown is 9 s: "while the demon lives" is almost always; a condition on it is a no-op.
  - Already true today: a dash cancels a Blade swing, the Maul's wind, a Bow charge (`updateBowInput`: dash / special → charging false) and a Staff burst;
    taking damage ends Shade's vanish; Phase Step already destroys shots while dashing.
- Names checked against every boon, combo and augment name (no "Tailwind", "Rhythm", "Gust", "Surge", "Phase Step", "Volley" ...).

## Shared build frame (once, with the tier-1 build)

- `CONFIG.talents[<variant key>][<talent id>]` holds every number; variant key = the variant id, or the weapon id for a base (`blade`, `bow`, `staff`).
- Save: the chosen talent per tier and the paid tiers in `Save.data.vprog[key]` (HD-044's per-variant record). Run: `G.tal = { t1, t2, t3 }` frozen at
  run start (`SUSPEND_KEYS`), read with `tal(id)`; null everywhere = every hook returns early (the Pact 0 replay stays valid). Weekly: `G.tal` empty. Lab: free.
- **Derived tables, never mutated CONFIG:** a talent that changes a combo / jab / bow table builds a per-run copy in `applyMeta` (`talentTables()`), read by
  `bladeCombo()`, `CONFIG.bow` readers via `bowCfg()`, `CONFIG.staff` readers via `staffCfg()`, `CONFIG.variants.*` via the existing `RG() / MC() / SC() / RC() / VC()`
  accessors returning the talent copy.
- Run log: `run.talents = { t1, t2, t3 }` and the existing `ev` counters; `logsum.py` prints the pick per run (decision 009's > 60% rule).
- Card text: one `TALENT_TEXT` entry per talent (headline + ≤ 2 rows) and a "talent texts" regression check against CONFIG, like the boon cards.

## The trees

Each row: **name** · headline · the numbers (before → after) · what you give up · how to build it.

### Blade (base, set in decision 015; build lines added)

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Long Edge | Longer reach, narrower swing | reach 88 / 88 / 92 → 102 / 102 / 106; arc 130° → 90° | arc: swept area about the same (015, computed) | derived combo table in `bladeCombo()` |
| 1 B | Quick Hands | Faster swings, lighter hits | swing timings ×0.8 (20% faster); damage −17% | damage per hit (DPS ×1.04, computed) | timings in `hitTiming` (combo only), damage in the derived table |
| 2 A | Rooted Spin | Spin where you stand | no lunge; radius 90 → 110 | the gap-closer (+49% area, computed) | `startSpecial`: lunge distance 0; `spinBurst` radius from the talent copy |
| 2 B | Piercing Lunge | The lunge cuts through | the lunge hits each foe on its path once (20, Special); spin radius 90 → 70 | spin area −40% (computed) | hit test in the `p.spec` lunge branch of `updatePlayer` (a Set per lunge) |
| 3 A | Light Feet | Move while you swing, no armour | move while swinging ×0.35 → ×0.65; swing armour off | the ×0.6 armour | `moveMultWhileAttacking` and the armour term in `hurtPlayer` |
| 3 B | Footwork Guard | Armour after a dash, not in a swing | armour ×0.6 moves from swings to 0.25 s after a dash ends | armour in swings | `p.dashArmorT` set where the dash ends (`updatePlayer`), read in `hurtPlayer` |

### Shade (melee II): daggers 15 per ~0.2 s, reach 64, backstab ×1.5 behind (> 110° off the foe's facing), vanish cd 6 s, 1.4 s, 220 px, ambush crit

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Flanker | Backstab from the flank | backstab zone > 110° → > 80° off facing (140° → 200° of the circle); ×1.5 → ×1.3 | the bonus. Average bonus for a uniform position +19% → +17% (computed; fights are not uniform) | `RG().backDeg` / `backstab` from the talent copy (`rogueBehind`, `rogueHitMult`) |
| 1 B | Heartseeker | Only dead behind, but deep | zone > 110° → > 140° (80° wide); ×1.5 → ×2.0 | how often it lands. Uniform-position average +22% (computed) | same two numbers |
| 2 A | Thick Smoke | Longer smoke, closer foes | vanish 1.4 → 2.2 s; radius 220 → 160; cd 6 → 8 s | reach and tempo | `RG().vanish` copy (`startVanish`) |
| 2 B | Quick Smoke | Short smoke, more ambushes | vanish 1.4 → 0.7 s; cd 6 → 4 s | the distraction (half as long) | same |
| 3 A | Smoke Cloak | Shots graze you in the shadow | while hidden, damage taken ×0.5 (shots, blasts, marks); vanish move ×1.15 → ×1.0 | speed in the shadow | armour term in `hurtPlayer` when `p.hidden > 0` (before `endVanish`); `moveMultNow` |
| 3 B | Shadow Run | Run in the shadow, shorter | vanish move ×1.15 → ×1.4; vanish duration ×0.7 | time hidden | `moveMultNow` and the vanish copy |

Notes: decision 014 made the vanish "not invulnerable" on purpose; Smoke Cloak halves that, it does not cancel it (taking damage still ends the vanish).
Quick Smoke × Shadow Run = 0.49 s of shadow (computed): probably too short, a council question. The ambush is a Blade Special, so it breaks the King's and
the court's guard (`11e`): Quick Smoke = a guard break every 4 s instead of 6.

### Maul (melee III): tap = jab 14 (reach 82); hold 0.5 s = slam 48, r 100, heavy, stagger 0.8 s then immune 2.5 s; wind armour ×0.5, move ×0.4; Quake 3 × 22

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Quick Wind | Faster slam, smaller crater | wind 0.5 → 0.35 s; slam 48 → 38; radius 100 → 85 | area −28%; slam cycle 58.5 → 56.7 paper DPS (computed) | `MC()` copy: `wind`, `slam.dmg`, `slam.radius` |
| 1 B | Deep Wind | Longer wind, harder slam | wind 0.5 → 0.8 s; slam 48 → 72; radius 100 → 110; stagger 0.8 → 1.2 s; wind armour reduction halved (×0.5 → ×0.75) | 0.3 s more exposed with less armour; paper DPS 58.5 → 64.3 (+10%, computed) | same + `stagger`; armour in `hurtPlayer` |
| 2 A | Fault Line | A longer line of bursts | Quake 3 → 5 bursts; gap 70 → 60; damage 22 → 15; the last heavy | damage per burst −32% (the line reaches 300 px instead of 200) | `MC().quake` copy (`updateMaul`) |
| 2 B | Epicentre | One quake at your feet | one burst round you, r 110, 50 damage, heavy, staggers like a full slam (same immunity); cd 5 → 7 s | the reach and 40% more cooldown | `startQuake` / `updateMaul`: count 1, `first` 0; the stagger block of `maulSlam` as a shared function |
| 3 A | Counterweight | Hit while winding: slam at once | a hit taken while winding releases a full slam at once; wind armour reduction ×0.6 (×0.5 → ×0.7) | armour | in `hurtPlayer` after the damage: `p.maul` → `maulSlam(p, true)` |
| 3 B | Rolling Wind | Walk while you wind, no armour | move while winding ×0.4 → ×0.8; no wind armour | the armour | `windMove` / armour term from the talent copy |

Notes: Counterweight pays you for being hit, but with less armour than today; it is close to 011's face-tank warning, a council question.
The full slam (and so Epicentre) staggers non-boss foes only; bosses take damage only (014).

### Bow (base): tap 18 every 0.4 s (45 paper DPS); hold 0.8 s = ×2 (36), pierces all, heavy; move ×0.55 while charging; fan 3 × 22, ±15°, cd 4 s

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Longshot | Longer draw, heavier arrow | full draw 0.8 → 1.2 s; charged ×2 → ×3 (36 → 54) | longer slowed draw; fewer heavy hits; charged DPS 45 → 45 (computed) | `bowCfg()` copy: `chargeTime`, `chargeMult` |
| 1 B | Quick Draw | Shorter draw, lighter arrow | full draw 0.8 → 0.55 s; charged ×2 → ×1.4 (36 → 25) | burst per arrow −30%; charged DPS 45 → 45.8 (computed); heavy hits 45% more often | same |
| 2 A | Wide Fan | Five arrows, lighter | fan 3 → 5 arrows (±15° → ±30°); damage 22 → 13 | single target: 13 instead of 22 when one arrow lands; 66 → 65 when all land (computed) | `fireFan` reads the copy (`count`, `damage`) |
| 2 B | Tight Fan | Three arrows on one line | spread 15° → 3° between arrows; cd 4 → 6 s | crowd cover; −33% casts. Today the side arrows miss a boss beyond ~206 px (computed) | `fireFan`: `spread`, `cooldown` |
| 3 A | Deflecting Draw | A full draw cuts through shots | a full-charge arrow destroys foe shots it touches; charged bonus ×0.85 (×2 → ×1.85) | 7.5% of the charged arrow | `updateArrows`: full arrows test `G.projectiles`, set `pr.caught` |
| 3 B | Skirmisher | Walk while you draw, slower draw | move while charging ×0.55 → ×0.85; full draw time ×1.25 (0.8 → 1.0 s) | charged DPS 45 → 36 (computed); taps unchanged | `moveMultCharging`, `chargeTime` from the copy |

Notes: Quick Draw makes heavy hits (stagger, guard break) more frequent from range: 011 says that is power. Deflecting Draw adds safety to the safest style:
it pays 7.5% damage and needs a full draw to work.

### Volley (ranged II): no charge; 14 every 0.3 s (47 paper DPS); arrows plant where they stop (max 6, 6 s); RMB recall: 12 per foe crossed, cd 4 s

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Close Quarters | Short flight, harder arrows | flight 0.75 → 0.4 s (712 → 380 px); damage 14 → 16 (47 → 53 paper DPS, computed) | range −47% | `updateVolleyInput`: set the arrow's `life` and `dmg` from the copy |
| 1 B | Through-Shot | Arrows pierce one foe | pierce 0 → 1 (plants behind the second foe); damage 14 → 11 | −21% per arrow; +57% when two foes stand in line (computed) | `spawnArrow(..., pierce 1, ...)` in `updateVolleyInput` |
| 2 A | Focal Recall | Call arrows to the cursor | recalled arrows fly to the cursor spot (at cast) instead of to you; recall 12 → 9 | −25% recall damage | `startRecall` stores the target; `updateVolley` flies to it instead of `p` |
| 2 B | Barbed Return | Recall stops in the first foe | recall 12 → 20; each arrow stops at the first foe it meets | no lines through crowds | `updateVolley`: an arrow ends after its first hit |
| 3 A | Shaft Cover | Planted arrows stop shots | a foe shot that touches a planted arrow (14 px) is destroyed; that arrow breaks | the arrows you would recall | `updateProjectiles` tests `G.planted` (`pr.caught`; remove the arrow through the `updateVolley` compaction, never a splice in the projectile loop) |
| 3 B | Gather | Dash over arrows to recover | a dash over a planted arrow (24 px) picks it up: dash recharge −0.3 s each; picked arrows are gone | the same arrows | `dashEffects`: test `G.planted`, credit `p.dashRechargeT` |

Notes: both tier-3 talents spend planted arrows, so the cost is the recall you lose. Ranged dash use is ~15-22 a minute against a cap of ~50 (011): Gather may
be a near no-op for this weapon unless the player dashes a lot; a council question.

### Downpour (ranged III): Bow attack (tap / charge); RMB: rain on a spot (≤ 380 px) after 0.6 s, 1.2 s, a tick every 0.15 s × 8 damage = 64 per foe that stays, r 85, cd 6 s

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Pinning Draw | A full draw pins a foe | a full-charge arrow no longer pierces; it pins the first non-boss foe 1.0 s (cannot move, can still attack) | pierce | `updateArrows`: pierce from the copy; `e.pinT` zeroes foe movement after `enemyThink` (`11_enemies`, next to `parryStun`) |
| 1 B | Quick Nock | No draw, faster taps | no charge; taps every 0.4 → 0.33 s (45 → 55 paper DPS, computed) | the charged arrow (pierce, heavy) | `updateBowInput`: `b.charging` never starts; interval from the copy |
| 2 A | Storm Track | The rain follows your aim | the rain drifts toward the cursor at 140 px/s; tick 8 → 6 | −25% damage | `updateRains`: move `q.x / q.y` toward `Input.aimX / aimY`, capped |
| 2 B | Long Rain | Long, narrow rain | duration 1.2 → 2.4 s; radius 85 → 60; cd 6 → 9 s | area −50%; per foe that stays 10.7 → 14.2 per second of cooldown (computed) | `RC()` copy |
| 3 A | Shelter | Your rain stops shots | foe shots inside your rain are destroyed; tick 8 → 7 | −12.5% rain damage | `updateProjectiles`: test active `G.rains` (`pr.caught`) |
| 3 B | Stormrunner | Run after you call rain | move ×1.25 for 1.2 s after casting; cd 6 → 7 s | one cast in seven | a `p.runT` read in `moveMultNow` |

Notes: Storm Track + Shelter = a shelter you can drag (a council question). Rain ticks are Special hits (every Special boon procs 8 times a cast today).

### Staff (base): bursts of 3 × 7 every 0.5 s (42 paper DPS), ~450 px, move ×0.7; Charge +1 per hit (max 12); rune 26 + 3.5 / Charge, r 78 + 2 / Charge, 0.75 s, cd 4.5 s; full Charge = heavy

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Lance | One bolt that pierces | a burst is one bolt of 21 that pierces every foe; Charge +1 per foe hit | Charge against one target: 6 → 2 a second, so ~9 at each rune instead of 12 (57.5 / r 96 instead of 68 / r 102, computed) | `updateStaffInput` / `fireBolt` from the copy (`burst` 1, `pierce` 99) |
| 1 B | Scatter | Five bolts, close range | 5 bolts (0°, ±6°, ±11°) of 4; range 450 → 300 px | −33% range; −5% per burst (20 vs 21, computed) | copy: `burst`, `spread`, `bolt.damage`, `bolt.life` |
| 2 A | Snap Rune | A quicker, smaller rune | delay 0.75 → 0.35 s; radius ×0.8 (78-102 → 62-82) | area −36% (computed) | `castRune` / `runeStats` from the copy |
| 2 B | Echo Rune | The rune erupts three times | erupts, then twice more 0.5 s apart at 40%; cd 4.5 → 7 s; only the first is heavy | per foe that stays +16% per second of cooldown; one that walks out −36% (computed) | `updateRunes`: an echo counter on the rune; `runeBlast` with a damage factor |
| 3 A | Charge Ward | Charge takes the blow | a hit taken while Charge ≥ 6: damage ×0.5, spends 6 Charge | a smaller next rune | `hurtPlayer`: before the damage, after `augBlockHit` |
| 3 B | Strafing Casts | Walk freely while casting | move while firing ×0.7 → ×1.0; bolt range ×0.85 (450 → 380) | range | `moveMultFiring`, `bolt.life` |

Notes: Scatter's faster Charge is mostly a no-op (Charge already fills in 2 s); its gain is width. Scatter × Strafing = ~255 px range (computed).
Charge Ward adds safety to magic and pays with rune size; a council question.

### Glyphs (magic II): Staff bolts; RMB sets a trap rune (max 3) that arms in 0.6 s, erupts when a foe steps within 0.75 of its radius, fades after 10 s, cd 2.5 s; it spends all Charge

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Repelling Bolts | Bolts push foes back | bolt knockback 70 → 160; damage 7 → 6 | −14% bolt damage. Push on a foe hit by every bolt 42 → 96 px/s (computed; Brutes 20%, Elites 8%, bosses none) | bolt `knockback` / `damage` from the copy |
| 1 B | Drawing Bolts | Bolts pull foes in | bolt knockback 70 → −60 (toward you); damage unchanged | foes reach you (and your traps) sooner: ~36 px/s pull (computed) | same; a negative knockback in `hitEnemy` already works (`kx * kb`) |
| 2 A | Chain Glyphs | One eruption sets off the rest | an erupting glyph sets off every armed glyph within 220 px, 0.1 s apart | your other traps go at once | `updateGlyph` / `runeBlast`: mark nearby glyphs with a fuse |
| 2 B | Mine Field | More glyphs, smaller | max 3 → 5; radius ×0.75 | area −44% per glyph (computed) | `VC().glyphs` copy; `castGlyph` reads a radius factor |
| 3 A | Warding Glyphs | Glyphs stop shots | a foe shot that crosses an armed glyph is destroyed and sets it off | that trap | `updateProjectiles` tests armed glyphs (`pr.caught`, a fuse flag the rune pass reads) |
| 3 B | Fleet Glyphs | Run after you set a glyph | move ×1.3 for 0.8 s after a cast; arm time 0.6 → 0.9 s | slower traps | `castGlyph` sets `p.runT`; `arm` from the copy |

Notes: Drawing Bolts has no number cost; its cost is the risk. Decision 015 needs the cost in the talent: a council question.
Chain Glyphs at full Charge: the first glyph takes the Charge, the rest erupt with the Charge they were set with (each glyph keeps its own).

### Binder (magic III): Staff bolts; RMB spends all Charge on a demon: 14 + 0.5 / Charge per blow (20 full), wind 0.22 + rest 0.45 s (~30 paper DPS), lives 5 + 0.4 / Charge s (9.8 full), cd 9 s, ×0.5 to bosses, no boons on its blows

| Tier | Talent | Headline | Numbers | Gives up | Build |
|---|---|---|---|---|---|
| 1 A | Marking Bolts | The demon goes for your mark | the demon attacks the foe your bolts last hit (if within its 380 px leash); bolts 7 → 6 | −14% bolt damage | `allyTarget` prefers `G.lastBoltHit` (set in `boltImpact`) |
| 1 B | Lion's Share | You hit harder, the demon softer | bolts 7 → 8; demon blows −25% (20 → 15 full) | paper: you 42 → 48, demon ~30 → ~22 (net −1.5, computed); boons ride on more of the damage | bolt damage and `demon.dmg` from the copy |
| 2 A | Greater Demon | A bigger, slower demon | blow 20 → 32 (full), heavy; wind 0.22 → 0.4 s, rest 0.45 → 0.6 s; life ×0.8 (9.8 → 7.8 s) | per cooldown 269 → 250 damage (−7%, computed) for interrupts | `SC()` copy; `allyHit` gets `heavy` and calls `e.def.onHit` |
| 2 B | Twin Imps | Two small imps | two demons, each blow ×0.5 (10 full), same timings and life | nothing in paper DPS (computed); single-target burst | `summonDemon` pushes two; `allyTarget` gives the second a different foe when there is one |
| 3 A | Taunting Demon | Foes near the demon turn on it | non-boss foes within 120 px of the demon act on it (Shade's decoy rule); each blow it takes −1 s of life; demon blows −20% | demon damage and life | `decoySwap` / `decoyHurt` with the demon as the decoy (G.decoy-like object that follows it) |
| 3 B | Soul Swap | Dash to swap with the demon | a dash aimed within 30° of the demon (≤ 320 px) swaps your places; each swap −1.5 s of its life | demon life | `startDash`: test the angle, move `p` and the ally; the dash's untouchable time unchanged |

Notes: Taunting Demon is decision 014's open question 5 ("does it draw aggro") made a choice; the bot found Binder weak (0 of 3 wins, the Thornmother) and Binder
has three dead Special boons (014). Lion's Share is the one tier-1 talent that touches the Special's numbers (axis question).

## Questions for the council

1. Per tree: a dominant choice (would one of A / B be > 60% of picks)? A talent that is power, not a sidegrade? A no-op in a real run?
2. Contradictions with 010 / 011 (face-tanking, safety for range, heavy-hit frequency, guards).
3. Readability: can each headline be understood at a glance; does any talent change what a foe's tell means?
4. Does each tier keep its axis (Lion's Share; Counterweight; the "stops shots" family on three ranged / magic variants)?
5. Cross-tier pairs that break or vanish (Quick Smoke × Shadow Run, Storm Track × Shelter, Scatter × Strafing Casts, Deep Wind × Counterweight).
6. For the variants nobody has played: which talents should wait for the playtest instead of being built now?
