# UI prototypes

Maciej, 2026-10-24: every UI or visual change (HUD, screens, icons, cards, and later the look of new weapon variants or classes)
starts as a prototype of just that piece, iterated with him before anything is built. HD-042 went through four skill-bar prototypes,
then one build (0.97.60).

## How a prototype is made

- **One self-contained HTML file**, sent with `SendUserFile` so he opens it in his own browser (he plays at 2560×1440).
  It is not committed with its data (frames make it large); the template and the script that fills it are.
- **True scale.** The canvas fills the window with the game's own 1280×720 letterbox and `devicePixelRatio`
  (copy `resize()` from `hud-glyphs.template.html` or `src/05_view.js`), so every size is 1:1 with the game.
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
| `cards-text.inject.js` + `cards-text.py` | HD-024: card text variants (today / shorter prose / headline + value rows / rows + keyword colours), icon B; `python prototypes/cards-text.py <out.html>` | none: the game itself |
| `cards-sheet.inject.js` + `card-text.data.js` + `cards-sheet.py` | HD-024: review sheet of every boon, combo and augment card in the decision-013 format, drawn by the game's card face at game scale; flags texts that do not fit. `_cardface.py` is shared with cards-text.py | none: the game itself |
| `talents.inject.js` (game-proto) | HD-045 / decision 015, round 5 (no Back button, class name centred over the variants, a big variant medallion at the tree root, price-button verbs): one screen per class (Maciej chose C): variants as an accordion on the left (the open one in the card format of decision 013: headline + Attack / Special / Defence), the tree on the right as a spine with one fork per tier (fork = state: open, price, or condition); talent icons in the obsidian frame with the base shape as a dashed ghost (base Blade drawn, the rest placeholders) | none: the game itself |
| `doors.inject.js` (game-proto) | HD-026 / decision 015: the two kinds of boon doors; upgrade-door icon A (gold orb + double chevron) / B (violet orb + double chevron) / C (violet gem + chevron) / D (today's orb + violet arrow badge), new-boon icon today or with a + badge, plates and the door tip lines, three door sets, four biomes, open / closed | none: the game itself |
| `demon.inject.js` (game-proto) | HD-058 (night 2026-10-31): Binder's demon, new art: Today / A Bound Imp (biped, hunched, long arms, shackles) / B Shade Hound (four legs, bone mask, rune collar) / C Hollow Familiar (floating hood, bone claws); all in dark ink + bone with the player's cyan core (eyes, runes) as the ally mark; "Poses" (walk, wind-up, strike, last second beside a Husk) or "Play" (the bot plays Binder); optional cyan bond line | none: the game itself |
| `quake.inject.js` (game-proto) | HD-057 (night 2026-10-31): the Maul's Quake readability: Today / A stepping stones (dashed preview of the three burst circles, each fills then erupts, the heavy one double-rimmed) / B fault line (a crack runs to each burst) / C lane (the whole strip fills forward); aim preview on / off; "Demo" (a line of dummies, a Quake every 1.6 s) or "Play" | none: the game itself |
| `classes.inject.js` (game-proto) | HD-056, round 4 (rounds 1-3: c4a2f9e, 47ddbbf, 0480ebf): class = palette, variant = element; rows Blade / Maul (with its recorded slam) / Ranger / Occultist, a Glow view (class glow A / B vs today's cyan) (decision 019). Round 1: the look of the classes (Duelist / Ranger / Occultist; body, garment, palette only, weapons untouched). Per class Today / A / B / C and two palettes; views: lineup at rest, all options grid, motion recorded from the real sim (attack, dash, special; body and weapon only, no slash / shot effects), play it yourself (the real game with the chosen look, bot optional), the hub class card (Today / A / B / C). Zoom 2x magnifies the world in logical units. Shared core kept: cyan eye, hands, motes, ground glow | none: the game itself |
