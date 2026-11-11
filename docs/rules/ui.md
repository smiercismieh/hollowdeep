# Rules: UI, HUD, menus, texts

The HUD bar, menus and overlays, tips, controls and the texts players read. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- Text on screen must never overflow its box. `fitText()` shrinks the font, then ellipsizes.
- `titleText()` draws digits in the UI font, because Georgia's old-style numerals look uneven.
- The floor is 40–1240 × 64–656 (`CONFIG.arena.floor`, thinned in 0.88). The strip 656–720 is wall and
  holds the HUD (0.97.60, `17j_hud_bar.js`: HP from the left edge, statuses beside it, skills centred on x = 640, passives from the right; nothing above y 663).
- Menus and overlays (title, hub, pause, boon pick, summary, settings, controls) keep their content on the
  floor (40–1240 × 64–656). Only utility buttons (Menu, Settings, Controls, Reset, Export) and the version
  sit on the bottom wall strip; the only thing on the top wall is the hub's Ember bank (0.89, Maciej asked) and the in-run
  HUD corners. The regression suite checks every button.
- Tips for new players (0.97.19): a new one-time tip is a `TIPS` entry (07b; `panel: true` for a floor panel) shown with `showTip(id)`
  at its moment; seen ids live in `settings.seen` (survive a progress reset), `tipOn` is false for the bot. Card picks from the UI go
  through `choosePick` (first REPLACES asks), tests and the bot call `pickBoon`. A new card type pill gets a `CARD_HELP` line.
  The door tip is built from the doors present (`DOOR_TIP`, a new reward kind needs a line); a panel opens away from the player (`CONFIG.ui.tipTopY` or the floor bottom).
- Controls (0.97.58, HD-042): gameplay input reads bindings, never fixed keys: `bindHeld(id)` / `bindHits(id, code)` (03_input), `Input.lmb` / `Input.rmb` mean
  Attack / Special held. A new rebindable action is a `BIND_ACTIONS` entry (+ `GAME_BINDS` if a run reads it); a text that names a key uses `bindName(id)`
  (or `withKeys()` for texts written with LMB / RMB); Esc / Enter and the menu keys stay fixed. A slot boon only recolours its HUD skill icon (Maciej: same icons).
  A boss window shows its seconds when the boss def has `vulnTime(e)` (the window's length; `e.t` counts up in it).
- HUD bar (0.97.60, 17j): drawing only, its clocks live in `HUD_FX` (boss bar: a WeakMap), never on G or foes. A new timed or stacking effect on the player
  gets a `STATUSES` line (boon or augment, glyph, `on`, `k` = share of time left or -1); a new skill / variant icon gets a `GLYPHS` entry (Path2D, 44-unit box)
  and a case in `skillGlyphId`. A new boon or combo needs a `BOON_GLYPHS` entry (17k, one per boon; `boonGlyph` draws it everywhere; the regression check lists missing ones).
  0.97.61: no boxes behind the bottom bar (frame shadows instead), a side shade behind the top corners (`drawTopShade`); the first wave of the first run waits for the hints (`tutorialHolds`).
- Card texts (0.97.14, Maciej): the action is the subject ("Attacks slow…", "Special deals…", "Dash drains…"); never "hit(s)";
  damage to the player is "take damage"; "crit" / "crit chance", "untouchable", "Burn: X per second", "set off chain lightning".
  0.97.63 (decision 013): what players read is `CARD_TEXT` (17l): a headline + 1-3 rows; labels "Duration", "Radius", "Damage bonus" (a %) / "Damage" (flat);
  [word|kw] keywords (`CARD_KW` colours, `CARD_GLOSS` rules); values per rarity as [C, R, E]. A boon's `desc()` stays the game's own sentence: the regression check
  "card texts" compares the numbers of both at every rarity and checks the card fits, so a changed number must change both. Scaled values that were fractions
  read `CONFIG.boons.tiers` through `tier(key, m)`.
