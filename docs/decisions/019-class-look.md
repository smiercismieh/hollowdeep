# Decision 019: the look of the classes (HD-056)

Status: **the interim version is decided and built** (0.97.81, `src/16u_art_look.js`; the arms and weapons followed in 0.97.82, decision 021 / HD-060).
Still open: a whole look of its own per variant (Maciej's long-term goal, "After round 4" below). The rounds below are kept as the history of the decision; the prototype branch `proto/visual-2026-10-31`
was squashed into `main` (1fd0860) and deleted on 2026-11-08.
Prototype: `python prototypes/game-proto.py prototypes/archive/classes.inject.js <out.html>` (true scale, real game; see `prototypes/README.md`).

## Scope (Maciej, 2026-10-31)

- Class level only: body, garment, palette. Weapons keep today's art (weapon = silhouette level), variants later (accent and effects, HD-019).
- Shade (`rogue`) and Binder are reworked tonight; their look is not designed here.
- Three levels, not nine bodies: class = body / garment / palette (3), weapon = silhouette (3), variant = accent and effects.

## Rules the options follow

- **A shared core marks the player** in every class: the cyan eye, the cyan hands, the three cyan motes and the cyan ground glow. Only the garment changes.
  Without it a class palette would be the only cue that a body is you.
- **Value before hue**: Duelist light (steel / white), Ranger mid (sage / moss), Occultist dark (ink / ash). Value survives at 1280x720 better than hue.
- **Hues kept out of enemy telegraphs** (red / pink, orange, gold, saturated green; `COLORS.danger`, `enemyShot`, fire and Hexer greens) and away from
  common foe bodies (Husk tan, Stalker teal, Bonecaller violet). Known risks: the Ranger's sage sits in the green family (desaturated and dark, unlike Hexer
  `#62e39a`); the Occultist's ink is blue-violet next to the Bonecaller's `#9a6ad8` and the Staff's own violet bolts.
- **One clear element per option**, read on the silhouette, not a small detail.

## Options in round 1

| Class | A | B | C | Palettes |
|---|---|---|---|---|
| Duelist (blade) | Cape: a long cape in the accent colour flowing back | Plume: three helm plumes sweeping back + a cheek guard | Tabard: a coloured panel down the front + a belt | Steel (blue cape) / Royal (white cape) |
| Ranger (bow) | Scarf: a long pale scarf streaming back, longer at speed | Quiver: a quiver on the back, fletchings above the shoulder | Peaked cowl: a forward-peaked hood + a leather mantle | Sage / Moss |
| Occultist (staff) | Halo: a cyan rune wheel behind the head | Tall cowl: a tall hood curling back + a long robe (no tatters) | Horns + stole: two bone horns from the cowl + two pale bands | Ink / Ash |

Dropped during round 1 before showing (headless screenshots at 2x): a shoulder pauldron (merged with the hood into a white blob on the chest) and a bone mask
(hidden behind the staff in the idle pose).

## Hub card

Today: the weapon illustration. A: the class figure in the medallion. B: a bigger figure breaking the medallion + the weapon art as a small badge.
C: A with the medallion in the class colour. The approved figure code would be one function called by both `drawPlayer` and the hub (one source of truth).

## Not tested

Headless Chromium only, no real GPU, no audio. The motion view is recorded from the real simulation but shows body and weapon only (no slash arcs, shots or
dash ghosts); "play it yourself" shows everything. The Shade's vanish filter, hurt blink and armour rim go through the copied `drawPlayer` code and were not
checked per option. Colour checks are by eye against a few spawned foes, not against every telegraph in every biome.

## FOR MACIEJ TO DECIDE

1. One option (A / B / C or a mix) and one palette per class.
2. Keep the shared cyan core (eye, hands, motes, glow) or let the class colour take over more of it.
3. Hub card: Today / A / B / C.

## Round 2 (Maciej's picks of round 1, 2026-10-31)

Picks: Duelist **Tabard + Steel**, Ranger **Quiver + Sage**, Occultist **Tall cowl + Ink**. Objections: the Tabard looked bugged, "like an extra arm";
the Tall cowl looked odd. Round 1's other options are dropped from the toolbar (still in git, commit c4a2f9e); each class shows Today, its round-1 pick and three new takes.

Diagnosis (headless screenshots at 2x):
- Tabard: a narrow strip hung right under the sword hand, with a pale vertical stripe and a round buckle: the stripe read as a forearm or a second hilt,
  the buckle as a joint. A first fix with pale vertical side trims read as trouser legs. Rule: **no thin vertical pale lines on the front of the body**;
  use wide shapes and horizontal accents.
- Tall cowl: the hood was pale while the robe was dark, so it read as a separate hat; the glowing tip stood up like a fin; the cyan vertical line on the
  robe read as a second staff; the robe without tatters became a heavy block.

| Class | 1 | 2 | 3 |
|---|---|---|---|
| Duelist | Square tabard: one wide panel, straight bottom, pale horizontal hem band, thin belt without a buckle | + a pale diamond emblem on the chest | + the class colour inside the hood edge |
| Ranger | Quiver + a short leather mantle | Long quiver (4 arrows well above the hood) + strap + hip pouch | Long quiver + mantle |
| Occultist | Dark pointed cowl (hood in the robe's own dark cloth, no light on the tip, tatters kept, 3 cyan rune dots on the hem) | + a dark shoulder mantle with a cyan edge | Dark drooping cowl (the point folds back behind the head) |

Rejected inside round 2 before showing: a leather trim around the Ranger's face opening (read as a brown ear), a rounded surcoat and a split skirt for the
Duelist (read as a leg and shorts).

## Round 3 (Maciej, 2026-10-31)

- Ranger and Occultist: **round 1 stays as drawn** (Quiver, Tall cowl); the round-2 takes are dropped. (Earlier he found the Tall cowl odd; round 2's
  "fixes" were worse, so the odd parts of round 1 are kept on purpose for now.)
- Duelist: none of the round-2 tabards; look for something else. New: **Sash** (a wide waist sash, two tails flowing back), **Half cloak** (a short
  cloak over the far shoulder to mid-back, pale lower edge, standing collar), **Sword sleeve + collar** (the sword arm in the class colour, so it moves with
  every swing). The round-1 Tabard stays in the toolbar for comparison.
- Palettes: keep Steel / Sage / Ink; the second palettes are replaced: Duelist **Ivory** (warm white, navy accent; risk: the Husk is tan, kept light so it
  stays clear of it), Ranger **Slate** (cool blue-grey with leather; risk: close to the Duelist's Steel), Occultist **Plum** (dark desaturated red-violet;
  far from the bright telegraph pink, but in the violet family with the Bonecaller and the Staff's bolts).
- New view "Palettes": each class's chosen option in Today / palette 1 / palette 2.
- Hub card: postponed until the figures are chosen (it is a layout question: weapon art or the figure in the medallion).

## Round 4: the look moves to the variants (Maciej, 2026-10-31)

Maciej's direction, agreed after a discussion: **the class is the palette** (Steel / Sage / Ink, final), shared by its variants; **each variant gets its own
element**. Reason: the melee variants (Blade, Shade, Maul) have no common fantasy, so no single garment fits them (the council already objected to the name
"Duelist" on a Maul, decision 014). A class element stays only where it fits every variant: the Ranger's quiver (every bow) and the Occultist's tall cowl
(every staff), both as drawn in round 1. This replaces the three-level model above (class = body / garment / palette) for melee, and merges with HD-019
(a look per variant). Variant elements must still read on the silhouette (round 1 showed small details vanish at 1:1).

- Blade (base): Clean (palette only), Sallet helm (a rounded steel helm with a visor slit), Coat tails (a knee-length coat with two split tails, blue lining),
  Sash (round 3, for comparison).
- Maul: every option has a 12% wider body (the weapon is not scaled) and shorter tatters: Broad mantle (layered plate over both shoulders + fur collar),
  Great helm (flat-topped bucket helm with a cross slit), both together.
- Shade and Binder wait for tonight's rework; Volley / Downpour / Glyphs come in a later round.
- **Glow per class** (Maciej): ground glow and motes, and with "accents" also the eye and the rune glints, in the class colour instead of today's cyan.
  Duelist: Ice white / Steel blue; Ranger: Seafoam (risk: green family of the Hexer's telegraph) / Moonlight; Occultist: Violet (risk: Bonecaller and the
  Staff's bolts; matches the Staff's own magic) / Ice blue. Not touched: the hands, the dash ghosts, the bow's charge ring and other weapon effects (still cyan).
- The Maul's weapon is today's art (a longer sword); its own weapon silhouette belongs to the weapon level, not this round.

## After round 4 (Maciej, 2026-10-31)

- Variant elements: "not a fan of any"; the best of round 4 are the **Sallet helm** (Blade) and the **Great helm** (Maul). Provisional.
  Observation for the next round: in the side view the head is the one part the weapon and the arm never cover, so headgear may be the right slot for
  variant identity (Blade sallet, Maul great helm, Shade a deep hood or a face wrap after its rework).
- Glow: **Ice white** (Duelist), **Seafoam** (Ranger), **Violet** (Occultist). The eye and the rune glints take the class colour too (Maciej).
- Long term (Maciej): **each variant gets a whole look of its own**, not one element (this lifts the "not nine full bodies" rule of the scope above;
  the class palette and glow stay shared so a variant still reads as its class). The "headgear = variant" idea is not the target.

## Interim version (proposed for one build, FOR MACIEJ TO CONFIRM)

Until the per-variant looks are designed (HD-019, after Shade's and Binder's rework):
- Palettes Steel / Sage / Ink; glow and eye / rune glints Ice white / Seafoam / Violet (the hands, dash ghosts and weapon effects stay as today).
- Ranger: the round-1 quiver; Occultist: the round-1 tall cowl (on every bow / staff variant).
- Melee: Blade (base) the sallet helm, Maul the great helm (+12% body width); Shade and Binder keep today's body in the class palette until their rework.
- One drawing function called by `drawPlayer` and by the hub card (one source of truth); the hub card layout is then a separate small question.

- Confirmed by Maciej (2026-10-31): build the interim version in a separate session after tonight's Shade / Binder rework.
- Also recorded (Maciej): the Maul's Special (Quake) needs a new look that shows its direction and reach (board HD-057, with HD-053); Binder's demon needs
  a full redesign to the game's quality (HD-058, after the Binder rework). Both start as prototypes.

## Hub card prototype (2026-11-01, HD-056)

`prototypes/archive/classcard.inject.js`. The interim figures (above) are one function, `drawLookPlayer(p, x, y, o)`, picking the look by `G.weapon` / `G.variant`
(`LOOKS`: palette + glow per class, the element per variant); the hub card sets the weapon and variant of the card it draws and passes a hub-only glow radius.
Layouts: Today (the weapon art), A the figure inside the medallion (clipped by the ring, scale 1.04), B a bigger figure (scale 1.12) standing in the card with the
weapon art as a 12 px badge; B moves the card's text column 16 px right so the raised blade stays off the class name (round 1's problem). Each with or without
the class colour (ring, medallion glow, a 4 px bar on the card's left edge, the selected card's tint; the EQUIPPED border stays cyan).
The hub pose is the run's idle pose aimed a little down. Tried and dropped: a shoulder-rest pose (blade up and back): the blade hid behind the head and the hand
floated by the face. Checked: headless screenshots at 2x for all nine variants in A and B with a guide line at the text start; nothing crosses it.

FOR MACIEJ TO DECIDE: the layout (Today / A / B) and the class colour (yes / no). Then one build: `drawLookPlayer` into `src/` (16b/16k), called by
`drawPlayer` and the hub card.

### Round 2 of the card (Maciej, 2026-11-01)

Maciej: the class colour stays (decided). Between A and B; in B the figure sticks out of the ring, so is the ring needed at all? Try the weapon symbol in the
background. Round 2, all in the class colour (A and B kept for comparison): A2 the medallion with the weapon as a flat sign in the class colour behind the
figure; B2 no ring, a bigger sign behind a bigger figure; B3 a portrait panel the height of the card (the figure is clipped by it, nothing sticks out); B4 no
ring, a rune circle on the floor under the feet + the sign. The sign is mirrored by default so it leans away from the held weapon (it then crosses it as an X);
a toolbar switch draws it the way the weapon is held. The violet sign is drawn 1.6x stronger (violet is dark on the dark card). FOR MACIEJ TO DECIDE: one layout.

HD-052 (talent icons), Maciej 2026-11-01: style C (the pictogram in the tier colour); the icons themselves need a second round, not a top priority.

### Picks after round 3 (Maciej, 2026-11-01, 18:21)

- Hub card: B2 (no ring, the weapon sign behind a bigger figure), with the sign as small as in B4 (scale 1.05, 3 px higher). B4-B7 dropped: their
  element did not sit under the feet.
- The Duelist's body: D1 (the darker steel `DUEL_PAL`, a pauldron under the sword arm, a belt). D2-D4 (legs) dropped: the figure still floats.
- Shade's daggers: B (the hands alternate), from decision 020 point 1.
- `prototypes/archive/classcard.inject.js` now opens on this one version (`ST.final`); the old rounds sit behind "pokaż stare rundy".
- Next: one build of the interim class look (019) with these picks: `drawLookPlayer` into `src/`, the hub card F, D1 for the melee looks, daggers B.
  Waits for Maciej's go after he looks at the one version.

### Arms (Maciej, 2026-11-01, 19:02) and the build

- The Duelist's arms: A3 (A1's path for the sword hand: the shoulder lower, the hand on a wider and flatter path than the blade, so the fist rests in front
  of the chest; the Maul in both hands). Built in 0.97.81 with the card (B2, smaller sign), D1 and Shade's daggers B: `src/16u_art_look.js`.
- Still wrong (Maciej): in motion the weapon sometimes reads as held in the near hand and sometimes in the far one; the arms are too thick for the body.
  Recorded as a topic of its own (rebuild how the figures are drawn and animated); not part of this build.

## HD-086 (0.97.89, 2026-11-10): the Occultist's own look per variant

The long-term goal of this decision, built for the Occultist first (mockups 1-5, prototypes 1-3 in `prototypes/hd086/`, Maciej's picks): Staff Shards
(round hood, studded mantle, knee robe, iron shards behind the head), Glyphs Rune stones (no paper, the scroll is its weapon; a drooping cap tip with a
rune stone, stones at the hip), Binder Horns + Heavy chain. Shared by the class: the Ink palette and the violet glow. The rule it sets for the other
classes: the front of the torso is under the weapon at rest, so a look lives on the head, the back and the hem; dangling parts read the signed `E.drag`.
The hub card's sign is a class rune (ring with four ticks + the class glyph) for every class, not the weapon.
