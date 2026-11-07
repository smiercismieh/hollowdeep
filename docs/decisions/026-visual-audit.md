# 026: Visual audit of player skills and combat effects (HD-077)

Night 2026-11-07, analysis only (no change in `src/`, no build). Base 0.97.87 (`78abe4e`). Brief: `briefs/026-visual-audit.md`.
Council: combat and casual only, readability only (Maciej's scope). Every number is **computed** from frames of the real game unless marked guessed.
Status: mockup 1 picked (Maciej, 2026-11-07 12:11: "HD-077 m1: podłoga A, wybuchy B, rain cloak B"); prototype 1 in motion (`prototypes/hd077/proto1.inject.js`): "HD-077 p1: wszystkie ok" (17:12). **Built in 0.97.88** (ranks 1-3 and #180). Ranks 4, 5, 7, 8 stay open (cards HD-081, 082, 084, 085).

## The question

Maciej, after HD-076: the new talent tells (`16w_art_tells.js`) look better than the rest of the skill effects. Hypothesis, not fact. Two readings:
**A** the rest lags in quality; **B** the tells are only louder and take attention from foe telegraphs.

## Verdict on A / B

**Both, split by tell, and neither names the biggest problem.**
- **B holds for Rain Cloak.** It turns the rain's edge from a faint ring (peak brightness 0.18-0.27, contrast ~3.8) into the brightest line on the floor
  (0.83-0.84, 3-3.6 px near-white) and, standing in it, covers 88-93% of the threat pixels around you; in a crowd 0.77-0.82 of the threats' signal is left,
  against 0.88-0.93 for the same rain without the talent. B also holds **for Blood Bond's meaning, not its loudness**: 31-73% of its pixels are in the foes'
  red / pink (#179), but in a crowd it costs no more than the Quake (0.87-0.90 left).
- **B does not hold for Epicentre, Footwork Guard or Charge Ward.** They are not louder than what they sit next to: Epicentre peaks at 0.83-0.90
  (the Quake it modifies 0.86-0.97) and leaves 0.86-0.87 of the threats in a crowd (Quake 0.86-0.89, Blade spin 0.75-0.77); Footwork 0.92-0.96 (0.23 s);
  Charge Ward 0.95 (peak 0.52).
- **A holds as craft and own-information, not as threat readability.** What the tells do that most old effects do not: 2.2-3.6 px strokes, a dark
  under-stroke on the cracks, rims as ellipses at the feet, and every tell reads the talent's live state. Against that: the rune preview is a 1.4 px dashed ring
  at 0.24 alpha, the aim marker 0.22, Downpour's edge 1.6-2 px, every `ringFx` ring thins to 0.5 px as it fades, Quake bursts are soft glows, seven passive
  states have no art (#20, #51), and the Maul's slam area has lost its rim (a code bug, #180 below). "Looks better" itself is taste: not measured.
- **The biggest threat cost is in the older effects and in the draw order**, not in the tells: the Maul slam landing (0.59-0.71 left), the Staff rune
  (0.58-0.66; on a hex 0.49), Cinder Burst / the Blade Special (0.73-0.77), Glacial Step (0.79-0.80). Every player floor mark is drawn after every foe floor
  telegraph, and player effects are 3-10× brighter than threats (foe telegraphs peak at 0.11-0.24, contrast 2.3-3.2; player effects 0.8-1.0, contrast 4-17),
  so threat meaning rides on red hue alone (a colour-vision risk nobody has checked).

## Method

- Harness `prototypes/hd077/audit/` (page lib `aud.page.js`, driver `drv.js`; scenes `gen.js` solo, `gen2.js` crowd, `gen3.js` foes, `gen4/5` cases). It loads
  `dist/hollowdeep.html` 0.97.87 in headless Chromium at 1280×720 × devicePixelRatio 2 = 2560×1440 (Maciej's screen), builds a scene with `HD.*`, drives real
  inputs (`Input.down`, `attackAt` ...) and steps the simulation; the HUD, cursor and tips are off. Each effect is rendered twice, its draw functions on and off;
  the difference is the effect. Judged at 1:1; zoom crops only for looking.
- Four biomes (crypt, cinder, root, court); solo scenes against one foe; crowd scenes with six foes posed mid wind-up around the player, a Bonecaller aim
  line and a hex circle under the feet; the worst frame of each effect is kept.
- Metrics: p95Y (brightness of the effect's brightest pixels, relative luminance 0-1), contrast (p95Y + 0.05) / (floor under it + 0.05), threat hue share
  (330°-18°, saturated, brighter than the floor), nearLeft (crowd: the share of the threats' colour difference, CIE76 ΔE, that survives under the player's
  effects within ~100 px of the player), nearCovered (share of those threat pixels painted over at all), nearLost (share losing more than half).
- Limits of the harness: bosses could not be driven in a hand-built room (they idle; only one Thornmother frame, peak 0.40, contrast 4.7); in the root biome
  the Stalker hid from on-hit boon scenes, so those root cells are void (marked "-"); "visible s" is a lower bound from the sampled window.

## Inventory of combat effects (0.97.87)

Layer = the step of `drawWorld` (16h) that draws it. Order of the steps that matter here:
`drawZones / drawFirePools` → `drawHazardsAndRings` → `drawBossTelegraphs` → `drawGroundTelegraphs` → **`drawTalentGround`** → `drawEchoes` → **`drawRunes`, `drawRunePreview`** → **`drawVariantFx`** → `drawPickups` → **`drawAimMarker`** → `drawEntities` (bodies, `drawGhosts`, statuses, `drawTalentOver`, the demon) → **`drawNoParryMarks`** → `drawShaftBeams` → `drawLineTelegraphs` → `drawProjectiles` → **`drawArrows`** → **`drawParticles`** → **`drawTexts`**; after `drawWorld`: **`drawDashMark`**.
Bold = player-made. Every player floor mark is drawn after every foe floor telegraph; player particles and numbers are drawn after foe shots.
Widths are logical px (×2 on Maciej's 2560×1440). "add" = `globalCompositeOperation = 'lighter'` (additive light).

### 1a. Player skills

| Effect | Function (file) | Skill | When | Look (colour, composite, width) | Layer |
|---|---|---|---|---|---|
| Swing smear | `slashFx` → `drawSlash` (08, 16h) | Blade, Shade, Maul jab | every swing, 0.14 s (heavy 0.2 s) | cyan 0.6-0.75 fill, white 0.5-2.5 rim, add; outer edge = reach + 6 | particles |
| Spin burst | `spinBurst` (10_player 449) | Blade Special | end of the lunge, 0.3 s | 2 `ringFx` (width 10 and 4, the 10 one stacks 3 rings upwards), 3 smears, 22 sparks; white / cyan, add | particles |
| Dash | `startDash` (10_player 123), `drawGhosts` (16a) | all | dash | smoke + ring w3 cyan; after-image discs cyan 0.32, add | particles / bodies |
| Dash charges | `drawDashMark` (17j) | all | while a charge is missing | diamonds 4.8 px at the feet, over everything | after drawWorld |
| Armour rim | `drawLookPlayer` → `armorRimOn` (16u) | Blade swing, Maul wind-up, talents | while armour < 1 | white ellipse at the feet | body |
| Aim marker | `drawAimMarker` (17d) | all | always | cyan arc 0.22 alpha, chevron 0.6, width 2 | before bodies |
| Arrows | `drawArrows` (10_player 242) | Bow, Volley, Downpour | in flight | white / cyan shaft, outline 3.5; full draw: glow | after shots |
| Charge ring | `ringFx` (10_player 182, 213) | Bow | full draw, release | cyan ring w3, 0.2 s | particles |
| Fan | `fireFan` (10_player) | Bow Special | cast | ring + 3 arrows | particles |
| Planted arrows, recall | `drawVariantFx` (10b 264-291) | Volley | while planted / on recall | white shaft + cyan fletch, floor ring 0.22; recall: line w1.2 alpha 0.35-0.75, then streak w4 add | variant fx |
| Rain | `drawRains` (10b 824), `castRain` | Downpour Special | 0.x s delay + duration | cyan circle w1.6-2, fill 0.08-0.12, streaks | variant fx |
| Bolts | `drawBolt` (16o 50) | Staff, Glyphs, Binder | in flight | violet core, glow w5 add | after shots |
| Rune | `drawRunes` (16o 69), `runeBlast` (10_player 350) | Staff Special | arm 0.75 s, then blast | violet disc 0.1-0.5 fill, rim 2.6-4.1, turning sigil 1.4-1.8, glow add up to 0.7, `depthCircle`; blast: ring w10 (stacks 3) + ring w4 white + sparks | rune layer |
| Rune preview | `drawRunePreview` (16o 107) | Staff, Glyphs | Special ready | dashed ring w1.4, alpha 0.24 (full 0.4) | rune layer |
| Glyphs | `castGlyph`, `updateGlyph` (10b 296), drawn by `drawRunes` | Glyphs Special | up to 3 armed, erupt on a foe | as the rune | rune layer |
| Demon | `drawDemon` (10b 735), `summonDemon` (10b 600) | Binder Special | its life | dark ink + violet marks, glow 0.14-0.5 add; hits: violet numbers + sparks | bodies |
| Demon marks | `drawDemonMarks` (10b 671) | Binder | foe goes for the demon | violet chevron w2.4 | after bodies |
| Decoy, vanish | `drawDecoy` (10b 441), `startVanish` (10b 351) | Shade Special | decoy life | grey dots + ring w4; dashed w2 | variant fx |
| Shade marks | `drawRogueMarks` (10b 449) | Shade | foe on the decoy / finds you | "?" / "!" / gold notch | after bodies |
| Slam | `maulSlam` (10b 499), `drawMaulMarks` (10b 574) | Maul hold | wind-up and land | wind-up: floor area 0.10-0.28 gold + w2 rims; land: ring w5-9 + `depthBurst` | after bodies / particles |
| Quake | `drawQuakeFx` (10b 550), `updateMaul` (10b 516) | Maul Special | preview + 3 bursts | preview dashed w1.6; bursts `depthBurst` gold, dots | variant fx / particles |
| Talent tells | `drawTalentGround`, `drawTalentOver` (16w) | Epicentre, Footwork Guard, Charge Ward, Blood Bond, Rain Cloak | live talent state | widths 1.6-5 with a dark under-stroke on the cracks, ellipse rims (0.42), gold / white / violet / cyan / **red (Bond)** | after foe floor telegraphs; over the figure |
| Other talent fx | 10c (200, 237, 249, 255, 270) | Charge Ward hit, Soul Swap (**red-pink ring**), Deflecting Draw, Warding Glyphs, Epicentre blast | on trigger | `ringFx` / sparks | particles |

### 1b. Boons and augments (all go through `ringFx`, `sparks`, `dots`, `addP`)

| Effect | Where | Look |
|---|---|---|
| Burn on a foe | `applyBurn` (09_combat 90-96), `drawStatusFx` (16e) | cinders (white → orange → red, add), body tint, tick numbers in the source colour |
| Frost on a foe | 09_combat 126-147, 16e | ice shards, frost motes, tint |
| Chain lightning | `addP bolt` (09_combat 136; 09d 347) | yellow w3 + white w1.2 zig-zag, 0.15-0.18 s, yellow numbers |
| Soul Drain | 09b 402 | pale violet bolt foe → you |
| Frost nova (Glacial Step, Frozen Heart) | `addP frostnova` (09b 382, 09c 93, 10_player 160) | disc + snowflake + 16 ice spikes, 0.5 s |
| Pick-up flash of a boon | 09b 337, 352 | ring w5 + dots in the family colour |
| Combo blasts | `comboBlast` (09c 52) | ring w6 + 18 sparks in the combo colour |
| Augments | 09d 183-347 | rings w3-7 (orange, ice blue, violet, gold, green) + shards / cinders |
| Passive states (Windrunner, Lightfoot, Rhythm, Tailwind, Adrenaline, Mend, Hollow Mark) | none | no art (KNOWN_ISSUES #20, #51) |

### 1c. Hit, crit, kill, damage to you

| Effect | Where | Look |
|---|---|---|
| Hit | `hitEnemy` (09_combat 51-58) | number (white; crit yellow; chain yellow; absorbed blue), 8 sparks (crit 14, faster, yellow), 3 dots in the **foe's colour**, body flash (`drawTinted`) |
| Kill | `killEnemy` (09_combat 185-201) | 16 sparks, 14 dots and a ring w4 r×3 in the **foe's colour**, smoke, a cyan soul wisp, hit-stop, shake |
| Elite / boss death | 09_combat 226 | 4 rings w10 red / peach, 60 dots |
| Damage to you | `hurtPlayer` (09_combat 275-279) | red number, 12 red sparks, red screen edge (`drawScreenOverlays`), shake, hit-stop |
| Low HP | `drawScreenOverlays` (16h 844) | pulsing red screen edge under 30% HP |
| Revive / Second Wind | 09_combat 295-307 | gold or cyan ring w6-10 + dots |

### 1d. Reference (no proposals): foe telegraphs and shots

Ground wind-ups (`drawGroundTelegraphs` 16a 574, roots 16i, court 16q): red fill 0.08-0.34 + red rim w1.5-2.5, a growing inner fill, chevrons; `depthCircle` on circles.
Hazards (`drawHazardsAndRings` 16h 585): red circle w2 + a turning dashed inner ring (green hex, orange fire, gold sun). Rings (Elite, pollen): add, w = thick + 10.
Aim lines (`drawLineTelegraphs` 16a 640): dashed red w2 while tracking, w7 red + w1.8 white (add) when locked. Shots (`drawProjectiles` 16h 673): pink-red trail (add), bone bolt or orb with a dark outline.
Bosses: their own `drawTelegraphs` (Kiln 16f, Thornmother 16j, King 16r, Warden 16d) in the same red language. The Warden's sweep uses the player's `slashFx` (cyan smear, 11b 314).

## Measurements

### Threats (reference, no proposals)

| Threat | peak p95Y | contrast | threat hue |
|---|---|---|---|
| Husk / Thrall / Bulwark lane | 0.18-0.21 | 3.0 | 0.54-0.93 |
| Brute / Elite slam circle | 0.11-0.17 | 2.5-3.1 | 0.50-0.61 |
| Hex / blast circle (4 biomes) | 0.16-0.23 | 2.8-3.2 | 0.28-0.57 |
| Bonecaller / Vinelasher aim line | 0.16-0.24 | 2.6-2.8 | 0.88-0.97 |
| Oathknight cut / Lancer lane | 0.18-0.19 | 2.3-2.6 | 0.95 |
| Stalker reveal / Sporecap swell | 0.16 | 2.6-2.7 | 0.06-0.20 |
| Bonecaller shot in flight | 0.55-0.63 | 6.5-10.8 | 0.10-0.73 |

### Player effects, solo, peak frame

| Effect | p95Y crypt / cinder / root / court | contrast | threat hue (max) | visible s (lower bound) |
|---|---|---|---|---|
| Blade swing | 1.00 / 1.00 / 1.00 / 1.00 | 6.4 / 7.1 / 16.2 / 10.6 | 0.00 | 0.47 |
| Blade Special (lunge + spin) | 1.00 / 1.00 / 1.00 / 1.00 | 10.7 / 10.8 / 10.7 / 7.6 | 0.02 | 0.7 |
| Dash | 0.88 / 0.88 / 0.87 / 0.91 | 7.4 / 7.3 / 7.4 / 5.4 | 0.00 | 0.4 |
| Shade swing | 1.00 / 1.00 / 1.00 / 1.00 | 15.4 / 12.7 / 14.6 / 9.5 | 0.00 | 0.47 |
| Shade vanish + decoy | 1.00 / 1.00 / 1.00 / 1.00 | 13 / 12.1 / 11.8 / 8.5 | 0.01 | 1.6 |
| Maul slam (hold) | 1.00 / 1.00 / 1.00 / 1.00 | 10.9 / 11.1 / 9.8 / 8.3 | 0.01 | 1 |
| Maul Quake | 0.94 / 0.86 / 0.96 / 0.97 | 14.8 / 14.7 / 14.6 / 10.6 | 0.00 | 1 |
| Bow draw | 1.00 / 1.00 / 1.00 / 1.00 | 4.5 / 4.3 / 4.4 / 3.2 | 0.00 | 0.93 |
| Bow full shot | 1.00 / 1.00 / 1.00 / 1.00 | 7.7 / 6.7 / 15.7 / 9.7 | 0.04 | 0.2 |
| Bow fan | 1.00 / 0.99 / 0.99 / 0.99 | 7.5 / 12.8 / 11.7 / 9.3 | 0.01 | 0.27 |
| Volley recall | 0.44 / 1.00 / 0.45 / 1.00 | 7.8 / 4.3 / 7.6 / 4.9 | 0.03 | 0.67 |
| Downpour rain | 0.20 / 0.18 / 0.20 / 0.27 | 4 / 3.7 / 3.8 / 3.8 | 0.03 | 3 |
| Staff bolts | 1.00 / 1.00 / 1.00 / 1.00 | 5.3 / 5.8 / 8.1 / 6.2 | 0.11 | 0.67 |
| Staff rune | 0.88 / 0.87 / 0.90 / 0.94 | 14.1 / 14.6 / 14.2 / 11 | 0.00 | 0.87 |
| Glyphs (eruption) | 0.95 / 0.95 / 1.00 / 1.00 | 15.9 / 16.4 / 15.2 / 12.1 | 0.00 | 0.6 |
| Binder demon | 1.00 / 1.00 / 1.00 / 1.00 | 13.3 / 13.1 / 15.2 / 9.9 | 0.09 | 2 |
| **Epicentre tell** | 0.83 / 0.85 / 0.86 / 0.90 | 11.3 / 10.5 / 10.5 / 8.2 | 0.00 | 0.3 |
| **Footwork Guard tell** | 0.99 / 0.99 / 0.99 / 0.99 | 9 / 9.5 / 7.5 / 6 | 0.01 | 0.23 |
| **Charge Ward tell, ready** | 0.52 / 0.52 / 0.52 / 0.53 | 4.8 / 4.4 / 4.7 / 4.1 | 0.02 | 0.02 |
| **Charge Ward tell, cooldown** | 0.54 / 0.54 / 0.55 / 0.57 | 6.8 / 5.4 / 5.1 / 4.1 | 0.08 | 0.02 |
| **Blood Bond tell** | 0.67 / 0.67 / 0.64 / 0.66 | 7.7 / 7.5 / 8.8 / 6.8 | 0.73 | 0.27 |
| **Rain Cloak tell** | 0.83 / 0.84 / 0.83 / 0.84 | 8 / 9.1 / 9.2 / 6.4 | 0.03 | 1.8 |
| Armour rim (swing) | 1.00 / 1.00 / 1.00 / 1.00 | 17.2 / 15.4 / 16.4 / 10.8 | 0.00 | 0.02 |
| Burn on a foe (Searing Edge) | 1.00 / 1.00 / - / 1.00 | 9 / 6.6 / - / 6.1 | 0.15 | 0.8 |
| Frost on a foe (Frostbite) | 1.00 / 1.00 / - / 1.00 | 10.2 / 8 / - / 7 | 0.01 | 0.8 |
| Chain lightning (Static Strike) | 1.00 / 1.00 / 1.00 / 1.00 | 7.8 / 7.9 / 14.6 / 7 | 0.13 | 0.53 |
| Blazing Wake | 0.85 / 0.86 / 0.89 / 0.92 | 5 / 4 / 4.4 / 3.9 | 0.01 | 0.8 |
| Glacial Step nova | 0.47 / 0.48 / 0.49 / 0.53 | 7.3 / 7.3 / 6.8 / 5.9 | 0.01 | 0.8 |
| Dash Strike | 1.00 / 1.00 / 1.00 / 1.00 | 9.2 / 7.7 / 6.9 / 5.5 | 0.01 | 0.53 |
| Soul Drain | 1.00 / 1.00 / 1.00 / 1.00 | 11.1 / 8.1 / 6.7 / 5.3 | 0.01 | 0.53 |
| Cinder Burst (+ Blade Special) | 1.00 / 1.00 / 1.00 / 1.00 | 10.4 / 10.7 / 10.5 / 7.5 | 0.03 | 0.67 |
| Arc Furnace (combo) | 1.00 / 1.00 / - / 1.00 | 9.2 / 6.8 / - / 5.9 | 0.15 | 0.53 |
| Damage to you | 1.00 / 1.00 / 1.00 / 1.00 | 7.1 / 7.2 / 7.1 / 6.1 | 0.40 | 0.33 |

"Threat hue" above 0.1 on the player side: Blood Bond (0.31-0.73), damage to you (0.36-0.40: correct, it is a threat), burn and Arc Furnace (0.11-0.15: the
fire's red end), chain lightning (0.05-0.13), Staff bolts (up to 0.11), and the kill burst of a red / orange foe (a Thrall kill 0.12-0.34; a Husk kill 0).

### Crowd: how much of the threats around you is left (worst frame; crypt / cinder / root / court)

| Effect | nearLeft | nearCovered | nearLost |
|---|---|---|---|
| no player effect | 1.00 | 0.00-0.01 | 0.00 |
| Maul slam (wind-up area, then landing) | 0.60 / 0.59 / 0.68 / 0.71 | 0.50-0.67 | 0.31-0.42 |
| Staff rune (arming, then blast) | 0.58 / 0.58 / 0.61 / 0.66 | 0.72-0.84 | 0.18-0.31 |
| Cinder Burst (with the Blade Special) | 0.73-0.75 | 0.57-0.60 | 0.22-0.23 |
| Blade Special | 0.75-0.77 | 0.56-0.60 | 0.15-0.16 |
| **Rain Cloak tell** | 0.77 / 0.80 / 0.77 / 0.82 | 0.88-0.93 | 0.05-0.06 |
| Glacial Step | 0.79-0.80 | 0.62-0.68 | 0.10-0.12 |
| Glyphs (eruption) | 0.85 / 0.75 / 0.91 / 0.95 | 0.10-0.32 | 0.04-0.25 |
| **Epicentre tell** | 0.86-0.87 | 0.12-0.18 | 0.16-0.17 |
| Maul Quake | 0.86-0.89 | 0.24-0.30 | 0.09-0.11 |
| **Blood Bond tell** | 0.87-0.90 | 0.32-0.37 | 0.09-0.12 |
| Downpour rain (no talent) | 0.88-0.93 | 0.43-0.58 | 0.01 |
| **Footwork Guard tell** | 0.92-0.96 | 0.22-0.37 | 0.03-0.07 |
| Shade decoy | 0.92-0.94 | 0.12-0.15 | 0.06-0.08 |
| Binder demon | 0.93-0.94 | 0.10-0.13 | 0.05-0.07 |
| Volley recall | 0.90-0.96 | 0.06-0.11 | 0.03-0.09 |
| **Charge Ward tell** | 0.95 | 0.13-0.14 | 0.02 |
| Blade swing | 0.96-0.97 | 0.08-0.10 | 0.02 |
| Bow fan | 0.97-0.98 | 0.03-0.04 | 0.02-0.03 |

Single cases (`gen5.js`): a Staff rune laid on a hex keeps 0.49 of the hex (crypt 0.46 near, court 0.46); a Brute slam under Downpour + Rain Cloak 0.70-0.74
(the tell alone 0.79-0.81); a Cinder Thrall's death blast under its own kill burst 0.85; a Bonecaller shot crossing the Blade spin 0.89 (the shot is small: the
loss falls on the shot itself). Evidence frames: `prototypes/hd077/frames/*.webp` (2560×1440 crops at 1:1; `_occl` = with the player's effects, `_noP` / `_noT` = the same frame without them).

## Ranking of places to improve

Value = for threat readability first, then the player's own information. Cost: S part of a session, M one, L several. Risk = how much the estimate and the
outcome can move. Nothing here is built; every visual change goes mockup → prototype → build with Maciej's pick at each step.

| # | What is wrong | Evidence frame | Direction | Value | Cost | Risk |
|---|---|---|---|---|---|---|
| 1 | **Player floor marks are drawn over foe floor telegraphs** (runes, glyphs, rain, Quake preview, decoy, talent tells; `drawWorld` order). The Maul slam area is drawn even later, after the bodies (`drawMaulMarks` in `drawNoParryMarks`). | `case_rune_on_hazard__crypt_occl` (+ `_noP`), `occ_staff_rune__cinder_occl`, `occ_maul_atk__cinder_occl` | Foe floor telegraphs after the player's floor marks (A), or the player's floor marks dimmed (B), or both (C). Mockup 1, topic 1. | high | S (the Maul area: S-M, it shares a layer with marks that must stay over bodies) | mid: your own circles get crossed by red; drawing only, Pact 0 untouched |
| 2 | **Special / slam / blast bursts reach white** (pillar + rings ≥ 6 px, heavy smears, frost nova), 0.59-0.80 of the threats left in a crowd; player particles and numbers are also drawn after foe shots. | `occ_maul_atk__cinder_occl`, `occ_blade_spec__crypt_occl`, `occ_boon_cinder__crypt_occl`, `case_thrall_kill__cinder_occl` | Dim only the big bursts (B), or all particles (A); shots on top as a separate small step (C). Must then be judged in motion against the wind-ups it overlaps (Rafał's condition). Mockup 1, topic 2. Overlaps HD-027. | high | M | high: the feel of a hit lives here; stills cannot judge it |
| 3 | **Rain Cloak makes the rain the brightest line on the floor** (B confirmed). | `case_slam_under_rain__court_occl`, `occ_tal_raincloak__crypt_occl` (+ `_noP` = the same frame without the tell) | Keep the feet rim (the true answer to "am I sheltered"), the edge in rain colour, no white, no fill (B), or the feet rim only (A). Mockup 1, topic 3. Revisits Maciej's HD-076 pick with a crowd measurement. | mid-high | S | low |
| 4 | **Red on the player side**: Blood Bond's brand (#179), the kill burst in the foe's colour (Brute red-brown, Thrall orange, elite deaths red), Soul Swap's red-pink ring. | `tal_bond__court_1x`, `h_brute_kill__cinder_t10_1x` (a Thrall kill) | Bond violet (the HD-076 alternative, one line), kill burst in a neutral bone colour, Soul Swap violet. Mockup frames were made and left out of the first mockup (top 3 only); `mock.page.js` keeps both hooks. | mid | S | low |
| 5 | **Own information is faint**: rune preview 1.4 px at 0.24, aim marker 0.22, Downpour's edge 1.6-2 px (contrast ~3.8), recall line 1.2 px, `ringFx` thinning to 0.5 px. | `rain_spec__crypt_1x`, `staff_rune__crypt_1x` | Bring them to the 16w weights (2-3 px), but only together with #1 (council: thicker own strokes over red rings undo #1). | mid (own info) | S | mid |
| 6 | **The Maul slam area has no rim** (most likely since 0.97.75, HD-053; not confirmed in git): a `//` comment in the middle of the line swallowed `strokeStyle` and `stroke()` (10b line 584), so the gold rim that turns white at 85% wind is never drawn. KNOWN_ISSUES #180. | `maul_atk__crypt_1x` | Move the comment to the end of the line (a bug fix, one line); then judge the white "about to land" rim together with #1. | mid | S | low |
| 7 | **Damage numbers pile up**: overlapping numbers ("6868", "2222") and drawn over foe shots. | `occ_glyphs__root_occl`, `maul_spec__crypt_1x` | Offset or merge same-target numbers; draw them under shots (part of #2's C). Motion needed. | low-mid | S-M | low |
| 8 | **Quake bursts are soft glows** next to Epicentre's crisp cracks (inconsistent within the Maul; the Quake already has HD-057's preview and fault line). | `tal_epicentre__crypt_1x` vs `maul_spec__crypt_1x` | Give the burst a rim at its true radius in the 16w stroke language. | low | S-M | low |
| 9 | **Seven passive states and Hollow Mark have no art**; Shade's crit-window tell is provisional (#20, #51, #164). | - | Already the scope of **HD-027** (new effect animations, after full tests): no new card, a note on HD-027. | mid | L | mid |

Reference, no proposal (foe side): the court's bright floor lowers every contrast (player effects 6-11 there against 7-17 elsewhere; foe telegraphs 2.3-2.8);
the Warden's sweep uses the player's cyan swing smear (`11b` 314); colour-vision safety of the red-only threat code is unchecked.

## Council (combat "Rafał", casual "Ola"; brief + four evidence sheets; two rounds)

| | Round 1 | Round 2 (FINAL) |
|---|---|---|
| Rafał (combat) | L1 > L4 > L5 > L3 > L2 > L6. The player is told "the slam lands here" and cannot see the edge he has to clear. B for Rain Cloak and Bond's hue; neither for Epicentre / Footwork / Ward; A for own-information strokes. | Same. Condition on L4: shortening a white core must be judged in a motion prototype, measured against the foe wind-ups it overlaps, before anyone dims it. L6 last and only with L1. |
| Ola (casual) | L1 > L4 > L5 > L3 > L2 > L6. "I won't see the slam circle I'm standing in, and I'll die without knowing why." Same A / B split. | Same; accepts L6 only together with L1. |

Vote: 2 / 2 for top 3 = L1 (floor order), L4 (white bursts), L5 (Rain Cloak). No conflict. (The council saw an earlier Bond figure of 28% threat hue from one
frame; the peak-frame figure is 31-73%. It does not change their ranking.) Their red flags are in the night report's "could not be judged".

## Mockup 1 picks and prototype 1 (2026-11-07)

Picks: **floor A** (foe floor telegraphs drawn after the player's floor marks), **bursts B** (only the big bursts at 50%), **Rain Cloak B** (the edge in the rain
colour, 2-2.6 px, no white, no fill; the feet rim stays). Prototype 1 plays them in the real game on live state (seven loadouts: Staff rune, Glyphs, Downpour +
Rain Cloak, Maul, Maul + Epicentre, Blade + Cinder Burst + Glacial Step, Shade decoy; an endless crowd of the biome's foes; four biomes). Each pick toggles alone
(Z / X / V), O = all today. Two things the mockup did not show are in it: with floor A the Maul's slam area moves to the floor layer too (key M puts it back over
the telegraphs, as today), and the slam rim of #180 is restored (key R).
- How bursts B is drawn live: per particle, in the original order; a big particle draws with every `globalAlpha` it sets halved (an instance accessor on the
  context during that particle). Equivalent to the mockup's frame blend for additive particles. Draw cost: headless render times were bimodal (36 or 72 ms a
  frame on 2 CPU cores, regardless of the option), so no cost can be read from them; a Lab bench on Maciej's GPU is the measure if the build keeps this route.
- Rafał's gate (white core against the wind-ups it overlaps), computed (`audit/corecount.js`, 60 Hz frames, white = added brightness > 0.6 over more than
  400 px² within 110 × 80 px of the player): Blade spin 11 frames today → 0 with B (peak 5911 → 327 px²); Cinder Burst 10 → 0 (4756 → 396); Glacial Step 3 → 0;
  Staff rune blast 13 → 5 (4185 → 705); **Maul slam 25 → 23 frames (6360 → 977 px²)**: B shrinks the slam's white core to about a sixth but not its length;
  25 frames = 0.42 s, longer than a Husk's 0.35 s wind-up. Whether that matters is for the motion test.

## Build 0.97.88

- `drawWorld` (16h): the player's floor marks first (talent tells, runes, glyphs, variant fx, the Maul's slam area), then every foe floor telegraph.
- `drawMaulArea` (10b): the slam area out of `drawMaulMarks` (which keeps the stagger-immunity rings over the bodies), into the floor layer; the rim restored (#180).
- `bigBurst` + `CONFIG.feel.bigBurst` (alpha 0.5, ringWidth 6, ringR 60): applied per particle inside `drawParticles` (every alpha the four big types set is
  multiplied, so the result equals the prototype's halving). A foe's own particles are tagged in `addP` while `FX_FOE` is set around the foes' update passes
  (15_update); `killEnemy` clears it, so a kill's burst is always the player's. The prototype dimmed foe bursts too (no boss was in it); the build does not,
  because foe effects were reference only in this audit.
- `tellRain` (16w): pick B. Regression: "visual audit 0.97.88"; "talent tells 0.97.87" now expects no fill for Rain Cloak.
- Maciej's picks for M (the slam area under the telegraphs) and R (the rim) were not in the prototype's copy line (a fault of the copy button: it copied only
  the three topics); the build uses the prototype's defaults he tested (M under, R on). If he switched either, say so.

## What the next step must show (gates)

- #1: in a prototype, a crowd with runes / rain / the Maul wind-up where every threat edge and its timing fill stay visible, and your own circles stay findable.
- #2: frame counts of white-core overlap with foe wind-ups (Rafał), and Maciej's verdict on the feel of hits in motion on his GPU.
- #3: you can tell inside from outside the rain at a glance, and the rain edge is never brighter than a threat rim.

## How to undo

Nothing to undo: no code changed. The harness, the mockup scripts and 25 evidence frames (1.2 MB) live in `prototypes/hd077/`; the full frame set
(about 600 PNGs) stayed in the night session's scratchpad. Rebuild everything with `node prototypes/hd077/audit/drv.js prototypes/hd077/audit/gen.js <out>` (see the folder's README).
