# Decision 021: the look of the weapon variants (HD-019, stage 1 = mockup), 2026-11-01

Three mockup rounds, still frames from the real game at 1:1 (and a 2x view) on the CURRENT figure skeleton (0.97.81). Nothing is built or prototyped in motion.
Files: `prototypes/weaponlook/` (`round1..3.inject.js` = the scripts for `python prototypes/game-proto.py <inject.js> <out.html>`, `mockup-round1..3.html` = exactly what Maciej received).
The scripts need `dist/hollowdeep.html` of 0.97.81 (it is in `dist/versions/`); they replace only `drawSideSword` (Maul, Shade) and `drawBow` and read nothing from `src/` they do not already use.

## Final picks (Maciej, 2026-11-01 22:28)

| Variant | Pick | Notes |
|---|---|---|
| Maul | **R1-A Sledge** (a steel block on a banded haft) | R3-F (flanged maul) was the alternative; the difference is small |
| Shade | **hybrid, NOT drawn yet:** R1-C Shard's pointed blade + R3-D Stiletto's visible cross-guard and grip | the ribbon off the pommel (Shard) is unspecified: decide in the motion prototype |
| Bow | **R3-E Longbow** (a plain D curve, wrapped grip, horn nocks; height 21 at x1.4) | R2-E (horn-nocked recurve) "had something"; R3-D is its rounded version |
| Volley | **R1-C Cord reel** (bone tips, a spool with a cyan cord) | nothing from rounds 2-3 was wanted |
| Downpour | **R1-A Sky bow** (tall, blue gem, pennants; height 24, x1.7 in round 1) | nothing from rounds 2-3 was wanted |

Maciej: the bow sizes are to be unified (one scale and one height for the three bows). The numbers are NOT set: they depend on KNOWN_ISSUES #171 (the bow is drawn in world scale,
not x1.27 like the figure; the hand holds the string, not the grip) and on HD-060. Round 1 used x1.35 / x1.3 / x1.7; rounds 2-3 one scale x1.4 with heights 17-24.

**Bow heights (Maciej, 2026-11-02):** the three bows may differ by at most 5 px of height at 1:1 (not one fixed number). They are drawn inside the figure at its scale
(x1.27, HD-060). Heights there today: Cord reel 43 px, Longbow 53 px, Sky bow 61 px (figure about 37 px). Proposal for the prototype (each bow scaled as a whole, so its shape stays):
**Cord reel 43, Sky bow 46, Longbow 48** (spread 5 px; the Longbow stays the longest so it keeps its name; the Sky bow loses the most, about a quarter). To be confirmed in the prototype.

 (my reading, not measured with players)

- Round 1 (A / B / C beside Today): options differed in size as much as in shape (three bow scales: my mistake). In a crowd of 7 Husks the dagger options are indistinguishable (the
  dagger is 0.62 of the sword), and the Volley / Downpour add-ons (2-15 px) disappear: a variant's identity cannot live in the weapon alone (019: "a whole look per variant").
- Round 2 (D / E / F, silhouette first: anvil, beam, cog, totem pole, chimes) was rejected: pretty-but-odd, against the game's drawing style. I optimised silhouette difference over believability.
- Round 3 (believable weapons, same size, the game's grammar: dark outline, steel gradient, cyan edge light) moved little: Maciej kept R1 almost everywhere. Two readings, both unproven:
  the current skeleton (hand on the string, weapon behind the body in the wind-up, thick arms; #169 / #171) is what reads badly, not the head or blade shape; or the R1 looks are simply good enough.
- Lesson for the next weapon round (Occultist: Staff, Glyphs, Binder; not started): start from one sentence of concept per variant from Maciej, two options, after HD-060.

## Mockup rules learned (to add to `prototypes/README.md` when Maciej agrees)

- A zoom view needs cells sized to the content (a fixed crop cut the figure off); test in a window that is not 16:9.
- Never render crops inside the page's own `render` (its letterbox clip cuts a strip off every frame in a non-16:9 window): capture between frames.
- The game hides the system cursor: draw `drawCursor()` and hover states. Show a status ("Renderowanie…") instead of empty frames; keep one page of crops in memory.
- Compare options at one scale unless scale is the question.

## Open

- HD-060 (hands, draw order, arm thickness, bow grip and scale) goes first; then a motion prototype of the picks; then the build. Known issues #169, #170 (Maul reads as a longer sword), #171.
- The Shade hybrid has to be drawn and shown (still, then in motion) before it is built.
- Occultist weapons: open.
