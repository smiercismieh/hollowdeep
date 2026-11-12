# Audit P6: visual style inventory and sound coverage (topics 11 and 14)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-12 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code`, `computed` (script in `tools/audit/`). Audit only: no design (HD-070 is the design topic), no judgement of how anything sounds.

## 1. Question

(11) Which colours, line widths and font sizes does the drawing and UI code use, how do they cluster, where are they inconsistent? A base for HD-070.
(14) Which game events play a sound and which do not?

## 2. Method

- `tools/audit/p6_style.py` -> `data/p6-style.md`: colour literals (#rgb, #rrggbb, rgb(a) numbers, 'r,g,b' strings) in `src/16*.js`, `src/17*.js`,
  `src/08_fx.js`, clustered by hue and lightness; `lineWidth = n` literals; `<n>px` font sizes; counts per module. The named palette `COLORS`
  (`src/01_config.js:524-535`) read by hand.
- `tools/audit/p6_sound.py` -> `data/p6-sound.md`: sounds defined in `src/04_audio.js` vs names played by any `Sfx.play(...)`; every foe and boss wind-up
  state change (`state = '..._w' | windup | crouch | reveal | swell | aim | cast`) in `src/11*.js` and the three boss draw-and-logic modules, and whether a
  sound is played on that line or the next two.
- **Not done:** body scales (the plan names them; not extracted), colours built at run time (palette tables, variables, `rgbOf`), font sizes passed
  through `fitText()` (74 calls in 12 modules compute sizes; only 22 literal sizes exist), loudness and timing of sounds, any listening. No panel (plan: none expected).

## 3. Findings

### 3.1 Colours (`computed`, `data/p6-style.md`)

- 1873 colour literals, **967 distinct**, in the drawing and UI modules; the named palette `COLORS` has 32 entries (`src/01_config.js:524-535`). The
  style lives mostly inline.
- Families by use: grey / white / black 468 (white 151, black 65), orange 359 (210 distinct), red 303 (126 distinct), gold / yellow 223, violet 167, blue 126,
  cyan 122, green 96, magenta 9.
- **Threat red has several near-identical shades:** `COLORS.danger` #ff2d55 (also 41 inline literals), #ff3c5f (51 literals), #ff5a78 (24), #ff3d6e
  (`COLORS.enemyShot`, 6 inline) and #ff3c6e (6). Five distinct reds carry "danger"; four of them are within a few steps of each other, #ff5a78 is lighter.
- Orange is the most varied family (210 distinct in 359 uses): fire boons, the Kiln, Cinderworks foes, embers and UI gold all draw from it.
- Cyan #5ff3ff (`COLORS.cyan`, 38 inline uses) is the one strongly reused accent.

### 3.2 Line widths and fonts (`computed`)

- 496 `lineWidth` literals, **38 distinct values** from 0.55 to 10; the common ones are 2 (94), 1 (61), 1.2 (51), 1.5 (41), 1.6 (31), 3 (28), 2.5 (26);
  many neighbours differ by 0.1 (1.1 / 1.2 / 1.3, 2.4 / 2.5 / 2.6, 4.2 / 4.4 / 4.5 / 4.6).
- Font sizes: 22 literals (8 values, 10-15 px for UI text, 24 and 92 for titles); the rest is computed through `fitText()` (74 calls in 12 modules, plus its definition).

### 3.3 Sound coverage (`computed`, `data/p6-sound.md`)

- 56 sounds defined, all 56 played somewhere; no call plays an undefined name.
- **Foe and boss wind-up states: 36 of 39 start with a sound.** The count is 39 state names (first site per module), not the 59 attacks of P2: the regex
  misses states with other names (`leap_c`, `flood_c` both play sounds; `feed`, `summon`) and wind-ups without a state (death flares, the pollen charge,
  Lords echoes, the volatile blast; none of these has a wind-up sound by the spot-check's partial reading; all are player-caused or long and visible). The three
  wind-up states without a sound:
  - the Swarmer's crouch (`src/11_enemies.js:341`), the most frequent attack in the game (473 telegraphs in 19 human runs, P2);
  - the court foes' riposte wind-up (`src/11e_enemies_court.js:56`) and the King's (`src/16r_boss_king.js:302`): the parry plays 'block' on the same frame
    just before (`16r_boss_king.js:300`, `11e_enemies_court.js:54`), and the strike plays 'pounce' (`16r_boss_king.js:141`, `11e_enemies_court.js:116`); the riposte has no wind-up sound of its own.
- Every boss and every Pact module (echo, affixes) plays sounds (11g 4 calls, 11f 3); the Forge 4, the Weekly 2, talents 2, variants 17.

## 4. Interpretation

1. **The style has no shared scale yet.** (high for the counts) 967 distinct colours and 38 line widths for one 2D game means each module chose its own;
   HD-070 can start from the clusters in `data/p6-style.md`: a handful of reds for threat, the orange family, cyan, violet, and three or four line widths.
2. **Threat red is one meaning spread over five shades.** (mid) Whether players can tell them apart does not matter if they mean the same; it matters that a
   new attack picks the right one: a single named token would settle it.
3. **Sound coverage is nearly complete for threats.** (mid: code only) The riposte's missing wind-up sound sits on P2's main fairness finding: the parry
   'block' is the audible cue, 0.30 s before the strike (0.25 s in phase 3). The Swarmer crouch is silent, probably to avoid noise from packs.

## 5. Proposals (not applied; cost S / M / L, risk)

| # | Proposal | Cost | Risk |
|---|---|---|---|
| A | HD-070 input: named tokens for threat red, player, the three class palettes, UI gold, cyan, and 3-4 line widths; new code uses tokens only | M (design) + S per module to migrate | low (drawing only), Maciej's picks per the mockup method |
| B | A riposte wind-up sound distinct from 'block' (P2 proposals A / C first: measure, then decide) | S | low (audio only); not judged by ear here |
| C | Extract body scales and run-time palettes in a follow-up pass (not done here) | S | none |

## 6. FOR MACIEJ TO DECIDE

1. **Threat red:** one token for all "danger" reds, or are the shades intended (shots vs floor marks vs HP)?
2. **Riposte cue (B):** should the riposte wind-up have its own sound, separate from the parry's 'block'?

## 7. Handoff

- **HD-070 (look):** start from `data/p6-style.md` sections 1-2.
- **P7 (code):** a style token table is also a maintenance proposal (fewer literals); 967 colour literals in drawing code.
- **P8:** the riposte's cue (P2, P6) is a cross-cutting item.

# complete
