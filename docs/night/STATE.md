# Night 2026-11-07 working state (HD-077)

- Branch: `night/2026-11-07`, base `78abe4e` (v0.97.87, origin/main).
- Start: 2026-11-07T00:10Z. Budget 5 h wall clock: wrap-up from ~04:40Z, hard end 05:10Z.
- heartbeat_handled: 0

## Plan (Maciej's scope, analysis only)

Topic: visual audit of player skills and combat effects. NO changes in `src/`, NO VERSION bump, NO build, nothing on `main`, no saveVersion reset.
Hypothesis to test (Maciej's impression, not a fact): after HD-076 the talent tells (`src/16w_art_tells.js`) look better than the other skill effects.
- A: the other effects lag in quality;
- B: the new tells are only louder and take attention from foe telegraphs.
State plainly what the material shows, including B or "impression not confirmed".

Scope, in order:
1. Player skills, all 9 variants: attacks, Specials, dash, runes, glyphs, rain, Quake, demon, decoy, talent effects.
2. Boon / augment effects (fire, frost, chain lightning, ...).
3. Hit, crit, kill, player damage.
4. Reference only (no proposals): foe telegraphs and shots, bosses.
HUD and menus out of scope.

Method: full effect inventory (function, file, skill, when) -> real frames via Playwright (HD.setManual / step / renderOnce), 1:1 and zoom,
4 biomes, empty arena and crowd; judge at 1:1. Per effect: line width at 1:1, contrast per biome, shape, colour meaning, truth about mechanics,
occlusion of telegraphs in a crowd, draw cost. Compare with 16w without treating it as the reference. Hierarchy: threat > player effects > pretty.
Council: only personas combat and casual, about readability.

Output:
1. `docs/night/2026-11-07.md`: findings, A/B verdict, what could not be judged.
2. `docs/decisions/026-visual-audit.md`: inventory + ranking (readability value, cost S/M/L, risk), each with what is wrong, evidence frame, direction.
3. Mockups (stage 1) for the top 3: still frames from the real game, Today / A / B / C, 1:1 next to zoom, copy-picks button, tested with mouse clicks.
4. New inbox cards on the board, one per topic, no `value`; account for HD-027 instead of duplicating it.

Not judged (for Maciej): GPU, audio, feel of motion.

## Done

## Next
1. Read STATUS, council combat/casual, prototypes/README, 16w, HD-076 decision/notes.
2. Inventory of effects (grep drawing code).
3. Frame capture harness.

## Heartbeats

| k | due | arrived | action |
|---|-----|---------|--------|
