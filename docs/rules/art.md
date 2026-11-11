# Rules: drawing

Side-view art, a new foe's art, tints, the class look, talent tells, draw order and hit-stop. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- Side view only (0.97.07, Maciej): the top view, its art and the view setting are gone from the game and the Codex.
  Draw new things from the side only; there is no `profileOn()` any more. A new ground telegraph or blast should also call
  `depthCircle` / `depthRim` / `depthBurst` (16l_art_profile_big.js) after the flat circle, or it reads as a sticker on the floor.
- Side view, enemy shots (0.89): drawing code calls `markMuzzle(e, x, y)` at the weapon tip; `fireEnemyProjectile` /
  `lobStart` read it (`freshMuzzle`) so the shot is *drawn* from the bow / ladle (`pr.vo`, `h.h0`) while the
  gameplay position stays the ground point. A new ranged foe needs a `markMuzzle` call in its side-view art.
- Side view, new foe (0.90): every foe has side-view art. A new one needs a draw function registered in `PROFILE_ART`
  (without it `drawEnemyBody` draws nothing),
  a `PROFILE_TOP` (head height, for the HP bar / statuses), a `PROFILE_SCALE` if it should read bigger, pose-sheet rows in
  `src/wiki/wiki.js` (POSE_SHEET) and its states in the side-view regression test. Burn / frost on side bodies follow
  `bodySilhouette`, so nothing per type is needed for statuses.
- Frost / burn tint (0.97.28): status tints go through `drawStatusTint` (mode `CONFIG.perf.tintMode`: exact / cached / half / cachedHalf,
  the Lab can override it per run); hit flash and corpses call `drawTinted` (always exact). 0.97.25's outline fill was rejected by Maciej
  (pixel steps on edges): a cheaper tint must keep the exact body shape.
- Court columns are drawn upright with the bodies (`drawEntities`) and turn see-through via
  `columnAlpha`; a new thing the player must see behind a column (a telegraph centre, a pickup) should be added there.
- The class look (0.97.81, `16u_art_look.js`, decision 019): `drawPlayer` and the hub card both call `drawLookPlayer`; a new variant gets a `LOOKS` entry
  (class palette + element hooks), a new Duelist variant inherits the belt / pauldron / arms. Drawing only: never on G (the resume check), no `G.rng`.
  The arms and weapons come from the rig (16v, 0.97.82; the Occultist's `rigOccult` 0.97.83): a pose clock lives in a WeakMap keyed by the player and eases on `G.clock`, never on `AT`
  (the 0.96 staff pose eased on AT and wrote on the player: #174); a new weapon marks its muzzle with `markPlayerMuzzle`.
  0.97.89 (HD-086): a new dangling part (cap tip, chain, charm) reads `E.drag` (signed along the facing, sprung: `lookDrag`), never `E.trail` (speed only:
  it streams into the motion when the figure backpedals, #181); a chain uses `lookChain` with a fixed link count. The hub card's sign is `drawClassRune` (a new class gets a `CLASS_GLYPH`).
- Talent tells (0.97.87, `16w_art_tells.js`, HD-076): a new tell reads the talent's live state and the same rule as its gameplay (Rain Cloak from the cast, Epicentre on the live body); it goes in `drawTalentGround` or `drawTalentOver`, and in `TELL_RIM_OFF` if it replaces the generic armour rim. Drawing only: a clock is a WeakMap keyed by the player.
- Draw order (0.97.88, decision 026): in `drawWorld` the player's floor marks (talent tells, runes, variant fx, `drawMaulArea`) come BEFORE every foe floor
  telegraph, so a threat's edge and timing fill stay on top; a new player floor mark goes in that first block, a new foe floor telegraph after it.
  The player's big bursts (`bigBurst`, 16h: rings >= `CONFIG.feel.bigBurst.ringWidth` px or radius >= `ringR`, pillars, heavy smears, the frost nova) draw at
  `bigBurst.alpha`; a new big particle type multiplies its alphas by `f` in `drawParticles`. A foe's own particles keep full light: `addP` tags them while
  `FX_FOE` is set (15_update, around the foes' passes); `killEnemy` clears it.
- Small hit-stops share a budget (`CONFIG.feel.hitstopBudget`), 0 since 0.97.62 (Maciej, HD-043: they were the "freezes" in crowds), so only big moments (≥ 0.1 s) hold the world.
