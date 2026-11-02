# Decision 022: how the player figure is drawn and animated: diagnosis and options (HD-060)

## Decided (Maciej, 2026-11-02)

1. **Option C:** rig the hands and weapons only (grip table, IK arms, layer order); the body (cloak, hood, decision 019's looks) and the swing clocks stay.
2. **HD-060 goes before HD-019's prototype and build** (the weapon looks are drawn on the new rig).
3. **The mirrored figure is accepted** (the weapon on the facing side, switching screen sides when the facing flips).
4. **The Blade's Special keeps its burst** (it may hide the figure).

## Mockup rounds (stage 1 of the visual rule)

Stage 1 closed 2026-11-02 (Maciej): arms C, wind-up A, Maul A, Shade B, bow C. Next: stage 2, the prototype in motion. To watch there (my reading of still frames, not tested in motion):
wind-up A puts the arm across the face in every overhead swing (the 0.90 rule "never over the face" is dropped on purpose); Shade B hides most of the far dagger behind the cloak at rest,
so at rest the figure may read as holding one dagger (decision 020: two daggers, hands alternate); bow C points the bow at most 0.6 x the vertical aim, so straight up or down the arrow
leaves at another angle than the bow for its first few pixels (the drawn offset merges into the ground path). Still open: Shade's ribbon, the Occultist's arms (Staff, Glyphs, Binder get arms C).

Maciej, 2026-11-02 (after stage 1): **the Maul's Quake gets a strike pose** (a blow into the ground on its own pose clock; today the figure stands at rest through the Quake).
This goes beyond option C (new pose, not only new hands) and is drawn in the stage 2 prototype. Stage 2 started 2026-11-02: `prototypes/hd060/proto1.inject.js`. The pose: the hammer drops from overhead to the floor ahead in 0.06 s,
stays down to 0.36 s, recovers by 0.6 s. The game's Quake has no wind-up (the first burst erupts on the cast), so the hammer lands about 3 frames after the first burst;
adding a short wind-up would change the gameplay (a separate decision).

Prototype 1 verdicts (Maciej, 2026-11-02): arms C, wind-up A, Maul A, bow C, bow heights 43 / 46 / 48 px and the Quake pose **ok**; **Shade B to fix** (the far dagger's
way back to the hip looked unnatural; he asked for something like a backhand or a karambit cut). He also asked whether the bow Specials should stay without a pose
(today: none, or a few frames). Prototype 2 (`proto2.inject.js`) shows Shade D (backhand, normal grip) / E (reverse grip) and optional follow-through poses for the bow
Specials. My view: add them, drawing only (a release recoil, a cord yank, a shot into the sky); they cannot be a wind-up, because the game fires the Special on the press.

Prototype 2 verdicts (Maciej, 2026-11-02): **Shade D** (the far hand cuts as a backhand from the hip, normal grip, smooth return; the near hand pulls in meanwhile);
everything else stays ok. The bow Special poses: not judged yet (he could not find them; prototype 2 got a "pokaż" button per item).
Then (after a fix: the poses never played in the live loop): **the bow Specials get their poses** (Bow release recoil 0.26 s, Volley cord yank 0.4 s,
Downpour shot into the sky 0.36 s; drawing only, after the cast). Stage 2 closed 2026-11-02: every HD-060 pick is made; next is the build together with HD-019. **Bow heights:** not one number, but the three bows may differ by at most 5 px
at 1:1 (decision 021).


| Round | File | Shown | Picked (Maciej) |
|---|---|---|---|
| 1, 2026-11-02 | `prototypes/hd060/round1.inject.js` (f58aae0) | five topics, Today / A / B / C, five aim angles x rest / wind-up / Special; weapons in today's shapes (his brief) | **1. arms C (tapered):** upper arm 4.0 + outline 1.8 units (7.4 px at 1:1), wrist 2.3 + 1.8 (5.2 px), fist radius 3.3 (8.4 px across); upper arm and forearm 0.40 r each, elbow by IK on the lower side (today: 10.2 px, fist 7.1 px). Topics 2-5 redone in round 2: they did not use the weapon looks picked in HD-019 (decision 021), which decide the grips |
| 2, 2026-11-02 | `prototypes/hd060/round2.inject.js` | topics 2-5 with the picked weapons (Maul Sledge, Shade Shard/Stiletto hybrid without the ribbon, Longbow, Cord reel, Sky bow; bows at the figure's scale x1.27) and the first try of the new mockup layout (board HD-061) | **2. wind-up A** (above the head: the fist at the hood's top front, arm and weapon in front of the hood); **3. Maul A** (both fists at the end of the haft, also in the wind); **4. Shade B** (the far hand back at the hip, its dagger down, behind the body); **5. bow C** (the far hand on the grip, the near hand draws in front, the bow arm follows 60% of the vertical aim) |

Next: the visual rule of 2026-11-01 applies (mockup of still frames, then a prototype in motion, then one build together with HD-019). The rest of this file is the
night's diagnosis as written (2026-11-01).


Night 2026-11-01, analysis only (no `src/` change, no build). Written as a proposal; Maciej's picks are at the top.
Board: HD-060. Known issues: #169 (weapon in the near / far hand, thick arms), #170 (Maul = a longer sword), #171 (bow in world scale).
This is a diagnosis of the current code, not a proposal for a look: no new looks, no mockups.

## The control sheet (real frames)

`node tools/posesheet.js OUTDIR [--variants ...] [--angles ...]` (new tool, read only) plays the real input path in an empty room of
`dist/hollowdeep.html` (mouse aim, Attack held, Special pressed) and crops 90 × 100 logical px around the player at the game's 2× (2560×1440).
One sheet per variant: columns = aim -90° (up), -45°, 0° (right), 45°, 90° (down), 135°, 180° (left); rows = rest, walking against the aim,
8 frames while Attack is held (+3 ... +52 ticks of 1/60 s), 4 frames after a Special press. Each cell is labelled with the attack index / clock,
the Maul's wind clock and the facing. Committed as JPEG (quality 78) in `docs/decisions/022-sheets/` for blade, rogue (Shade), maul, bow, volley, rain.

**Limit of the tool (found tonight):** the Staff family's pose blends on `AT`, the real-time render clock (`staffBlend`, 16o), which does not move
while the game is stepped by hand, so the Staff / Glyphs / Binder rows all show the rest pose. Those sheets are not committed; their analysis below is
from the code. Headless Chromium only (no GPU); the frames are Canvas 2D, so they are the game's own pixels.

## What decides the weapon hand (#169)

All of it is in `drawLookProfile` (16u, 0.97.81) and the Blade pose code (16k, 0.89-0.90). Order of drawing, back to front:
blade if `behind` → Shade's far arm + dagger (darkened) → tatters, cloak, hood, face → pauldron → Maul's second (far) arm → near arm + weapon (or Staff / bow arm).
The figure is mirrored as a whole (`ctx.scale(fx * S, S)`), so "near" means "drawn after the body", not a left or right hand.

1. **Depth follows the blade's angle, the arm does not.** `bladeSideGeom`: `behind = cos(th) < -0.25` (the blade points back). Then the sword is drawn
   before the body, but `drawBladeSide` still draws the arm and the hand after the body. So in every cock-back frame the hand sits on the chest and the blade
   comes out from behind the hood with nothing joining them: the eye reads it as held by the far hand. Sheets: Blade atk +3 (hit 1 wind-up), Maul atk +16 / +22
   (the slam wind), all seven angles.
2. **The hand's path is decoupled from the blade's angle.** `lookArmGeom` (A3, 0.97.81): hand angle = `th × 0.55 + 0.35`, clamped to [-1.0, 1.3], on a flat
   ellipse (0.72 r × 0.44 r) round a low shoulder; the blade keeps the full angle `th`. For hit 1's wind-up `th = -2.3`, so the hand stays in front of the chest
   (angle -0.92) while the blade points up and back: the grip is in front of the body and the blade passes through the head. A real raised sword puts the hand
   above / behind the shoulder. This was chosen on purpose in 0.90 ("the hand stays in front of the body, never over the face"), and it is the root of point 1.
3. **Facing flips decide which screen side holds the weapon.** `p.sideFx`: during a swing it is the sign of `cos(dir)`; otherwise it flips only past a
   hysteresis of 0.25. Aim straight up or down (±90°) faces right at rest; a swing aimed at 91° faces left. A mirror moves the weapon to the other hand
   on screen; in a strict side view that is normal (Brotato does it), but combined with points 1-2 the weapon seems to change hands.
4. **Shade's two hands meet at the chest.** The far arm is the near arm's pose shifted 0.16 r back and darkened; both hands end on the chest, the daggers cross
   in front of it (sheet: Shade, every row). The far dagger is drawn behind the body but its hand is not hidden by it.
5. **The Maul's second hand is drawn in front of the body** (after the cloak, darkened), and it is dropped whenever `behind` is true, so the two-hand grip
   disappears exactly in the wind-up, the Maul's signature pose (sheet: Maul atk +16 / +22: one hand on the chest, the head of the weapon behind the helmet).
6. **The bow lives in another space.** `drawBow` (10_player.js) runs after `drawLookProfile`, in world coordinates (not ×1.27, not mirrored), rotated by the
   world aim: aimed down, the bow hangs below the feet; aimed up, it sits over the hood (sheet: Bow rest -90° / 90°). The hand drawn by the figure holds the
   string (0.97.57, `markPlayerMuzzle`); there is no grip hand and no draw hand (#171).
7. **The Staff is the consistent one** (from the code): the staff is drawn first, then the arm over it with the hand on the grip (40% of the shaft), so the
   hand and weapon never separate. Its weakness is elsewhere: the arm is short and mostly hidden by the staff (rest frames), and the pose blends on `AT`
   (frame-rate dependent, see the tool limit).
8. **The Blade's Special hides the figure:** frames +8 and +14 are covered by the spin burst FX; the wheel geometry (`behind` on the far side) is never seen.

## Why the arms look thick (computed from the code, r = 14, figure scale 1.27)

- An arm is one `limbStroke`: a 5-unit stroke over an 8-unit outline (5 + 3) = **10.2 px on screen** (computed). The cloak is about 1.18 r = 16.5 units
  wide (21 px), so an arm is ~48% of the body's width with its outline, 30% without (computed). Upper arm (`jointPts` length) 0.36 r = 5 units,
  forearm similar: **an arm is about as thick as it is long** (aspect ~1.25, computed).
- The hand is a 2.8-unit dot (5.6 units across), **narrower than the 8-unit arm** that ends in it: the arm reads as a tube that is thicker than the fist.
- The same 5 / +3 stroke is used for the Staff, the bow arm and the Maul's second arm. A target width is a look question (mockup), not a number here;
  for scale, cartoon figures of this size usually draw an arm at 20-25% of the torso width (guessed).

## Why the Maul looks like a longer sword (#170)

`bladeSideGeom` sets `L = r × 1.95 × CONFIG.variants.maul.weaponLen (1.25)` and the Maul is drawn by `drawSideSword`: the same blade, crossguard and pommel,
25% longer. No hammer head exists in the code. Its poses are the sword's (the wind is the sword's cock-back to -2.5 rad; the slam reuses the end of a chop);
the tap jab reuses the attack pose. The look picked in HD-019 (R1 Sledge) is a drawing change in the weapon's own frame, but the wind-up would still put the
head behind the helmet with the hand on the chest (points 1, 2, 5).

## Side findings (drawing state on gameplay objects)

The rule "drawing never touches G" is broken in two places, without any gameplay effect today:
- `drawLookProfile` writes `p.sideFx` on `G.player` (the old wraith's field); `staffBlend` writes `p.staffAT`, `p.staffFire`, `p.staffCast`.
- They are plain player fields, so the run snapshot saves them (`07f`, player plain fields). The resume check passes because the stepped test never renders.
  A rebuild should move them to a WeakMap keyed by the player (as `HUD_FX` and the calibration log do). Risk if left: a future check that renders between
  snapshot and compare would flag them; the Staff pose depends on the render rate.

## Options

Costs in sessions (S part of one, M one, L 2-5). All options are drawing only: no `G.rng`, no gameplay number, so the Pact 0 replay and the logs cannot move
(computed: no draw function is read by `update*`; `PLAYER_MUZZLE` only sets the drawn offset `a.vo` of a shot, never its path). Regression checks touched:
"side-view art" (every state renders), "side view: bolts and lobs start at the drawn bow" (muzzle), the Codex pose rows, the hub class card, the resume check
(only if fields move off the player, which makes it stricter, not looser).

| Option | What | Cost | Risk | Fixes |
|---|---|---|---|---|
| **A. Patch the skeleton** | `behind` decides the arm too (arm + hand drawn behind with the blade, or the hand moves above the shoulder in cock-back frames); hand path tied to the blade for `th` < -1; thinner arm stroke + a fist at least as wide as the arm; Maul's second arm drawn before the body and kept in the wind-up; flip: keep the facing for a whole combo and widen the hysteresis near ±90°; bow drawn inside the figure's scale; draw state off the player | M (1 session + the mockup / prototype stages) | low; every swing keeps its timing; the old 0.90 rule "never over the face" is dropped on purpose | 1, 2, 3 (partly), 5, 6, thick arms; not 4 (Shade's hands), not the Special |
| **B. Rebuild the figure** | a two-bone rig per arm (shoulder, elbow, hand) with IK to grip points; a per-weapon grip table (one hand / two hands, where on the shaft); explicit layers (far arm, far weapon, body, near weapon, near arm); a pose table of keyframes per weapon / variant / phase driven by the attack clock (as now); bow and staff on the same rig; hub card and Codex from the same code | L (3-5 sessions: rig 1, poses for 9 variants 2-3, hub / Codex / tests 1), plus 3 visual stages | mid: the hub card, the Codex pose sheets and 2 regression checks are rewritten; more per-frame math for one figure (cheap, guessed < 0.1 ms) | everything above, and a base for new variants and the weapon looks of HD-019 |
| **C. Hybrid: rig the hands and weapons only** | B's grip table, IK arms and layer order; the body (cloak, hood, looks of 019) and the pose clocks stay | M-L (2 sessions + stages) | low-mid | 1, 2, 4, 5, 6, thick arms; poses keep the old angles (the swings' shape is not redesigned) |
| D. Leave it, ship the weapon looks on the current skeleton | — | 0 | the Sledge and longbow would inherit points 1, 2, 5, 6 and be redrawn later | none |

## Recommendation (proposal)

- **C, and HD-060 before the weapon looks (HD-019).** The weapon looks Maciej picked today (Sledge, Shard / Stiletto hybrid, Longbow, Cord reel, Sky bow) need
  grip points and a depth order to read: a hammer head drawn by today's code goes behind the helmet in every wind-up while the hand stays on the chest, and
  the longbow needs the figure's scale and a grip hand (#171). Building the looks first means drawing them twice.
- C over B because the pose angles (the swings' timing and arcs) are not the reported problem; the hand-to-weapon link, the layering and the arm proportions are.
  B stays the right call if Maciej also wants the swings themselves redesigned ("poses designed, not fitted to the old wraith", the card's goal); then
  C's rig is B's first step, so C is not wasted.
- Order under the visual rule (2026-11-01): mockup of the arm proportions and two cock-back frames (Blade, Maul) on the rig → prototype in motion of one
  variant per class → the weapon looks' prototype on the rig → one build for HD-060 + HD-019 together.
- A is the cheap fallback if a quick fix is wanted before any look work; it would be partly thrown away by C.

## FOR MACIEJ TO DECIDE

1. Option A, B, C or D (proposal: C).
2. HD-060 before HD-019's prototype and build (proposal: yes; the card already says so).
3. Is the mirrored figure (weapon on the facing side, switching sides on screen when the facing flips) acceptable, as in a strict side view, or should the
   weapon stay in one screen hand (that would need a non-mirrored figure: a much bigger change, not costed)?
4. Should the Blade's Special keep hiding the figure under its burst?

## What was not checked

- Motion: the sheet is still frames; how a swing reads at speed needs the prototype stage.
- The Staff family in motion (tool limit above).
- The hub card and the Codex pose sheet (same code path, not captured tonight).
