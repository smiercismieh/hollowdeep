# UI prototypes

Maciej, 2026-10-24: every UI or visual change (HUD, screens, icons, cards, and later the look of new weapon variants or classes)
starts as a prototype of just that piece, iterated with him before anything is built. HD-042 went through four skill-bar prototypes,
then one build (0.97.60).

**Three stages (Maciej, 2026-11-01):** 1. a **mockup**: still frames only, the options side by side (no motion, the cheapest); 2. a **prototype**: the picked
option(s) in motion from the real game; 3. the **build**, once every open visual question of the topic is picked. One topic per file; the page opens on what
he has to decide (options A / B / C side by side, the picks so far as the default), older rounds behind one button. How to move between options and views
is being reworked (board HD-061).

**Layout:** this folder holds the tools (`game-proto.py`, `build.py`, `capture-frame.js`) and the prototypes of OPEN topics (now `talents.inject.js`, HD-052).
A topic that is built or dropped moves to `archive/` (2026-11-01: the class look, the demon, the Quake, the doors, the card texts and icons, the HUD glyphs).
The table below keeps every row; a closed one's file is in `archive/`.

## Mockup layout (HD-061, 2026-11-02; first used in `hd060/round2.inject.js`)

Maciej asked for more readable mockups; after round 2 of HD-060 he called the direction good (2026-11-02). Use this layout for new mockups:
- **Opens on a list** of what is left to decide: one row per topic with its A / B / C buttons, a one-line description of each option, a link into the topic.
  Topics already picked are not shown again; they sit behind one button ("Runda 1 / decyzje") with the older rounds and the decisions they rest on.
- **One topic per tab.** Its default view is a **comparison of ONE frame**: Today / A / B / C side by side at 3x (rendered at 3x, not scaled up),
  and under each the same frame at 1:1 (true size). Pose and aim angle are chips above (keys Q W E and arrows), the weapon too (arrow keys up / down).
- The **full grid** is a second view (key V): for each pose, Today / A / B / C adjacent at 1:1, angles as rows; a click on a cell opens it in the comparison.
- **Game effects off by default** (swing smears, particles, slam / Quake circles, charge rings; key F): they covered the hands in round 1.
- **A bottom bar** with every pick so far, what an unpicked topic uses meanwhile in the other topics' columns ("zastępczo"), and the keys.
- **A copy button** (Maciej, 2026-11-02; from the next mockup on): copies the picks as one line of text (e.g. `HD-060 r2: ręce C, zamach A, Maul A, Shade B, łuk C`)
  for him to paste into the chat; `navigator.clipboard.writeText` with a fallback (a selected text box) for file:// pages where the clipboard is blocked.
- Keys: 1 / 2 / 3 = pick A / B / C in a topic, Tab = next topic, Esc = the list. The game's cursor is drawn (the game hides the system one).
- From decision 021: cells sized to their content (test in a window that is not 16:9), crops captured between frames, never inside `render`,
  a status line while rendering, one page of crops in memory, one scale unless scale is the question.
- A mockup about a figure uses the looks already picked for everything that is not the question (round 1 of HD-060 drew the old weapons and had to be redone).

## How a prototype is made

- **One self-contained HTML file**, sent with `SendUserFile` so he opens it in his own browser (he plays at 2560×1440).
  It is not committed with its data (frames make it large); the template and the script that fills it are.
- **True scale.** The canvas fills the window with the game's own 1280×720 letterbox and `devicePixelRatio`
  (copy `resize()` from `archive/hud-glyphs.template.html` or `src/05_view.js`), so every size is 1:1 with the game.
  A zoom view must magnify the game scale for real (draw at 2× in logical units), never a CSS-shrunk canvas.
  An artifact page shrinks the canvas to the page width: lesson of the skill-bar prototypes, where the bar looked
  smaller and the "2× zoom" was about 1×. Use an artifact only for side-by-side option sheets, never to judge size.
- **Real backgrounds.** Capture frames from the game (`node prototypes/capture-frame.js <dir>`: Playwright at
  `deviceScaleFactor: 2`, HUD on and off; paste the bare bottom strip under the HUD frame). For motion, record a short
  bot sequence the same way (one frame per 2 steps) and keep it small (JPEG, a few seconds).
- **Game code, not memory.** Copy the drawing code from `src/` (e.g. `17j_hud_bar.js`) into the template so what he
  approves is what gets built; when a prototype is approved, its code moves back into `src/` with only the needed changes.
- **A screen of the game itself:** `python prototypes/game-proto.py <inject.js> <out.html>` injects one script into `dist/hollowdeep.html`
  (since HD-026 with an in-memory localStorage, so opening it from file:// never touches his save, Pact records or run log; `--real-storage` turns that off)
  (set up the scene with `HD.*`, replace a drawing function with variants, add a toolbar). Cheapest true-scale prototype of a whole screen.
- Fill a template: `python prototypes/build.py <template.html> <out.html> KEY=file ...` (an image becomes a data URI,
  a `.json` file is inserted as is, for `__KEY__` placeholders).

## Templates

| File | What | Data |
|---|---|---|
| `hud-glyphs.template.html` | HD-042 step 2: a glyph per boon and combo (options for Gale Force / Second Wind), the bottom bar with or without boxes, backings for the top corners, the first-run hint in a fixed place; `O` shows today's shared glyphs | `BG` = a 2× frame without any HUD |
| `cards-icons.inject.js` (game-proto) | #137: the boon icon on the pick cards in the obsidian look (A plain, B + family ring, C + glow) vs today's | none: the game itself |
| `cards-text.inject.js` + `cards-text.py` | HD-024: card text variants (today / shorter prose / headline + value rows / rows + keyword colours), icon B; `python prototypes/archive/cards-text.py <out.html>` | none: the game itself |
| `cards-sheet.inject.js` + `card-text.data.js` + `cards-sheet.py` | HD-024: review sheet of every boon, combo and augment card in the decision-013 format, drawn by the game's card face at game scale; flags texts that do not fit. `_cardface.py` is shared with cards-text.py | none: the game itself |
| `talents.inject.js` (game-proto) | HD-052, round 6 (2026-11-01): the talent ICONS in the game's own class panel (17m, since 0.97.74) plus two sheets (one tree in every style with names; all nine trees in one style). Styles for all 54: A pictogram (a top-down diagram: you = filled dot, foe = hollow ring), B the HUD skill glyph of the tier's slot + a mark (faster, bigger, pierces, pulls...), C A's pictogram in a colour per tier. Rounds 1-5 (HD-045, the screen; d414c29): one screen per class, variants as an accordion, the tree as a spine with one fork per tier | none: the game itself |
| `doors.inject.js` (game-proto) | HD-026 / decision 015: the two kinds of boon doors; upgrade-door icon A (gold orb + double chevron) / B (violet orb + double chevron) / C (violet gem + chevron) / D (today's orb + violet arrow badge), new-boon icon today or with a + badge, plates and the door tip lines, three door sets, four biomes, open / closed | none: the game itself |
| `demon.inject.js` (game-proto) | HD-058 (night 2026-10-31): Binder's demon, new art: Today / A Bound Imp (biped, hunched, long arms, shackles) / B Shade Hound (four legs, bone mask, rune collar) / C Hollow Familiar (floating hood, bone claws); all in dark ink + bone with the player's cyan core (eyes, runes) as the ally mark; "Poses" (walk, wind-up, strike, last second beside a Husk) or "Play" (the bot plays Binder); optional cyan bond line | none: the game itself |
| `quake.inject.js` (game-proto) | HD-057 (night 2026-10-31): the Maul's Quake readability: Today / A stepping stones (dashed preview of the three burst circles, each fills then erupts, the heavy one double-rimmed) / B fault line (a crack runs to each burst) / C lane (the whole strip fills forward); aim preview on / off; "Demo" (a line of dummies, a Quake every 1.6 s) or "Play" | none: the game itself |
| `classes.inject.js` (game-proto) | HD-056, round 4 (rounds 1-3: c4a2f9e, 47ddbbf, 0480ebf): class = palette, variant = element; rows Blade / Maul (with its recorded slam) / Ranger / Occultist, a Glow view (class glow A / B vs today's cyan) (decision 019). Round 1: the look of the classes (Duelist / Ranger / Occultist; body, garment, palette only, weapons untouched). Per class Today / A / B / C and two palettes; views: lineup at rest, all options grid, motion recorded from the real sim (attack, dash, special; body and weapon only, no slash / shot effects), play it yourself (the real game with the chosen look, bot optional), the hub class card (Today / A / B / C). Zoom 2x magnifies the world in logical units. Shared core kept: cyan eye, hands, motes, ground glow | none: the game itself |
| `classcard.inject.js` (game-proto) | HD-056 (2026-11-01; round 2 the same day: class colour only, A2 medallion + weapon sign / B2 no ring + sign / B3 portrait panel / B4 rune circle under the feet): the hub class card for the interim class look (decision 019): Today (weapon art) / A the figure in the medallion / B a bigger figure + the weapon as a badge, each with or without the class colour, showing the chosen variant; the nine interim figures as drawn in a run; Shade's two daggers (decision 020, point 1): A second dagger held / B hands alternate / C reverse grip, in motion recorded from the sim. Holds `drawLookPlayer`, the one figure function the build would call from `drawPlayer` and the hub | none: the game itself |
| `demon.inject.js` round 2 / `classcard.inject.js` daggers round 2 | 2026-11-01 (Maciej: demon C with the class-colour marks; daggers B, the reverse-grip idea without twisted arms): demon C1 Shroud (taller, tattered hem, long fallen hood) / C2 Chains (shackle chains to the floor, small horns) / C3 Halo (a turning rune ring, tattered hem), marks violet by default; daggers B / B2 (far guard high) / R2 (off hand reversed) / R3 (both reversed, the blade hangs under the fist, arms in their normal pose) | none: the game itself |
| `classcard.inject.js` round 3 | 2026-11-01 (Maciej: demon C2 built in 0.97.80; cards: B2 beats B4, which had its circle in the background, not under the feet; daggers: "the problem is the Duelist figure as a whole"): cards B5 (B2 + a rune ring round the feet, its front half over the legs) / B6 (B2 + a glow pool and a contact shadow) / B7 (B2 + a low step); the Duelist's body T (decision 019) / D1 (darker steel, pauldron under the sword arm, belt) / D2 (D1 + a knee-length coat and booted legs that stride, the body stands taller) / D3 (D2 + a short cape lined in the class colour) / D4 (D2 + Shade's low guard at rest), daggers B everywhere; the Shade view compares the bodies in motion (walk added to the recording) | none: the game itself |
| `classcard.inject.js` the one version | 2026-11-01 18:21 (Maciej: hub card B2 with B4's smaller sign; Duelist D1, the legs dropped; daggers B): opens on the picks only (hub, figures, Shade in motion today vs the pick); "pokaż stare rundy" shows rounds 1-3 | none: the game itself |
| `classcard.inject.js` Duelist arms round 1 | 2026-11-01 18:39 (Maciej: the arms are poor in every melee variant, not only Shade's): `ARM` modes keep the game's swings and blade angles and move the hand: A1 guard in front (lower shoulder, wider and flatter hand path: the fist rests in front of the chest, below the face) / A2 A1 + the blade forward at rest / A3 A1 + the Maul in both hands; the view "Duelist w ruchu" shows Blade / Shade / Maul x today / D1 with today's arms / A1 / A2 / A3, recorded from the sim | none: the game itself |
| `classcard.inject.js` arms: A3 picked, built | 2026-11-01 19:02: Maciej picked A3; the class look was built in 0.97.81 (`src/16u_art_look.js`). The weapon switching hands in motion and the thick arms go to board HD-060 | none: the game itself |
| `weaponlook/round1..3.inject.js` (game-proto) + `mockup-round1..3.html` | HD-019 stage 1, 2026-11-01 (decision 021): the look of the weapon variants as STILL frames from the real game (1:1 and a 2x view; rest, mid-action, Special, a crowd of 7 Husks) on the 0.97.81 skeleton: round 1 Maul / Shade dagger shape / Bow / Volley / Downpour A / B / C; round 2 D / E / F (rejected); round 3 believable D / E / F. The `.html` files are exactly what Maciej received (about 1.3 MB each, committed on purpose for the HD-060 analysis); rebuild with `python prototypes/game-proto.py prototypes/weaponlook/roundN.inject.js <out.html>`. Picks: Maul Sledge, Shade hybrid (not drawn), Bow Longbow, Volley Cord reel, Downpour Sky bow | none: the game itself |
| `hd060/round1.inject.js` (game-proto) | HD-060 stage 1, 2026-11-02 (decision 022, option C): MOCKUP of the hand-and-weapon rig as still frames from the real game (1:1, 2x view): Today vs A / B / C for 1. arm and fist proportions, 2. the raised wind-up (Blade hit 1, Maul full wind: above the head / behind the head / on the shoulder, with layers back / mid (over the torso, under the hood) / front), 3. the Maul in two hands (together / spread / sliding grip), 4. Shade's two hands (far high / far behind / near high; the far hand always behind the body), 5. the bow inside the figure x1.27 (near or far hand on the grip, flattened pitch). Rows = five aim angles, columns = rest / wind-up / Special. Weapons keep today's shapes. The `.html` is not committed: `python prototypes/game-proto.py prototypes/hd060/round1.inject.js <out.html>` | none: the game itself |
| `hd060/round2.inject.js` (game-proto) | HD-060 stage 1 round 2, 2026-11-02: arms C (picked in round 1); topics 2-5 again with the HD-019 weapon picks (Sledge, Shard/Stiletto hybrid, Longbow, Cord reel, Sky bow; bows x1.27 in the figure): 2 the raised wind-up (Blade, Maul), 3 the Maul in two hands, 4 Shade's two hands, 5 the bow's two hands (Bow / Volley / Downpour). First mockup in the trial layout above. `python prototypes/game-proto.py prototypes/hd060/round2.inject.js <out.html>` | none: the game itself |
| `hd060/proto1.inject.js` (game-proto) | HD-060 stage 2, 2026-11-02: the PROTOTYPE IN MOTION of Maciej's mockup picks (arms C, wind-up A, Maul A, Shade B, bow C), the HD-019 weapon looks, bows at 43 / 46 / 48 px and a new Quake strike pose (drawing only, clock from QUAKE_FX). The page steps the real simulation live in scripted loops (attack, Special, walking; five angles or a full turn; 1x / 1/2 / 1/4, pause, single step) and draws each tick twice: Today and New, 3x and 1:1; in New any topic can be switched to its other options for comparison. "Zagraj" (P) runs a normal room with the rig (god mode on, G). Verdicts ok / popraw per item and the copy button (C) | none: the game itself |
