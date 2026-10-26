# Decision 017: talent trees for all nine variants (HD-045, 2026-10-26)

Brief: `docs/decisions/briefs/017-talent-trees.md` (the first draft, kept as written). Council: 7 personas, two rounds (round 2 got a summary of round 1
and the moderator's revisions). **Design only: no code, no build.** Every number is guessed unless marked computed. Board: HD-045.

Maciej, 2026-10-26 (changes decision 015): all nine trees now in their target version, not sketches; every talent of a variant II / III rests on how
its mechanic works in the code today; the trees are corrected after the playtest. The format, gates (any win / Pact 4 / Pact 8) and prices (300 / 600 / 1 000)
are decision 015's and are not reopened here.

## What the council changed (round 1 → round 2)

**Found in round 1 (checked in the code):**
- **The base Bow's charge is linear and runs during the 0.4 s shot cooldown** (`updateBowInput`, `fireArrow`). The best rhythm today is press, hold 0.4 s,
  release: 27 damage per 0.4 s = **67.5 paper DPS, not the 45** the code comment and the brief assumed (Tomasz; computed). Every Bow / Downpour number in the
  brief was priced against 45. This is a plain-game question (FOR MACIEJ 1) and a known issue (#158).
- **Charge is never short:** Staff Charge refills in ~2 s, so a talent whose cost is "spend Charge" (Charge Ward) costs almost nothing (Marta, Rafał, Tomasz).
- **Paper DPS hides power:** a talent with more hits per second raises on-hit boon procs and heavy hits (Quick Hands +25% hits, Scatter +67% procs) (Kuba, Tomasz).
- **A heavy hit sooner than today is power:** reaction 0.25 s (guessed) + a 0.35-0.55 s heavy wind lets a player interrupt a boss wind-up on reaction
  (Warden sweep 0.75 s, charge 0.95 s) (Rafał).
- **The tier-3 "stops shots" family** (four ranged / magic talents) added safety to the safe style and was one template in four outfits (Kuba, Iga, Marta, Rafał).
- **Cost of building** (Agnieszka, grep): no talent accessor exists yet; ~15 direct `CONFIG.blade / bow / staff` readers include art, HUD and the bot
  (the drawn reach must equal the hit reach); Taunting Demon needs a second decoy behind the `G.player` Proxy (allies have no HP); `p.runT` clashes with `G.runT`.
- Shade already draws a gold notch when you stand behind a foe (`drawRogueMarks`): a backstab angle is visible, so the notch must follow the talent's angle (Ola).

**Rules adopted for every tree (from the round, binding on the build):**
1. **Heavy-timing floor (Rafał; Marta, Kuba, Iga, Agnieszka):** no talent makes a heavy hit come out sooner after the press, or more often per second, than
   the variant does today. A talent that shortens a heavy wind loses "heavy" (it keeps damage and the Maul's non-boss stagger, which is its own rule).
2. **Price in procs and heavy hits** per second as well as paper DPS; the zero-net check is a bot pair (below).
3. **Telegraphs follow the body (Marta, Rafał):** a talent that moves foes (knockback, pull, pin) ships only with a check that every wind-up telegraph is
   drawn at the foe's live position.
4. **At most one "stops shots" talent per class, paid in exposure** (5 of 7: Ola, Kuba, Marta, Tomasz, Iga; Rafał and Agnieszka: none).
5. **A carry / teleport is untouchable for its whole length:** capped at 200 px (200 px at dash speed takes 0.175 s, inside the 0.18 s dash invulnerability, computed).
6. **Each variant's tier 3 has at least one talent that changes a rule**, not only a multiplier (Iga; partly met, see "Open").

## Final votes (round 2)

| Persona | V1 Blade hits 1-2 only | V2 Quick Wind | V3 stops-shots | V4 Counterweight | V5 Heartseeker | V6 Binder 1B | V7 build tiers 2-3 of II / III | V8 Bow charge |
|---|---|---|---|---|---|---|---|---|
| Ola (casual) | yes | heavy at 0.4 s | one per class | Anchored Wind | ×1.75 | replace | after a human win | fix the base first |
| Kuba (roguelite) | yes | not heavy | one per class | Anchored Wind | ×1.75 | replace (Bound Strikes) | after a human win | fix the base first |
| Marta (soulslike) | yes | not heavy | one per class | Anchored Wind | ×1.75 | Lion's Share −40% | after a human win | fix the base first |
| Tomasz (systems) | yes | heavy at 0.4 s | one per class + bot pairs | Anchored Wind | ×1.75 | Lion's Share −40% | after a human win | fix the base first |
| Agnieszka (producer) | yes | not heavy | none | Anchored Wind | ×1.75 | Lion's Share −40% | after a human win | fix the base first, own build |
| Rafał (combat) | yes | not heavy | none | Anchored Wind | ×1.75 | replace (bolt shape) | after a human win | fix the base first |
| Iga (progression) | yes | not heavy | one per class | Anchored Wind | ×1.75 | replace (bolt shape) | after a Pact 4 win | fix the base first |

Unanimous: V1, V4, V5, V8 (as a question for Maciej). Majorities: V2 not heavy (5:2), V3 one per class (5:2), V6 replace (4:3), V7 after a human win with
that variant (6:1). Held after round 2 and settled below: Quick Wind / Epicentre timing (Rafał, Marta), Arrow Step / Soul Swap reach (Rafał, Marta),
Rain Cloak strength (Marta ×0.75, Tomasz: a bot pair first), Tight Fan / Barbed Return still power (Tomasz), Rain Cloak and Guardian Demon are the same
talent (Iga), Charge Ward reads badly (Ola), Tripwire must be drawn (Ola).

## The trees

Format: **name** · headline (card text, decision 013) · numbers before → after · what it costs · how to build it. Numbers are for the talent alone;
two tiers touching the same value multiply (armour talents scale the reduction `1 − armour`).

### Shared build frame (with the tier-1 build)

- `CONFIG.talents[<key>][<id>]`, key = variant id or the weapon id for a base. Save: chosen talent per tier + paid tiers in `Save.data.vprog[key]`.
  Run: `G.tal = { t1, t2, t3 }` frozen at run start (`SUSPEND_KEYS`), `tal(id)`; null = every hook returns early. Weekly: empty. Lab: free. `?unlock=all`: every tier.
- **Talent copies, never mutated CONFIG:** `talentTables()` in `applyMeta` builds per-run copies; `bladeCombo()`, new `bowCfg()` / `staffCfg()`, and the existing
  `RG() / MC() / SC() / RC() / VC()` return the copy. **Every reader moves to the accessor, art, HUD and bot included** (Agnieszka: ~15 direct readers),
  with a regression check that the drawn reach / radius equals the hit reach / radius under each talent.
- `armorNow(p)` replaces the nested armour ternary in `hurtPlayer` **before** any armour talent (Footwork Guard, Smoke Cloak, Deep Wind, Anchored Wind,
  Charge Ward, Rain Cloak, Blood Bond). Timed movement boosts use `p.boostT` (not `runT`, which clashes with `G.runT`).
- Run log: `run.talents`; counters per talent where a mechanic is new (shots destroyed, pins, swaps, echoes, chain eruptions, procs per second).
- `TALENT_TEXT` per talent (headline + ≤ 2 rows) and a "talent texts" regression check against CONFIG; new keywords (pin, echo, tripwire) get `CARD_GLOSS` lines.
- Pact 0 replay test with `G.tal` null (the plain game must not move).
- **Zero-net check (Tomasz):** a bot pair per talent (A run, B run, none run; same seeds, Pact 0, two personas: tapper and rhythm player): boss time-to-kill and
  room damage within ±5-10%; talents that destroy shots or reduce damage need a counter per room before tuning. Human pick rate > 60% over time = dominant (009).

### Blade (base; Maciej's tree from decision 015, the council's changes are proposals to him)

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Long Edge | Longer reach, narrower swing | hits 1-2: reach 88 → 102, arc 130° → 90°; **hit 3 unchanged (92, 130°)** (proposal) | swept area of hits 1-2 −7% (8 785 → 8 171 px², computed) | derived combo table in `bladeCombo()`; art reads the copy |
| 1 B | Quick Hands | Faster swings, lighter hits | hits 1-2: timings ×0.8, damage −17%; **hit 3 unchanged** (proposal) | DPS of hits 1-2 ×1.04 (computed); +25% procs on hits 1-2; heavy hit 3 not more often | `hitTiming` with a per-hit factor; damage in the derived table |
| 2 A | Rooted Spin | Spin where you stand | no lunge; radius 90 → 110 | the gap-closer (+49% area, computed; nothing on a single boss) | `startSpecial`: lunge 0; `spinBurst` radius from the copy |
| 2 B | Piercing Lunge | The lunge cuts through | the lunge hits each foe on its path (20, Special); spin radius 90 → 70; **a foe takes the path hit or the spin, never both** (proposal) | spin area −40% (computed); vs a lone boss 20 instead of 35 | a Set per lunge in the `p.spec` branch of `updatePlayer`; `spinBurst` skips that Set |
| 3 A | Light Feet | Move while you swing, no armour | move while swinging ×0.35 → ×0.65; swing armour off | the ×0.6 armour | `moveMultWhileAttacking` from the copy; `armorNow` |
| 3 B | Footwork Guard | Armour after a dash, not in a swing | armour ×0.6 for 0.25 s after a dash ends, none in swings | armour in swings (cover runs ~0.39 s from the press with the dash invulnerability, computed, Rafał: measure it) | `p.dashArmorT` set where the dash ends; `armorNow` |

Before shipping (015): `meleesum` on the Warden / Kiln bands with Long Edge; Quick Hands must not raise hits into the King's guard.

### Shade (melee II)

Today: daggers 15 per ~0.2 s, reach 64; backstab ×1.5 when you stand > 110° off the foe's facing; vanish (RMB) cd 6 s, 1.4 s, 220 px; ambush = a Special crit.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Flanker | Backstab from the flank | backstab zone > 110° → > 80° off facing (140° → 200° of the circle); ×1.5 → ×1.3 | the bonus; uniform-position average +19.4% → +16.7% (computed) | `RG()` copy: `backDeg`, `backstab`; the gold notch reads the same angle |
| 1 B | Heartseeker | Only dead behind, but deep | zone > 110° → > 140° (80° wide); ×1.5 → ×1.75 | how often it lands; uniform average +16.7% (computed). Foes that face the decoy make it easier (Rafał): log the pick rate | same |
| 2 A | Thick Smoke | Longer smoke, closer foes | vanish 1.4 → 2.2 s; radius 220 → 160; cd 6 → 8 s | reach and tempo | `RG().vanish` copy |
| 2 B | Quick Smoke | Short smoke, more ambushes | vanish 1.4 → 0.7 s; cd 6 → 4 s; **the ambush no longer breaks guards** | half the distraction; guard breaks stay at today's rate or below (floor rule 1) | vanish copy; `atk.noBreak` read by the guard-break tests (`11e`, `16r`) |
| 3 A | Smoke Cloak | Damage halved in the shadow | while hidden, damage taken ×0.5; vanish move ×1.15 → ×1.0; taking damage still ends the vanish | speed in the shadow | `armorNow` when `p.hidden > 0`; `moveMultNow` |
| 3 B | Shadow Run | Run in the shadow, softer ambush | vanish move ×1.15 → ×1.4; the ambush deals ×1.5 instead of a crit | the ambush crit (no duration cut, so no 0.49 s pair with Quick Smoke) | `moveMultNow`; `rogueAttackStart` sets a ×1.5 mult instead of `crit` |

No tier-3 rule-changer yet (see "Open").

### Maul (melee III)

Today: tap = jab 14; hold 0.5 s = full slam 48, r 100, heavy, staggers non-boss foes 0.8 s (then immune 2.5 s); wind armour ×0.5, move ×0.4; Quake 3 × 22, cd 5 s.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Quick Wind | Faster slam, no heavy | wind 0.5 → 0.4 s; slam 48 → 40; radius 100 → 85; stagger 0.8 → 0.5 s; **the slam is not heavy** (non-boss stagger kept) | area −28%; no boss interrupts / guard breaks; 55.6 paper DPS vs 58.5 (computed) | `MC()` copy; `maulSlam` passes `heavy: full && !copy.light` |
| 1 B | Deep Wind | Longer wind, harder slam | wind 0.5 → 0.8 s; slam 48 → 62; radius 100 → 110; stagger 0.8 → 1.2 s; wind armour reduction halved (×0.5 → ×0.75) | 0.3 s more exposed with less armour; 55.4 paper DPS (−5%), DPS × area +15% (computed) | same; `armorNow` |
| 2 A | Fault Line | A longer line of bursts | Quake 3 → 5 bursts; gap 70 → 60; damage 22 → 15; only the last heavy | −32% per burst for a 300 px line (200 today) | `MC().quake` copy |
| 2 B | Epicentre | One quake round you | after a 0.3 s wind-up (wind armour applies): one burst round you, r 110, 50 damage, staggers non-boss foes like a full slam (same immunity), **not heavy**; cd 5 → 7 s | reach, 40% more cooldown, no boss interrupt | `startQuake`: a wind state, then one burst at `first` 0; the stagger block of `maulSlam` as a shared function |
| 3 A | Anchored Wind | Wind without being moved | while winding you cannot be shoved or pulled (hits, gusts, vines); wind armour ×0.5 kept; move while winding ×0.4 → ×0.2 | mobility while winding | one `p.anchored` test in the shared player-knockback / pull paths (grep every source: `hurtPlayer` knockback, Vinelasher pull, gusts) (M) |
| 3 B | Rolling Wind | Walk while you wind, no armour | move while winding ×0.4 → ×0.8; no wind armour | the armour | `windMove` from the copy; `armorNow` |

Counterweight (a hit while winding releases the slam) is **cut** (7 of 7: it pays you for being hit, Bulwark Swings again).

### Bow (base)

Today: tap 18 every 0.4 s; holding charges linearly to ×2 at 0.8 s (pierces all, heavy only at full); move ×0.55 while charging; fan 3 × 22, ±15°, cd 4 s.
**Numbers are given for today's linear charge (rhythm = press-hold 0.4 s, 67.5 paper DPS) and, after the arrow, for a base where only a full draw is a charged shot
(FOR MACIEJ 1).** The tree is built only after that question is answered.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Longshot | Longer draw, heavier arrow | full draw 0.8 → 1.2 s; ×2 → ×2.6 (today) / ×3 (after the fix) | rhythm 69 (+2%), full draw 39 / full draw 45 (computed); fewer heavy hits per second | `bowCfg()`: `chargeTime`, `chargeMult` |
| 1 B | Quick Draw | Shorter draw, no heavy | full draw 0.8 → 0.55 s; ×2 → ×1.6; pierce kept; **not heavy** | rhythm 64.6 (−4%), full draw 52.4 (computed); no stagger / guard break from arrows | same + a `heavy` flag on the copy read in `fireArrow` |
| 2 A | Wide Fan | Five arrows, lighter | fan 3 → 5 arrows (±15° → ±30°); 22 → 13 | 13 instead of 22 when one lands; 66 → 65 when all land (computed) | `fireFan` reads the copy |
| 2 B | Tight Fan | Three arrows on one line | spread 15° → 3°; 22 → 16; cd 4 → 8 s | crowd cover; vs a boss beyond ~200 px 6.0 vs 5.5 per second (+9%), close range 6.0 vs 16.5 (computed) | `fireFan`: `spread`, `damage`, `cooldown` |
| 3 A | Deflecting Draw | A full draw cuts through shots | a full-charge arrow destroys foe shots it touches; move while charging ×0.55 → ×0.3; charged bonus ×0.85 | exposure while drawing, 7.5% of the charged arrow | `updateArrows`: full arrows test `G.projectiles`, set `pr.caught`; counter `shotCut` |
| 3 B | Skirmisher | Walk while you draw, slower draw | move while charging ×0.55 → ×0.85; full draw time ×1.25 (0.8 → 1.0 s) | rhythm 63, full draw 36 (computed); taps unchanged | `moveMultCharging`, `chargeTime` from the copy |

The class's one stops-shots talent: Deflecting Draw. Tier 3's rule-changer: Deflecting Draw.

### Volley (ranged II)

Today: no charge; 14 every 0.3 s (47 paper DPS); arrows plant where they stop (max 6, 6 s); RMB recall: 12 to each foe crossed on the way back to you, cd 4 s.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Close Quarters | Short flight, harder arrows | flight 0.75 → 0.35 s (712 → 332 px); 14 → 15 | range −53%; DPS 47 → 50 (+7%, computed) | `updateVolleyInput` sets the arrow's `life` / `dmg` from the copy |
| 1 B | Through-Shot | Arrows pierce one foe | pierce 0 → 1 (plants behind the second foe); 14 → 11 | −21% per arrow; +57% when two foes stand in line (computed) | `spawnArrow(..., pierce 1, ...)` |
| 2 A | Focal Recall | Call arrows to the cursor | arrows fly to the cursor spot at cast instead of to you; recall 12 → 9 | −25% recall | `startRecall` stores the spot; `updateVolley` flies to it |
| 2 B | Barbed Return | Recall stops in the first foe | recall 12 → 14; each arrow stops at the first foe it meets | no lines through crowds; on a boss 84 vs 72 (+17%, computed) | `updateVolley`: an arrow ends after its first hit |
| 3 A | Tripwire | Planted arrows form tripwires | two planted arrows within 200 px form a line drawn on the floor; a foe crossing it is slowed 30% for 1 s; recall 12 → 10 | −17% recall | segment tests over planted pairs (≤ 15) in `updateVolley`; `applySlow` with its own source; line art (M) |
| 3 B | Arrow Step | Dash to a planted arrow | a dash aimed within 30° of a planted arrow (≤ 200 px) carries you to it, untouchable the whole way; the arrow is picked up | the arrow (and its recall) | `startDash`: pick the arrow, set the dash target, line of sight + floor clamps (M) |

Shaft Cover and Gather (brief) are replaced: Gather was a near no-op (ranged dash use ~15-22 a minute vs a cap of ~50, 011).

### Downpour (ranged III)

Today: the Bow's attack; RMB: rain on a spot (≤ 380 px) after 0.6 s, for 1.2 s, a tick every 0.15 s × 8 = 64 to a foe that stays, r 85, cd 6 s; every tick is a Special hit.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Pinning Draw | A full draw pins a foe | a full-charge arrow no longer pierces; it pins the first non-boss foe 0.5 s: it **stops walking only** (lunges, leaps, charges still travel); the same foe cannot be pinned again for 3 s | pierce | `updateArrows`; `e.pinT` / `e.pinImm` applied to walking velocity in `11_enemies` after `enemyThink` (not to attack movement) |
| 1 B | Quick Nock | No draw, faster taps | no charge; taps every 0.4 → 0.36 s; the card says "no charged arrow (no guard break)" | the charged arrow: pierce and heavy, so no guard breaker against the court; 50 vs rhythm 67.5 today / vs 45 after the fix (computed) | `updateBowInput`: charging never starts; interval from the copy |
| 2 A | Homing Storm | The rain follows its prey | the rain follows the first foe it hits at 100 px/s; tick 8 → 6 | −25% damage | `updateRains`: store the foe's **id** (snapshot-safe), move toward it, capped |
| 2 B | Long Rain | Long, narrow rain | duration 1.2 → 2.4 s; radius 85 → 60; cd 6 → 11 s | area −50%; a foe that stays 64 / 6 s = 10.7 → 128 / 11 s = 11.6 per second (+9%, computed) | `RC()` copy |
| 3 A | Rain Cloak | Your rain shelters you | inside your own rain, damage taken ×0.75; cd 6 → 7 s | position (the rain on you, not on them) and one cast in seven | `armorNow`: inside any active `G.rains` circle |
| 3 B | Stormrunner | Run after you call rain | move ×1.25 for 1.2 s after a cast; cd 6 → 7 s | one cast in seven | `p.boostT` read in `moveMultNow` |

Storm Track (rain drifting to the cursor) became Homing Storm so the rain can never be dragged along as a shelter (Kuba, Marta). Rain Cloak: Tomasz wants a
bot pair before it is built.

### Staff (base)

Today: bursts of 3 × 7 every 0.5 s (42 paper DPS), ~450 px, move ×0.7 while firing; Charge +1 per hit (max 12); rune 26 + 3.5 / Charge, r 78 + 2 / Charge, 0.75 s, cd 4.5 s;
a full-Charge rune is heavy.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Lance | One bolt that pierces | a burst is one bolt of 21 that pierces every foe; Charge +1 per foe hit | vs one target: procs −67%, Charge 6 → 2 a second (~9 at each rune: 57.5 / r 96 instead of 68 / r 102, computed) | `staffCfg()`: `burst` 1, pierce, damage |
| 1 B | Scatter | Four bolts, close range | 4 bolts (±3°, ±9°) of 5; range 450 → 300 px | −33% range; −5% per burst (20 vs 21); procs +33% when all land (computed) | copy: `burst`, `spread`, `bolt.damage`, `bolt.life` |
| 2 A | Snap Rune | A quicker, smaller rune | delay 0.75 → 0.35 s; radius ×0.85; **never heavy** | area −28% (computed); no interrupt / Bulwark break even at full Charge | `castRune` / `runeStats` from the copy |
| 2 B | Echo Rune | The rune erupts three times | erupts, then twice more 0.5 s apart at 40%; cd 4.5 → 7 s; only the first is heavy | a foe that stays +16% per second of cooldown, one that walks out −36% (computed) | an echo counter on the rune in `updateRunes` (snapshot: `G.runes` is room state) |
| 3 A | Charge Ward | Full Charge takes a blow | at full Charge (12), a hit taken is halved and spends all Charge; at most once per 4.5 s | the full rune you were about to cast | `armorNow` + a ward clock; the full-Charge ring must be visible (Ola: a card on a resource the player barely watches) |
| 3 B | Strafing Casts | Walk freely while casting | move while firing ×0.7 → ×1.0; bolt range ×0.75 (450 → 335 px) | range (with Scatter ~225 px, computed) | `moveMultFiring`, `bolt.life` from the copy |

### Glyphs (magic II)

Today: Staff bolts; RMB sets a trap rune (max 3) that arms in 0.6 s and erupts when a foe steps within 0.75 of its radius (fades after 10 s: 15 of 509 logged
Glyphs faded, computed), cd 2.5 s; it spends all Charge.

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Repelling Bolts | Bolts push foes back | bolt knockback 70 → 160; 7 → 6 | −14%; push on a foe hit by every bolt 42 → 96 px/s (computed; Brutes 20%, Elites 8%, bosses none) | bolt copy; rule 3 (telegraphs at the live position) |
| 1 B | Drawing Bolts | Bolts pull foes in | bolt knockback 70 → −60 (toward you); 7 → 6 | −14% and foes reach you sooner (~36 px/s pull, computed) | same; `hitEnemy` already applies `kx * kb` |
| 2 A | Chain Glyphs | One eruption sets off the rest | an erupting glyph sets off every armed glyph within 220 px, 0.1 s apart (each with the Charge it was set with) | your other traps go at once | a fuse on nearby glyphs in `updateGlyph` (snapshot-safe) |
| 2 B | Mine Field | More glyphs, smaller | max 3 → 5; radius ×0.75 | area −44% per glyph (computed) | `VC().glyphs` copy; `castGlyph` radius factor |
| 3 A | Warding Glyphs | Glyphs stop shots | a foe shot that crosses an armed glyph is destroyed; the glyph breaks without erupting | that trap and its damage | `updateProjectiles` tests armed glyphs (`pr.caught`; the glyph removed in the rune pass, never spliced inside the projectile loop) |
| 3 B | Fleet Glyphs | Run after you set a glyph | move ×1.3 for 0.8 s after a cast; arm 0.6 → 0.9 s | slower traps | `p.boostT`; `arm` from the copy |

The class's one stops-shots talent: Warding Glyphs.

### Binder (magic III)

Today: Staff bolts; RMB spends all Charge on a demon: 14 + 0.5 / Charge a blow (20 full), wind 0.22 + rest 0.45 s (~30 paper DPS), lives 5 + 0.4 / Charge (9.8 s full),
cd 9 s (so it is up almost all the time, computed), ×0.5 to bosses, its blows carry no boons; Cinder Burst / Hoarfrost / Reaping do nothing for Binder (014).

| Tier | Talent | Headline | Numbers | Costs | Build |
|---|---|---|---|---|---|
| 1 A | Marking Bolts | The demon goes for your mark | the demon attacks the foe your bolts last hit (within its 380 px leash); bolts 7 → 6 | −14% bolt damage | `allyTarget` prefers `G.lastBoltHit` (an id, set in `boltImpact`) |
| 1 B | Spike Bolts | Bolts pierce one foe | each bolt pierces one foe; 7 → 5 | −29% on one target; +43% when two stand in line (computed) | bolt copy: `pierce` 1 |
| 2 A | Greater Demon | A bigger, slower demon | blow 20 → 32 (full); wind 0.22 → 0.4 s, rest 0.45 → 0.6 s; heavy **vs non-boss foes only**, at most once per foe per 2.5 s, never a boss's `onHit`; life ×0.8 (9.8 → 7.8 s) | per cooldown 269 → 250 damage (−7%, computed) | `SC()` copy; `allyHit` takes `heavy` and calls `e.def.onHit` for non-boss foes with a per-foe clock |
| 2 B | Bound Strikes | The demon carries your Special | the demon's first blow after each summon counts as your Special hit (Special boons apply, so Cinder Burst, Hoarfrost and Reaping work for Binder); demon life ×0.6 (9.8 → 5.9 s full) | uptime 9.8 → 5.9 s of 9 (computed) | the first blow per summon goes through `hitEnemy(e, dmg, { kind: 'special' })` instead of `allyHit`; life from the `SC()` copy |
| 3 A | Blood Bond | The demon takes half your wounds | while the demon lives, half of each hit you take drains its life instead (1 s per 8 damage, guessed) | demon uptime | `armorNow` (×0.5) + drain the ally's `life`; no demon = full damage |
| 3 B | Soul Swap | Dash to swap with the demon | a dash aimed within 30° of the demon (≤ 200 px) swaps your places, untouchable the whole way; each swap −3 s of its life | demon life | `startDash`: angle test, move `p` and the ally, line of sight + floor clamps |

Changed from the brief: Lion's Share → Spike Bolts (4 : 3; it weakened the weakest variant and broke the tier-1 axis); Taunting Demon → Blood Bond (Taunting
needed a second decoy behind the Proxy, Agnieszka; it was 014's open aggro question made a choice, Marta; and Guardian Demon, its round-2 stand-in, was Rain Cloak
again, Iga). Kuba's **Bound Strikes** (the demon's first blow per summon carries your Special boons; demon life ×0.6) fixes Binder's three dead Special boons:
it is a tier-2 talent, kept as an alternative for Twin Imps (FOR MACIEJ 5).

## Cost (Agnieszka, guessed)

The frame (accessors for every reader, `armorNow`, `G.tal`, save, log, texts, replay test): **L**. Cheap talents (copies only): Flanker, Heartseeker, Thick / Quick
Smoke, Quick / Deep Wind, Fault Line, Rolling Wind, Longshot, Quick Draw, Wide / Tight Fan, Skirmisher, Close Quarters, Through-Shot, Barbed Return, Long Rain,
Stormrunner, Lance, Scatter, Snap Rune, Strafing Casts, Repelling / Drawing Bolts, Mine Field, Fleet Glyphs, Spike Bolts, Long Edge, Quick Hands, Light Feet.
Medium: Piercing Lunge, Rooted Spin, Footwork Guard, Smoke Cloak, Shadow Run, Epicentre, Anchored Wind, Deflecting Draw, Focal Recall, Tripwire, Arrow Step, Pinning Draw,
Quick Nock, Homing Storm, Rain Cloak, Echo Rune, Charge Ward, Chain Glyphs, Warding Glyphs, Marking Bolts, Greater Demon, Bound Strikes, Blood Bond, Soul Swap.
Order (decision 015 + this round): frame + tier 1 of all nine (after HD-026's playtest), then tiers 2-3 of the bases, then tiers 2-3 of each new variant (FOR MACIEJ 3).

## Open (said honestly)

- Tier 3 is still mostly "take less damage on a condition" (A) and "move more" (B) (Iga). Rule-changers now: Footwork Guard, Anchored Wind, Deflecting Draw, Tripwire,
  Arrow Step, Warding Glyphs, Blood Bond, Soul Swap. Shade, Downpour and Staff have none on tier 3. Not fixed in this session: better after the variants are played.
- Nothing opens after Pact 8 (Iga). Her proposal, per-talent records, is FOR MACIEJ 4.
- No numbers were measured: bot pairs and the human pick rate are the check, not this table. The new variants were never played by a human (Shade, Maul, Downpour, Binder).
- Not tested: nothing was built or run in this session.

## FOR MACIEJ TO DECIDE

1. **Bow charge (7 of 7: fix first):** today's linear charge makes press-hold-0.4 s the best rhythm (67.5 vs 45 paper DPS, computed; your logged Bow dealt 53-55
   per second, 011). Fix the base so only a full draw is a charged shot (its own build; moves `PACT0_BASE` and the Weekly ruleset; KNOWN_ISSUES #158), or keep it and
   price the Bow / Downpour talents on the rhythm (the "today" numbers above). The Bow and Downpour trees wait for this answer.
2. **The Blade tree (yours from 015):** Quick Hands and Long Edge on hits 1-2 only (7 of 7), and Piercing Lunge "path or spin, never both". Yes / no.
3. **When to build tiers 2-3 of the six new variants:** after a human win with that variant (6 of 7), after a Pact 4 win with it (Iga), or together with the bases
   (your "all now"; the council 7 of 7 against building talents for variants nobody has played).
4. **Per-talent records** (Iga): "won at Pact N with Heartseeker" on the talent card and in the goals; no power, reuses `run.talents`. With the frame, later, or never.
5. **Binder tier 2 B:** Twin Imps (as above) or Kuba's Bound Strikes (the demon's first blow per summon carries your Special boons, so Cinder Burst / Hoarfrost /
   Reaping work again; demon life ×0.6). Bound Strikes also answers HD-023 for Binder.
6. **The rules 1-6 above** (heavy-timing floor, procs pricing, telegraphs follow the body, one stops-shots talent per class, carries ≤ 200 px untouchable, a
   rule-changer on tier 3): adopt as binding for every future talent and variant?
7. Prototype note: `prototypes/talents.inject.js` still shows the tier-3 gate as "Pact 6 win or a feat"; the decided gate is a win at Pact 8 (text fix when the frame is built).

## How to undo

Nothing is built. When built: each talent behind `G.tal` (none = the plain variant), its numbers in `CONFIG.talents`; a single talent can be removed from the
tree without a save reset (an unknown id reads as none).

## Maciej's answers (2026-10-26 11:30)

1. **Bow charge: fix the base first** (the council's recommendation): only a full draw is a charged shot. Its own build before the talents (moves
   `PACT0_BASE`, bumps the Weekly ruleset; HD-051, #158). The Bow / Downpour trees use the "after the fix" numbers.
2. **Blade tree: as the council recommends:** Quick Hands and Long Edge on hits 1-2 only (hit 3 unchanged); Piercing Lunge: a foe takes the path hit or the spin, never both.
3. **Build tiers 2-3 at once**, for every variant (not only the bases, not after a human win): "a wider field to test gameplay". This overrides the council's
   6 : 1 for waiting; the trees of the four unplayed variants get corrected after the playtest, as decided this morning.
4. **Records: per variant rather than per talent** ("not sure"). Session note: per-variant records already exist (`Pact.data.bestV`: best win per variant;
   `Save.data.vprog`: runs and wins, shown under each variant card). Proposed as the cheap middle: the record also stores the talents it was won with
   (`rec.tal`), shown on the variant's card; no per-talent goal grid. Not decided.
5. **Binder tier 2 B: "git"**, read as yes to Kuba's **Bound Strikes** (the demon's first blow per summon carries your Special boons; demon life ×0.6),
   replacing Twin Imps (table above updated). If "git" meant Twin Imps, it is one table row to swap back.
6. **Rules 1-6: adopted for now**, to be edited later.
7. **Prototype gate text:** fixed in `prototypes/talents.inject.js` ("Win at Pact 8").

Built: **0.97.73** fixes the Bow charge (`CONFIG.bow.partialCharge` false; HD-051). **0.97.74** builds the frame, the class panel and all 54 talents
(numbers as in the tables, Bound Strikes for Binder 2 B; Rain Cloak / Stormrunner pay +1 s cooldown and Tripwire ×10/12 recall so tiers combine multiplicatively).

Build plan after these answers: (1) the Bow charge fix, its own build; (2) the talent frame with all three tiers of all nine variants. The frame is L and the
54 talents together are about XL (the cost table above, guessed), so (2) spans several sessions; the order inside it: frame + every tier 1, then tiers 2-3.
