# Rules: save, Pact, meta systems

The save, the Pact and its replay, the run snapshot, Shards and the Forge, the Weekly and Feats. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- The save key is `hollowdeep.save.v1`; the format version is `CONFIG.meta.saveVersion`. `Save.load()`
  sanitizes corrupt data. When a change can't be read by the current loader (removed upgrades,
  new economy), bump `saveVersion`: older saves then restart (settings kept) with a one-time notice.
  Maciej decided this in 0.72; don't write migrations for such changes. Version 4 since 0.97.18 (fresh save for the build C playtests);
  the notice text is `CONFIG.meta.resetNote`, and a reset never touches the run log.
- The Pact (0.97.23, `07d_pact.js`): read ranks in a run with `pr(id)` (from `G.pact`, all 0 while locked), never from `Pact.data`.
  Rank 0 must be the plain game to the bit: no changed number, no extra `G.rng` draw (the regression suite replays seeds
  against the archive named by `PACT0_BASE`, now 0.97.72 (decisions 007, 010, 011, 013, 015; with `CONFIG.boons.doors.on` false it still replays 0.97.63; the replay is 150 s per weapon and never reaches biome 2, so it said nothing about 0.97.94's Cinderworks rooms and the base stayed); a build that changes the plain game on purpose moves it to its own version). Ranks and records live in their own key `hollowdeep.pact.v1`
  (an older build rewrites the save with only the fields it knows); 'Erase all progress' clears it, a `saveVersion` reset must not.
  A new Pact modifier needs a `PACT` entry (max, cost, desc fitting one row of the Pact screen), its numbers in `CONFIG.pact`,
  a Codex row (automatic) and a line in the "pact" regression check. A new affix: `AFFIXES` + `CONFIG.pact.affix` + a glyph in `drawAffixGlyph`.
  Healing that only fills new max HP passes `gain = true` to `healPlayer` (Drought skips it).
- Run snapshot (0.97.46, `07f_suspend.js`, decision 006): `enterRoom` saves the run (`Suspend.save`) before the room draws anything; Continue rebuilds
  the room with `enterRoom(door, true)`. Run state in G that outlasts a room goes in `SUSPEND_KEYS` (player: plain fields + `PLAYER_OBJ_KEYS`); the "resume"
  regression check compares every JSON-able G field after a rebuild, so a new field shows up there (add it to the keys, or to the test's skip list if it is
  UI / feel / end-of-run). Anything that writes the save mid-room (like `bankAtShrine`) must patch the snapshot, or a resume hands it back. A different `VERSION` is never loaded.
- Night 2026-10-15 systems (decisions in `docs/decisions/`): Shards / the Forge (`13b_forge.js`, `17f_ui_forge.js`): income fixed, stock from its own seed, never `G.rng`; the bot never opens it.
- Hub upgrades can carry a Pact gate (`CONFIG.meta.pactGate`).
- The Weekly Descent (`07e_week.js`, 0.97.36): rooms / doors / waves / offers use their own streams only while `G.week` is set (`weekRoom`, `withWs`, `withOffer`);
  bump `CONFIG.week.ruleset` with any balance change, or friends on different builds share a week code but not the same run. `Bot.shop` (0.97.38) stays off outside balance probes.
- Feats (07d): recorded only from normal runs
  (`featsOn`: not Lab / Weekly / god / bot); a new boss index needs a column in `FEAT_COLS` (17h) and `CONFIG.feats.clean` stays per weapon.
