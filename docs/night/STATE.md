# Night 2026-11-07 working state (HD-077)

- Branch: `night/2026-11-07`, base `78abe4e` (v0.97.87, origin/main).
- Start: 2026-11-07T00:10Z. Budget 5 h wall clock: wrap-up from ~04:40Z, hard end 05:10Z.
- heartbeat_handled: 0
- Heartbeat ids (send_later, due 01:10Z..06:10Z, 1/6..6/6): trig_01PNvsPcvrW4MmNX1FCCZm3D, trig_01K48wQVmZBYCrEZwoKaozLL, trig_011eqs8fRovuQXJHak9QAzVD, trig_01PUQaqMSg8pcFZSwyi7vpzT, trig_012MERhCAXk33Kp5km2VzK9q, trig_01REfGj4D6xHhVPrFhhmtD8e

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
- 00:45-01:15Z: runs finished (solo 188, crowd 76, foes, cases), council (2/2, two rounds), decision 026, report, mockup 1 (prototypes/hd077/mock1), KNOWN_ISSUES #180, board HD-077 done + HD-078-085 + HD-027 note.
- 00:12Z setup: branch, heartbeats (6), board HD-077 -> doing.
- 00:20-00:45Z harness `prototypes/hd077/audit/` (page lib aud.page.js, driver drv.js, scenes gen.js = solo effects x 4 biomes, gen2.js = crowd occlusion, gen3.js = foe reference). Runs write to the scratchpad (out*/results.json + PNG crops). Foe reference done (bosses could not be driven: they sit idle in a hand-built room; reference uses code values instead).

## Next
- NIGHT DONE (01:15Z): report pushed; delete the remaining heartbeats. Delete this file at the merge.
- (old plan below, all done)
1. Wait for runs A (solo, 188 scenes) and O (crowd, 76) to finish; re-run kill / boon_pyre (fixed: a far foe keeps the room open).
2. Tables from results.json; look at 1:1 crops per biome; ranking.
3. Council combat + casual (readability only).
4. Decision 026, report, mockups top 3 (prototypes/hd077/), board cards.

## Heartbeats

| k | due | arrived | action |
|---|-----|---------|--------|
