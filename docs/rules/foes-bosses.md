# Rules: foes and bosses

Court guards, damage from the world, boss parts, boss hooks and the Lords III echoes. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- Court foes with a guard use `courtGuardBlocks` (parry -> riposte, heavy hits break it). The guard is a readable stance (gold
  arc on the floor + light on the blade) with a short raise where hits still land; keep that tell if the final boss reuses it.
- Damage from the world to foes (sunshafts, the Cinderworks' steam nozzles) goes through `envDamage`, never `hitEnemy` (no boons, crits or on-hit effects).
- Boss parts (0.97.04, the Thornmother's roots / pods / petals): enemies with `def.part` (`killEnemy` breaks them without kills,
  Embers, heal or on-kill effects; never shoved) and `def.ghost` (no body block). Pin them in their `update` (gusts add velocity
  directly). Set `withered` before `killEnemy` to remove one without its `onDeath`. Their floor marks are drawn from the boss's
  `drawTelegraphs`; `def.subBar(e, y)` draws extra HUD under the boss bar.
- Boss hooks (0.97.02): `def.hitMult(e, o, kind)` scales one hit (the Kiln's valves: hit direction `o.kx/ky` along its facing),
  `def.onDamage` runs after it. Boss attacks list their `phases` in CONFIG. No HP floor on phase thresholds (tried in 0.97.02, Maciej: overflow
  past a threshold was only a few % and never mattered).
- Wrathful Lords III echoes (`11g_echo.js`): run only at rank 3; an echo replaces one attack pick of an idle boss.
