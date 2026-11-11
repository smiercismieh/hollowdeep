# Rules: boons, augments, talents

Burn, boon slots and offers, augments and talents. Read this before you change that area.
Moved out of `CLAUDE.md` on 2026-11-11 (Maciej; the text is unchanged). A new rule of this area goes here.

- Burn stacks (0.94): call `applyBurn(e, dps, src, dur)` with a `src` key of its own for every new fire source (sources with
  the same key refresh each other instead of stacking); read `e.burn.dps` / `e.burn.n`, never write `e.burn` by hand.
- Boon slots (0.97.08): a boon's `slot` decides exclusivity. Attack / Special / Dash (`CONFIG.boons.slots`) hold one boon each, so a
  new boon there replaces the owned one (`markReplace`) and gets as many of its own augments as the old one had (0.97.16, `card.carry`); keep one boon per family per slot.
  A slot boon needs at least 2 augments, or a swap can't carry them. 0.97.22 (Maciej): the upgrade roll and fills lift Common to Rare only (`upgradeMax`); 0.97.24: a Rare comes back as Epic
  only through `epicUpgradeChance` (0.15, never a fill); REPLACES shows in every offer again (`replaceChance` 1), but a slot whose swaps were turned down `slotRejectLimit` times rests `slotCooldown` offers. Before changing offer rules, compare variants with `tools/offersim.js`. Passive numbers live in `CONFIG.boons.passive` (0.97.16). Passive and Combo are unlimited.
  0.97.72 (HD-026): boon doors split (`CONFIG.boons.doors`): an upgrade door is `reward: 'upgrade'` and opens `openBoonPick(onDone, 'upgrade')` (`rollUpgradeOffer`);
  other offers read `doors.newUpgradeChance` / `newAugChance` instead of `upgradeChance` / `epicUpgradeChance` / `augmentChance` while `doors.on`, so a test of the old rules sets it false.
  A new door reward kind needs `REWARD_RGB`, a `drawRewardIcon` case, `doorLabel`, `DOOR_TIP` and an `applyReward` case.
  A new special effect hooks `boonOnSpecial` / `boonOnKill` (09b, `e.lastKind` = what killed it), a dash one `dashEffects`.
- Augments (0.94, `09d_augments.js`): a new one needs an `AUGMENTS` entry (boon, name, flavor, desc, apply), its numbers in
  `CONFIG.boons.aug`, a stat default in `baseStats()` and a line in the augment regression test.
- Talents (0.97.74, `10c_talents.js`, decision 017): a talent number lives in `CONFIG.talents.n`; a talent that changes a config table changes the per-run copy
  in `TAL_MODS` (read through `talCfg` / `bowCfg` / `staffCfg` / `RG` / `MC` / `SC` / `RC` / `VO` / `GLC`), never CONFIG; every other hook starts with `tal(id)` or `if (G.tal)`,
  so `G.tal` null is the plain variant (Pact 0 replay). A new reader of a talent-changed number (art, HUD, bot too) uses the accessor. Armour goes through `armorNow(p, hit)`.
  A new talent: `TALENT_TREES` + `TALENT_TEXT` (the card must fit: regression "talents 0.97.74") + `CONFIG.talents.n` + a `TALENT_ICON` entry (17n, 0.97.86) + a line in the "tiers 2-3" check.
Card texts (`CARD_TEXT`, wording rules): `docs/rules/ui.md`.
