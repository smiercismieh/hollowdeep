# Decision 025: the Occultist's weapons and arms on the rig (HD-071), 2026-11-04

Topic: the look of the Staff, Glyphs and Binder weapons and the Occultist's arms on the 0.97.82 hand-and-weapon rig (decision 022, option C).
Known issues it closes when built: #172 (the Occultist keeps the old thick arm), #174 (the staff pose blends on the render clock and writes its state on the player).

## Decided (Maciej, 2026-11-04)

1. **The Occultist holds the weapon in both hands**, on every variant (Staff, Glyphs, Binder). Changed for Glyphs the same day (round 1 picks below): a one-handed weapon + the scroll as an off-hand.
2. He has no concepts of his own: the topic starts with a **concept sheet** (stage 0: several weapon concepts per variant, still frames), he picks 1-2 directions
   per variant, and the mockup (stage 1) is made on those.
3. Settings for the sheet, not questions: arms C, the two-hand grip drawn on the rig, mirroring as in the game (decision 022), the class palette Ink with the violet glow,
   the tall cowl on Staff and Glyphs, the plain hood on Binder (decision 019). Binder's demon (C2, 0.97.80) is not touched.
4. Defaults for the mockup: what he picked for the other classes (arms C, mirroring as in the game).

## Stage 0: the concept sheet (2026-11-04)

`prototypes/hd071/concepts.inject.js` (`python prototypes/game-proto.py prototypes/hd071/concepts.inject.js <out.html>`, needs `dist/hollowdeep.html` of 0.97.82).
Still frames from the real game at 1:1 (2560x1440) on the real room floor; the Occultist at rest. Views: one frame at 3x with the same frame at 1:1 under it (Today + A-E),
aimed right or left (mirror); a crowd of 7 Husks at 1:1 (walking in, no wind-up cones: game effects off); a lineup beside the built Duelist and Ranger figures at 1.3x and 1:1.
The page opens on the list of what to pick (1-2 per variant), with a thumbnail, one sentence and "pokaż →" per concept; a copy button puts the picks on one line.

How it is drawn: the sheet replaces `drawLookProfile` with its own copy (two string hooks) so that, for a concept, the rig fills the layers instead of `drawStaffSide`.
The far arm is always behind the body (back layer) with a darker fist, as the Maul. Default grips (body units x r = 14):
- **pole** (held upright): near hand high at the chest [0.50, -0.30], far hand low at the belt [0.38, 0.30], the butt on the floor (y 13); front layer.
- **down** (a tool whose head is on the floor): slanted forward, near hand [0.36, -0.20], far hand [0.62, 0.06], head on the floor ahead (y 12.5), the top under the hood (mid layer).
  First try held it steeper: the shaft was hidden by the two fists and the hood, so only the head showed.
- **chest** (a book or a scroll): in front of the chest, the near arm passes behind the item and its fist holds the lower edge, the far hand holds the back edge.
  First try drew the near arm over the item: the book disappeared under the sleeve.

| Variant | A | B | C | D | E |
|---|---|---|---|---|---|
| Staff | Crystal staff (today's, two hands) | Caged orb | Forked staff (spark between two horns) | Ring staff (open ring, small rings, a rune inside) | Gnarled root (knot + crystal shard) |
| Glyphs | Stylus (metal nib on the floor, no light above the head) | Open tome (chest) | Rune scroll on two rollers (chest) | Branding iron (a glowing rune stamp on the floor) | Ink brush (violet ink, a tassel) |
| Binder | Chained grimoire (chest; lock, an eye on the cover) | Shackle staff (a hook, a chain, an open shackle as on the demon) | Soul lantern (hangs from a gooseneck) | Summoning bell (in a two-pronged yoke) | Horned skull staff (glowing sockets) |

### Weak points (my reading of headless still frames, not tested with players)

- **Conflicts between variants:** Staff B (caged orb) and Binder C (lantern) are both a violet light at the top of a pole; Staff D (ring) and Binder D (bell in a yoke) are both
  a framed shape at the top; Glyphs B and Binder A are both a book at the chest. At most one of each pair should be picked.
- **Detail that vanishes in a crowd (1:1):** Staff C's spark and Staff D's small rings (1-2 px), Binder B's chain, Binder A's chains and lock (what is left is a dark block with an eye).
  Staff E's knot reads as a dark lump, and its brown wood and organic shape sit near the Rootbound foes.
- **Glyphs:** the three "down" tools (A, D, E) share one silhouette (a slanted pole to the floor) and differ only in the 5-8 px head at the feet. At 1:1 the slanted pole is close to a
  Duelist holding a weapon low (Shade's light blade reads similarly); the palette separates them, not the shape. D's glowing stamp on the floor reads like a rune / glyph mark or
  Downpour's rain mark. The chest items (B, C) have no height above the head, so they lose to every pole in a crowd; C's light parchment covers the torso and reads as a shield.
- **Two fists on an upright pole** (every pole concept) look at 1:1 like the Ranger's two hands on the bow (two cyan dots on an upright shape in front of the body);
  the difference is the bow's curve and the palette.
- **Staff A** is today's staff in two hands: the least new; Glyphs must not pick it (the brief: Glyphs differs from the Staff).
- **Binder E** is the brightest thing on the figure (good in a crowd) but a necromancer cliché, and bone is also the Bonecaller's material.

### Tested

Headless Chromium only (no GPU); the frames are the game's own Canvas 2D. Checked: all three variants in every view at 1280x720 (2x) and at 1400x1000 (a window that is not 16:9,
letterboxed, dpr 1); keys 1-5 (at most 2 kept per variant), Tab, V, Esc, a click on a pick button and the copy line. Every capture pins AT and the staff blend (see below):
two captures of the same view about 150 frames apart give identical pixels for the figure; a 16 x 16 px spot of the room's background ambience (top-left of the crop) still differs.
Not tested: motion, aim angles other than right / left, the hub card, the Codex.

## Round 1 picks (Maciej, 2026-11-04 14:44)

- **Staff C** (forked staff). Note: the top joins the shaft oddly (round 1 drew a square iron block wider than the shaft, a gem on it and the horns from its corners).
- **Glyphs C** (rune scroll), but **as a classic off-hand to a one-handed weapon**, seen e.g. while casting the Special. So Glyphs leaves the two-hand hold of point 1:
  a one-handed weapon in the near hand, the scroll in the far hand (both hands still busy, not with one weapon). Staff and Binder stay two-handed.
- **Binder E** (horned skull staff): he likes the demon head; the skull needs more detail; the staff, its top above all, is too thick
  (round 1 drew every shaft 2.9-3.2 units wide; today's staff is 2.6).
- He invited new concepts on top of these.

## Round 2 (2026-11-04)

`prototypes/hd071/round2.inject.js`. Each variant shows Today, R1 (his round-1 pick as drawn) and three refinements; every shaft at most 2.6 units.
- Staff: **C1** branching wood (the shaft itself splits into two branches, one outline, small iron tips), **C2** iron socket (a cone that tapers smoothly into the shaft,
  two iron horns from its mouth), **C3** bone horns lashed to the sides of the shaft top. The spark is thicker (1.3 units + a glow) and the forks wider than round 1.
- Glyphs (one-handed + scroll): **A** wand (ebony, bone pommel, a violet shard), **B** ritual quill (feather up at rest, the glowing nib points at the floor in the Special),
  **C** censer (a short handle, a chain, a perforated globe with smoke). Where the scroll sits at rest is a separate pick: **at the hip** (rolled, on a cord) / **hidden**
  (only in the Special) / **rolled in the far hand**. A "Special (sketch)" pose shows the far hand holding the scroll open in front of the face and the near hand pointing
  the weapon at the floor ahead; the pose itself is the mockup's question. Glyphs is drawn in a wider crop at 2.4x (the Special reaches forward).
- Binder: shaft 2.6 tapering to 2.0, an iron cup under the skull, a thin pact cord; the skull 1.15x round 1's (same in all three): **E1** detailed skull (brow ridge,
  cheekbone, nose, teeth, jaw, a crack, ridged swept-back horns), **E2** ram skull (horns curled round the sides, the jaw a little open), **E3** the demon's own mask (C2):
  a bone face plate, two small horns, one eye, a dark hood falling back.

### Weak points of round 2 (my reading of headless still frames)

- Staff C1's wooden U can read as a slingshot; C2's iron horns and cone merge into one Y at 1:1; C3 puts light bone at the top as Binder's skull does (two Occultists with
  pale bone up high), and its lashing is a dark blob at 1:1.
- Glyphs: every one-handed weapon is small at 1:1 (the wand about 25 px, the quill's feather about 13 px); in the crowd of 7 Husks only a violet point remains. The hip scroll
  is a 10 x 4 px light strip at 1:1. The quill sits near the Ranger's fletchings; the censer's hanging glowing globe is close to round 1's lantern (not picked); smoke would be
  a new effect in crowds. With the scroll hidden, Glyphs at rest is "a short wand", the least distinct of the three Occultists.
- In the game the glyph cast lasts `castT` 0.28 s: a scroll shown only in that pose is on screen for about 17 frames. Holding it longer is drawing only (a clock in a WeakMap);
  how long is a prototype question.
- Binder: the skull detail (brow ridge, teeth, crack) is 1 px at 1:1; the jaw outline and the eye carry it from afar. E2 is lower and rounder than E1 (a pale ball in a crowd);
  E3 is more cloth than bone, so it answers his "more detail" note least.

## FOR MACIEJ TO DECIDE

1. Round 2: one (at most two) per variant, and for Glyphs where the scroll sits at rest. Then the mockup: Today + A / B / C, several aim angles; rest, shooting / casting,
   Special; the grip points, the layer order, the poses of the bolt bursts, placing the rune / glyph (scroll) and the demon call.
2. To confirm: Glyphs one-handed + scroll replaces the two-hand hold for Glyphs only (my reading of his note).

## Tasks for the build (not done in the sheet)

- **The staff pose must not depend on the frame count (#174):** `staffBlend` (16o) eases `p.staffFire` / `p.staffCast` over the render clock `AT` and stores
  `p.staffAT` / `p.staffFire` / `p.staffCast` on the player (saved by the run snapshot). The build moves that state to a WeakMap keyed by the player and drives the
  blend from the game's own clocks (`staff.cd`, `staff.flash`, `staff.castT`, `G.clock`), as the rig does for the Quake and the bow Specials. The mockups and prototypes pin `AT`
  and the blend instead.
- Binder has no cast pose today (`summonDemon` sets no `castT`); the demon call pose is new (drawing only, its clock in a WeakMap).
- `drawStaffSide` goes onto the rig (16v) with the picked weapons, the bolts keep leaving the weapon's focus (`markPlayerMuzzle`), the hub card and the Codex use the same code.
