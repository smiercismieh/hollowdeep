# Brief 026: visual audit of player skills and combat effects (HD-077, night 2026-11-07)

Council for this topic: **combat** and **casual** only, readability only (Maciej: taste is his; the council is not asked about looks).
Hierarchy no one may break: a readable threat first, the player's effects second, looking good last. No easy modes, no hand-holding.

## Maciej's hypothesis (to test, not to assume)

After HD-076 the talent tells (`src/16w_art_tells.js`, 0.97.87) look better than the other skill effects. Two readings:
- **A**: the other effects lag in quality;
- **B**: the tells are only louder and take attention from foe telegraphs.

## Method (what the numbers are)

Frames from the real game (0.97.87, headless Chromium, 2560×1440 = Maciej's resolution), four biomes, an empty arena and a crowd of six foes
posed mid wind-up around the player plus a hex circle under the feet. Each effect is drawn with its layer on and off; the difference is the effect.
- **p95Y**: brightness (relative luminance 0-1) of the effect's brightest pixels; **contrast**: (p95Y + 0.05) / (floor + 0.05), WCAG-style.
- **redFrac**: share of the effect's pixels in the foes' red / pink hue (330°-18°, saturated, brighter than the floor).
- **nearLeft** (crowd): how much of the foe telegraphs' colour difference (CIE76 ΔE) survives under the player's effects, inside ~100 px of the player,
  worst frame of the effect (1.00 = untouched). **nearCovered**: share of those telegraph pixels the effect paints over at all.
All computed; nothing here comes from a human eye on a real GPU, and no motion was judged.

## Facts

1. **Draw order (code, 16h `drawWorld`)**: every player floor mark (runes, glyphs, rain, Quake, decoy, talent tells) is drawn after every foe
   floor telegraph; player particles (swing smears, rings, bursts, sparks) and damage numbers are drawn after foe shots and aim lines.
2. **Brightness**: foe floor telegraphs peak at p95Y 0.11-0.24 (contrast 2.3-3.2); their meaning is carried by red hue (redFrac 0.5-0.97).
   Foe shots 0.55-0.63 (contrast 6.5-10.8). Player effects peak at 0.8-1.0 (contrast 4-16): every Special and most hits reach white.
3. **Crowd, worst frame, nearLeft (crypt / cinder / root / court)**:
   Maul slam landing 0.60 / 0.59 / 0.68 / 0.71 · Staff rune 0.58 / 0.58 / 0.61 / 0.66 · Cinder Burst (Blade Special) 0.73-0.75 · Blade spin 0.75-0.77 ·
   **Rain Cloak tell 0.77-0.82 (covers 88-93% of the threats around you)** · Glacial Step 0.79-0.80 · Glyph eruption 0.75-0.95 ·
   **Epicentre tell 0.86-0.87** · Maul Quake 0.86-0.89 · **Blood Bond tell 0.87-0.90** · Downpour rain without the talent 0.88-0.93 ·
   **Footwork Guard tell 0.92-0.96** · Shade decoy 0.92-0.94 · Binder demon 0.93-0.94 · **Charge Ward tell 0.95** · Blade swing 0.96-0.97 · Bow fan 0.97-0.98.
4. **Single cases**: a Staff rune laid on a hex circle keeps 0.49 of the hex's contrast (52% of its pixels lose more than half);
   a Brute slam under Downpour + Rain Cloak keeps 0.70-0.74 (the tell alone 0.79-0.81); a Cinder Thrall's death blast under its own kill burst 0.85;
   a Bonecaller shot crossing the Blade spin 0.89 (it is a small object: the loss is on the shot itself).
5. **Colour meaning**: Blood Bond's brand is red (31-73% of its pixels in the threat hue by biome, peak frame; KNOWN_ISSUES #179, kept on the HD-076 prototype); the kill burst
   (ring r×3, dots, sparks) takes the foe's colour, red-brown for the Brute, orange for the Thrall; Soul Swap's ring is red-pink; damage to you is red (correct).
   The Warden's sweep uses the player's cyan swing smear (reference only, 11b 314).
6. **What 16w does that most others do not**: lines 2.2-3.6 px with a dark under-stroke (Epicentre cracks), rims as ellipses at the feet, and every tell reads
   the talent's live state (a closing rim, a cooldown arc, the cast that shelters). Others: the rune preview is a 1.4 px dashed ring at 0.24 alpha; the
   aim marker 0.22; Downpour's circle is 1.6-2 px (contrast ~3.9) until Rain Cloak redraws it at 3-3.6 px near-white; Quake bursts are soft glows;
   every `ringFx` ring thins to 0.5 px as it fades; seven passive states have no art at all (#20, #51).

## Levers (directions, not builds)

- L1 draw order: foe floor telegraphs after the player's floor marks, or the player's floor marks dimmed (55-75%).
- L2 draw order: foe shots and aim lines after player particles and numbers, and / or player particles dimmed (60%).
- L3 colour: Bond violet (the HD-076 alternative), kill burst in a neutral bone colour, Soul Swap ring violet.
- L4 tone down the white-hot cores of Specials and the Maul slam (pillar + w9-10 rings), or shorten them (motion: not judgeable in stills).
- L5 Rain Cloak: keep the shelter readable without making the rain circle the brightest line on the floor (e.g. the feet rim only, the circle as without the talent).
- L6 own-information strokes (rune preview, aim marker, rain circle) up to the 16w weights.

## Questions for the council

1. Which of these costs a human player the most readability of threats in a real crowd? Rank L1-L6.
2. Verdict on Maciej's A / B: do the numbers support "the rest lags", "the tells are only louder", both, or neither?
3. What can only be judged in motion or on a real GPU (list it, do not guess it)?
