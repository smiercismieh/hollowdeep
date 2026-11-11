# Rules: classes, variants, allies

Classes and weapon variants, the Blade's armour and Bastion, Shade's decoy and allies (the demon). Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- Weapon variants (`10b_variants.js`): `G.variant` null = base and every hook returns early (keeps the Pact 0 replay); a ground mark that must not be parried calls `hurtGround()`.
- Night 2026-10-16 (decisions 007–010): Blade swing armour (`CONFIG.blade.swingArmor`, applied in `hurtPlayer` while `p.atk`; the 0.97.48 leech was removed in 0.97.52). Blade · Bastion (0.97.53, replaced Riposte;
  `variantGuard` in `hurtPlayer`, `hurtByShot` set by `updateProjectiles`; withdrawn in 0.97.54 via `CONFIG.variants.hidden`, which `variantOf` skips, so a hidden variant does not exist for the hub / goals / Lab while its code and tests stay): a new attack that hurts through `hurtGround` (cannot be guarded) also needs a line in `NO_PARRY_STATES` (10b), or Bastion players get no tell.
- Classes and variant slots (0.97.64, decision 014): class ids `melee / ranged / magic` live in `CONFIG.classes` over the weapon ids (code and logs keep
  `blade / bow / staff`). A new variant is a `VARIANTS` entry with `slot` 2 or 3 and a `def` key (`VAR_DEF` line in 17b), its name in `CONFIG.variants.names`;
  unlocks come from `CONFIG.variants.unlock[slot]` (class win at Pact >= pact, then Embers) unless the id is in `free`. `?unlock=all` (`TRIAL_ON`) opens every
  variant for a test without buying anything and tags the log (`trial: 1`). Per-variant progress (`Save.data.vprog`) is the hook for the talent tree (HD-045).
- Shade's decoy (0.97.65, 10b): while a foe acts on the decoy, `G.player` is a Proxy whose x / y / px / py are the decoy's (vx / vy 0) for that foe's
  `enemyThink`; a new foe that reads `G.player` works with it unchanged. Damage from inside a foe's update must go through `hurtPlayer` (or `hurtGround` for blasts,
  which the decoy rule treats as round): `decoyHurt` decides whether it also reaches the real player. Bosses act on it only in `*_w` / `*_c` states.
  0.97.76 (decision 020): the ambush opens a crit window (`p.critT`, `vanish.window`; `atk.window` swings are Attack crits, the larger of crit and backstab);
  while playing Shade, crit procs go through `rogueProcOk` (Spark Gap once per swing, leech once per 0.5 s; its clock is a WeakMap on the player).
- Allies (0.97.67, Binder's demon, 10b): `G.allies` holds player-side bodies (updated in 15_update, drawn in `drawEntities`); their damage goes through `allyHit`
  (no boons, crits or on-hit effects) and a kill they make has `lastKind 'ally'`, which `killEnemy` uses to skip heals and on-kill effects. An ally never draws from `G.rng`.
  0.97.77 (decision 020): with `summoner.demon.special` its blows go through `demonStrike` = `hitEnemy` kind `special` + `o.ally` (+ `o.noRoll`: crits from a per-demon meter,
  still no `G.rng`); the log keeps them as `ally`; `e.byAlly` kills run on-kill effects for at most `demon.healCap` per summon (`allyKillOk`). A guard that parries an `o.ally` hit
  must not riposte. Foes go for it through `demonSwap` (called from `decoySwap`, the same Proxy trick with `DEMON_PROXY_H`; `G.decoyPass.demon` set) and `demonHurt` drains its life.
