# Hollowdeep: status

**Working with git (since 2026-10-15):** the source of truth is `main` on GitHub; sessions push builds themselves (night sessions to a branch), the folder on the PC is updated by `aktualizuj.bat`. Rules: CLAUDE.md, "Working on your own".

**Version:** 0.97.81 (2026-11-01): The class look: one figure for the run and the hub (decision 019; card B2 with the smaller sign, Duelist D1, arms A3, Shade's daggers B). Before it: 0.97.80 (2026-11-01): Binder's demon: the new look (HD-058, prototype C2). Before it: 0.97.79 (2026-11-01, night branch): Maul: the Quake's aim preview and fault line (HD-057, prototype B). Before it: 0.97.78 (2026-11-01, night branch): Binder: only melee foes go for the demon (Maciej's answer to decision 020). Before it: 0.97.77 (2026-11-01, night branch): Binder's demon (HD-022, decision 020): its blows are Special hits, nearby foes go for it, bolts 6, knockback 40, Bound Strikes = a heavy first blow. Before it: 0.97.76 (2026-11-01, night branch): Shade rework (HD-020, decision 020): daggers 76 px / 120°, the ambush opens a 1.5 s crit window, Smoke talents' windows = cd / 4, proc limits. Before it: 0.97.75 (2026-11-01, night branch): Maul's slam mark and Downpour's rain mark are true circles, matching their hit areas (HD-053). Before it: 0.97.74 (2026-10-26): talent trees for all nine variants, the new class panel (HD-045, decision 017; no talent = plain game, PACT0_BASE unchanged). Before it: 0.97.73 (2026-10-26): only a full Bow draw is a charged shot (HD-051, decision 017; Weekly ruleset 8, PACT0_BASE unchanged); 0.97.72 (2026-10-25): two kinds of boon doors, new boon and upgrade (HD-026, decision 015; moves PACT0_BASE); 0.97.71 text fixes from the HUD / Pact audit (HD-046, decision 016); night 2026-10-25 (0.97.64-0.97.70, decision 014): classes and the class panel, Shade, Maul, Binder, Downpour, class stats in the Lab only, Shade's daggers 12 → 15. Then 0.97.63 readable boon cards (HD-024, decision 013),
bottom bar without boxes, first-run hints above the bar (HD-042), 0.97.58–0.97.60 controls, pause build view, new skill bar. Every build: `docs/CHANGELOG.md` and `patchnotes/`.

Gameplay loop (separate thread, 2026-10-10: boon slots, the Pact, economy; top view removed in 0.97.07): `docs/LOOP_PLAN.md`. Build B (slots) done in 0.97.08 (fixes up to 0.97.15), checked in 4 runs (`PLAYTESTS.md`). Build C done in 0.97.16 (Maciej's decisions 2026-10-11: passives lighter, about −25%; a swap carries augments; cooldown for turned-down boons + filling a thin pool), playtest on 0.97.20 (3 wins by Maciej + a friend, `PLAYTESTS.md`): dead passives better, swaps unchanged, 9 of 11 boons at Epic. Correction 2026-10-14: the passive cut mostly held (−21% against a −25% target), the problem is that rarity means nothing. Maciej's decision (2026-10-14): option E + REPLACES cards with a 50% chance, done in 0.97.22. Build D (the Pact) done in 0.97.23 (Maciej's decisions 2026-10-14 in `LOOP_PLAN.md`). Next: playtest of 0.97.22 / 0.97.23 (Pact 0 still measures rarity), then D.2 (Wrathful Lords III) or E (hub and economy).
Things to check in playtests: `docs/TEST_BACKLOG.md`. Known issues (to be fixed in bulk): `docs/KNOWN_ISSUES.md`.
Numbering (Maciej, 0.97): 0.97.x = biome 4 and the final boss, 0.98.x = balance, 0.99.x = polish, 1.0 = the final build. Loop builds (C onwards) stay on 0.97.x (Maciej, 2026-10-11). **Maciej, 2026-10-21: stay on 0.97.x for now** (a higher number would suggest 1.0 is close, and he thinks it is still far away): the 0.98.x / 0.99.x steps above are on hold and the balance phase gets no version number of its own until he decides otherwise.
Patch notes for Maciej (one file per version, English since 0.97.48): the `patchnotes/` folder (not uploaded to the claude.ai Project).

## What is in the game

- **Run:**
  - Sunken Crypt: 6 rooms and The Hollow Warden;
  - The Threshold: fountain and a boon;
  - Cinderworks: 6 rooms and The Kiln Colossus (rebuilt in 0.97.02);
  - The Threshold;
  - Rootbound Vault: 6 rooms and The Thornmother (rebuilt in 0.97.04);
  - The Threshold;
  - The Gloaming Court: 6 rooms (the 3rd is a duel with the Sunsworn Champion) and The Eclipsed King (0.97.01);
  - victory.
- **Weapons:**
  - Blade: 3-strike combo, the special is a lunge with a spinning attack;
  - Bow: holding charges a ×2 shot that pierces enemies; the special is a fan of 3 arrows;
  - Staff (0.96, Sorcery): holding = bursts of 3 projectiles (7 dmg, a burst every 0.5 s, range about 450 px), every hit gives a charge (Charge, max 12); special = a rune under the cursor (up to 320 px), blows up after 0.75 s, 26 + 3.5/charge damage, radius 78 + 2/charge, uses up the whole charge, cooldown 4.5 s. The rune is not blocked by shields; a full one interrupts wind-ups and breaks the Bulwark's guard.
- **Enemies:**
  - crypt: Husk, Bonecaller, Brute, Elite Brute, Swarmer, Hexer;
  - Cinderworks: Cinder Thrall, Flarecaster, Bulwark; Stoker (only in the Kiln's phase 2, 0.97.02);
  - Rootbound Vault: Sporecap, Vinelasher, Stalker;
  - Gloaming Court (0.97): Oathknight (guard + riposte), Dusk Lancer (thrust across the room), Crescent Adept (returning crescent), Sunsworn Champion (duel mini-boss); plus Gilded Brute / Elite Gilded Brute / Eclipse Hexer. Fewer foes, each more dangerous (about 4 in room 1, 7–8 in room 6). Sunshafts: fields of light wander around the room and flare every few seconds (hurts the player and foes);
  - crypt foes in biomes 2–3 have a biome variant (colours, name, detail; behaviour unchanged).
- **Slots (0.97.08):** Attack (LMB), Special (RMB) and Dash hold one boon each (5 per slot, one from each family); Passive (9, including Second Wind) and Combo without a limit. A boon for an occupied slot replaces the owned one (REPLACES card): the higher rarity stays, the new one gets as many of its own augments as the old one had (0.97.16, the card lists them), a taken Combo stays.
- **Boon doors (0.97.72, `CONFIG.boons.doors`):** once 3 owned boons can still rise (not Epic), a boon door is an upgrade door with 33%: its offer = 3 owned boons, each one rarity
  step up (Common → Rare, Rare → Epic) or an augment; violet door, double chevron. Every other offer: upgrade 10% (Common → Rare only), augment 10%, no Epic roll. Door picks logged.
- **Offers (0.97.24, rules with `doors.on` false):** a REPLACES card in every offer (at most 1), but swaps for a slot turned down 2 times = the slot rests from swaps for 4 offers; upgrade Common → Rare 30% per offer, and when it doesn't come up, an owned Rare can return as Epic (15%).
- **Offers (0.97.16):** a boon shown and not taken 2 times doesn't appear for 4 offers; when fewer than 3 fresh boons are left, the free places get an upgrade or an augment (without a chance roll). **0.97.22:** an offer shows a REPLACES card with a 50% chance (otherwise another card in its place).
- **Boons:** 24 boons in 5 families (0.97.08: new Hoarfrost, Updraft, Reaping, Soul Drain), with rarities and reroll (free, a number per run), plus 7 combo boons (Combo rarity, 25% per pick after collecting the ingredients). An owned Common boon can return as an upgrade to Rare (30% per pick; since 0.97.22 upgrades and fills don't give Epic, Epic only from a new boon rolled as Epic, a swap keeps it). Since 0.94 augments (since 0.95: 25% per pick, one card): they change how an owned boon works, don't depend on rarity; 49 (Ember 9, other boons 2 each; combo boons without augments).
- **Burn (0.94):** stacks – every source (Searing Edge, Blazing Wake, Cinder Burst, Arc Furnace, Funeral Pyre) has its own burn and duration; the strongest deals 100%, every next one 50%, at most 4 count. Since 0.95 every stack ticks separately (its own number, source colour).
- **Meta:**
  - hub with 9 upgrades (Arsenal unlocks the bow, Sorcery the staff) and weapon choice (3 cards with illustrations since 0.96);
  - economy: carried Embers are at risk; the shrine in the Threshold banks them, every boss multiplies the carried ones ×1.35, death/abandoning keeps half; upgrades 3845 in total (about 5 wins);
  - versioned game save: an incompatible (older) save = start over keeping settings, with a notice (version 4 since 0.97.18: reset before the build C playtest; run log stays);
  - run snapshot (0.97.46, `07f_suspend.js`, key `hollowdeep.run.v1`): on entering every room; after the tab is closed the title asks Continue / Abandon; a resumed room starts over; a snapshot from another game version can only be abandoned (half the Embers);
  - settings: volume, sound, screen shake, damage numbers, tips for new players (0.97.19) (since 0.97.07 no view toggle: side view only);
  - run log (last 60) with JSON export via a button in the hub; since 0.97.06 version 2 (damage dealt by kind and burn source, healing, kills by type, lowest HP in a room, counters for dash / special / boss parts / Stokers / skipped waves, and in boss fights: entries into every state, phase lengths, damage into armour / normal / into the open window). Summary: `python tools/logsum.py eksport.json`.
- **Pact (0.97.23):** modular difficulty in the hub (a frame under the weapon after the first win, a screen with ranks). Hard Hits (+10/20/35% damage), Relentless (shorter foe rest after an attack ×0.8/0.65/0.5, wind-ups unchanged), Horde (waves +20/35/50%, III: next wave at 4 foes), Anointed (2 pts/rank; affixes Volatile / Swift / Warded / Mortar on elites, from II also on foes of the last wave, III: Champion), Drought (healing ×0.75/0.5/0.25), Scarce Gifts (I: no rerolls and no rarity growth, II: rarer boon doors, III: no boon in the Threshold), Deadline (240/200/165 s for the biome's rooms, then −2 HP/s until the boss), Wrathful Lords (2 pts/rank; phases at 75% / 45%, II: faster boss rest; III in D.2). Embers ×(1 + 0.05 × level) since 0.97.42, record per weapon. Numbers: `CONFIG.pact`, code: `07d_pact.js`, `11f_affixes.js`, `16t_art_pact.js`, `17e_ui_pact.js`.
- **Lab (0.97.26, only with `?lab=1`, `src/18b_lab.js`):** Lab button in the hub (bottom strip). Bench: scenes in `CONFIG.lab.bench` (Warden, Kiln, Thornmother, King: Staff with frost and fire; Court with Horde III + Anointed II; Vault Blade with fire and Horde III), the same seed / build / ranks every time, no hub upgrades; a scene ends with a cleared room or after a time limit (60–90 s, quick ×0.5); table FPS / p95 / p99 / max / >25 / >50 / JS p95, export `hollowdeep-lab-*.json` (read by `tools/logsum.py`, a bench session as a table). Start from a stage: build generated (real offers after every room with a 0.85 chance + Threshold, picks by the model from `tools/offersim.js`) or from a run in the log (picks before that room, max HP doors, upgrades from that run; augments carried by a swap are substituted); ranks from the Pact screen, also when locked. Restart / Run again repeats the stage. Lab runs: separate key `hollowdeep.lab.v1`, bank nothing, don't count toward stats or records.
- **Codex (0.84):** `dist/hollowdeep-wiki.html`, built from the same code with every build: foes, bosses (moveset with phases), boons, player, biomes, scale comparison and live preview (real simulation, zoom, slow motion, frames, forced boss attack). Saves nothing. Description text: `src/wiki/wiki_text.js` (numbers inserted from CONFIG).

## Backlog

The development board (CLAUDE.md, "Development board") is the index: one card per thread, decision question and later plan. This section only
says where things stand; the reasoning of older threads is in `docs/STATUS_HISTORY.md` (the backlog as it stood on 2026-10-25), the decisions in `docs/decisions/`.

**Waiting for Maciej** (decisions of 2026-10-31: `docs/decisions/018-decisions-2026-10-31.md`; the TEST_BACKLOG shrank from about 70 open items to 7):
- Nothing is blocked on his runs. He cannot play many; W1 and W2 were decided without the heavy-rank Blade runs.
- Open to confirm: W1 "samo O" read as option A (Anointed 2 -> 1).
- Open to clarify: what "not only visually" means for Downpour.
- Left in TEST_BACKLOG: hub class cards and the strip under variant cards (0.97.64), Warded decimals and the REPLACES band click (0.97.55), Michał's bench on the RTX 3070 (HD-015), two questions (Volley / Glyphs, meta goals).

**Night 2026-10-31 (branch `night/2026-10-31`, report `docs/night/2026-10-31.md`, decision 020):** 0.97.75 circles (HD-053, done), 0.97.76 Shade rework (HD-020), 0.97.77 Binder's demon (HD-022), Maul bot diagnosis (HD-059, FOR MACIEJ TO DECIDE), prototypes HD-057 (Quake) and HD-058 (demon). Open for Maciej: decision 020's list (two daggers, window length / ends on hit, demon crits, Binder aggro: the bot takes more damage with it).

**Day 2026-11-01 (prototypes only, nothing in `src/`):** HD-056 hub class card for the interim class look of decision 019 (`prototypes/archive/classcard.inject.js`: Today / A figure in the medallion / B bigger figure + weapon badge, each with or without the class colour; the nine interim figures; Shade's two daggers A / B / C for decision 020 point 1) and HD-052 talent icons (`prototypes/talents.inject.js` round 6: A pictogram / B skill glyph + mark / C pictogram in the tier colour, all 54). Maciej (same day): class colour yes, card layout round 2 out (A2 / B2 / B3 / B4); talent icons style C, a second round of the icons later (not a top priority).

**Day 2026-11-01, evening (mockup only, nothing in `src/`):** HD-019 (a look per weapon variant), stage 1 = a mockup of still frames from the real game at 1:1 (Maul, Shade's dagger shape, Bow / Volley / Downpour; A / B / C beside Today; rest, mid-swing or mid-draw, Special, and a crowd of 7 Husks). Order decided by Maciej: HD-060 (rebuild how the figures are drawn and animated) goes before the prototype and the build of the weapon looks; the mockup stays inside today's skeleton and flags what needs HD-060. Findings: in a crowd the dagger options are indistinguishable (identity cannot live in the weapon alone, see decision 019's "whole look per variant"); the bow is not scaled with the figure (KNOWN_ISSUES #171), so bow options only read once scaled; Maul A (block) and C (ball) read at 1:1, B's pick does not. The mockup script (`prototypes/weaponlook.inject.js`) is NOT committed (session rule: docs only); it is embedded at the end of the HTML that was sent. Waiting for Maciej's picks.

**Ready to build (board `ready`):** HD-046 text sweep C1-C10 + Copy result removal + Shockwave numbers; HD-008 Anointed 2 -> 1; HD-052 talent icons (prototype out 2026-11-01), bot option, Codex.

**Decisions open (FOR MACIEJ TO DECIDE):** none from the 2026-10-26 review remain except the two clarifications above. Back in `inbox`: HD-006 / HD-010 (what the top of the Pact ladder gives; Feats, Lords III trophy), HD-055 (record with talents used), N1-N3 (names in records, Feats, Weekly; wait for the final class names).

**Balance phase** (still 0.97.x, Maciej 2026-10-21): after enough runs on the current builds. Inputs: boon power curve, court foe count / HP, Champion HP, boss times,
economy, hub upgrade rebuild into run-changing effects (`STATUS_HISTORY.md`, items 2-4; KNOWN_ISSUES "Balance" rows).

**Later** (cards in the board's inbox): weapon names by fighting style, a look per weapon variant, third variants (rogue, rain of arrows, curses + demon),
boons that depend on weapon and variant, new effect animations, readiness for release (gamepad, accessibility, saves),
research R-002 (ranged threat readability) and R-007 (sound), side view with more than 2 directions.

## Known limitations

- Not tested: audio by ear, performance on a real GPU (since 0.97.17 measured in the run log, since 0.97.26 a bench in the Lab on Maciej's computer; waiting for data), browsers other than Chromium.
- Pausing in the first fraction of a second after entering a room shows a black background (the transition is running).
- The log is saved in the browser's localStorage: another browser or cleared site data = a separate / empty log.
- Keen Eye only affects roll weights, so the difference is hard to feel within one run.
- The `--balance` table is not fully deterministic: the same seed gives a different result depending on earlier runs in the same page (some state leaks between runs). Treat before/after comparisons as noise of ±20–30%.
