# Test backlog

Things for Maciej to check in a playtest. Each build adds its items at the top of the "Open" section (with the version). After a playtest: a checked item moves to "Checked" with a one-sentence conclusion, and the run details go to `PLAYTESTS.md`.

Review 2026-10-18 (Maciej asked: many items were checked in play but never reported): 168 open items went through the logs in `playtests/`, `PLAYTESTS.md` and the code. 28 remain below (several old items merged into one), grouped by what they wait for; the rest is closed in the first section of "Checked". Closing tags: **[log]** = the logs answer it, **[moot]** = the feature was removed, replaced or rebuilt, **[no remarks]** = played many times with it and nothing reported; weak evidence, reopen any of them by saying so.

## Open

### Latest builds
- [ ] 0.97.94: Cinderworks rooms: in one normal run, do the steam nozzles feel fair (1.1 s of warning), and do you ever lead a foe into one on purpose?
- [ ] 0.97.92: The upgrade door (violet, double chevron): its offer screen says "Choose an Upgrade". Is that the word you want?
- [ ] 0.97.91: The riposte rows reach your export: play the King in the Lab (biome 4, boss) or a full run into biome 4; `python tools/logsum.py` shows a RIPOSTES block. Nothing in the game looks or plays differently.
- [ ] 0.97.90: Pact screen: Anointed shows +1 level per rank; the total and the Ember multiplier follow; the Goals grid's last column is Pact 27.
- [ ] 0.97.90: A win with Anointed ranks records the new (lower) level; your older records and the gates they opened stay as they were.
- [ ] 0.97.89: The Occultist's new looks in real runs (HD-086): Staff (shards behind the head), Glyphs (rune-stone cap, stones at the hip), Binder (horns, chain): do the three variants read apart at a glance in a crowd and next to the Duelist and the Ranger? Binder next to his demon after a Special.
- [ ] 0.97.89: Backpedalling (aim one way, walk the other) and dashes: the cap tip, the hip stones, the chain end and the shards swing forward, then settle; nothing pops or flickers.
- [ ] 0.97.89: Hub: the class runes behind all three cards (too faint or too strong on your screen?) and the figures cut at the card's edge (Staff's shards on the left, Binder's shackle at the bottom).
- [ ] 0.97.88: Floor order in real runs: runes, glyphs, rain, Quake, the decoy and the talent tells under the foes' telegraphs. Can you still find your own circles (rune radius, rain edge, Epicentre edge) in a crowd? The Maul's slam area under the telegraphs, with its rim back (white just before it lands).
- [ ] 0.97.88: Big bursts at 50% (Blade spin, Maul slam, rune and glyph blasts, Cinder Burst, the frost nova): do hits still feel heavy on your GPU? The Maul slam's core stays as long as before (25 frames, computed), only smaller: does it hide a Husk's lunge?
- [ ] 0.97.88: Rain Cloak: inside vs outside your rain at a glance, with the edge never the brightest line on the floor.
- [ ] 0.97.87: Talent tells in real runs, in a crowd and at bosses: Epicentre's cracks, Footwork Guard (two signals in 0.25 s: too much, or do you catch them?), Rain Cloak's edge when the circle is far from you.
- [ ] 0.97.87: Charge Ward: a full run with the shell on: does it get in the way? Is the cooldown arc at the feet enough?
- [ ] 0.97.87: Blood Bond: does the red brand under you ever read as a foe's circle (known issue, violet is the option)? Does the flash across the arena get confused with a telegraph?
- [ ] 0.97.86: Class panel, all nine trees: does any icon read wrongly in the real cards? Pause with talents: 28 px icons beside the names (watch Deep Wind C); a full build late in a run (the slots sit 38 px lower, is anything cut off?); the hover tooltip.
- [ ] 0.97.85: Codex > Talents: easy to find a talent? Do the CONFIG tags under each card help, or are they noise?
- [ ] 0.97.84: The Pact screen with high ranks: are the rows readable? Wrathful Lords III is the longest, at the smallest font.
- [ ] 0.97.84: Deadline in a run: the counter "Deadline 2:35" and the "Deadline passed" moment.
- [ ] 0.97.84: Pause > build view and Controls with each weapon: do the new sentences read well?
- [ ] 0.97.83: Occultist weapons (HD-071): Staff (C2), Glyphs (wand) and Binder (skull staff) in a run: do they read at a glance in a crowd, next to the Duelist and the Ranger? Is one hand enough everywhere?
- [ ] 0.97.83: Glyphs: the scroll floating out on RMB (1.4 r, 0.8 s): readable at full speed, not in the way? Fire up-forward while it is out (the wand crosses the scroll).
- [ ] 0.97.83: Staff: does the rune pose (head pointing at the spot) read as a cast, or too close to the firing pose when the cursor is straight ahead?
- [ ] 0.97.83: Binder: the demon call pose (staff raised 0.45 s) and the upright firing pose (the skull tips 30%): does a burst read as firing?
- [ ] 0.97.83: The Staff family at a low or capped frame rate (Settings > Frame cap): the poses should look the same at any frame rate now (#174).
- [ ] 0.97.82: New arms and weapons (HD-060): Blade, Maul, Shade and the three bows in a run: is the weapon always in one readable hand, do the arms look right next to the body, does anything flicker in fast combos (the arm over the face in wind-up A, Shade's backhand)?
- [ ] 0.97.82: The new weapon looks in a crowd and in boss rooms: Sledge, Shard/Stiletto, Longbow, Cord reel, Sky bow (46 px: still recognisable?).
- [ ] 0.97.82: Quake strike pose and the bow Special poses at full speed: do they read, are they too short or too long? Does the hammer landing ~3 frames after the first burst bother you?
- [ ] 0.97.82: Bow aimed straight up / down (the bow arm follows 60% of the aim): do the arrows still look like they leave the bow?
- [ ] 0.97.82: Hub class cards: the Ranger's bow is taller now (does it touch the card's edge?); Shade and Maul with the new weapons.
- [ ] 0.97.81: Class look: every variant in a run (Blade, Shade, Maul, the three bows, Staff, Glyphs, Binder): does each class read at a glance in a crowd? Does the Duelist's sword hand stay off the face? Does the Maul read as two-handed?
- [ ] 0.97.81: Hub: the class cards (figure over the weapon sign, class bar): does the equipped variant show, does nothing cover the texts?
- [ ] 0.97.80: Binder: does the new demon (C2) read in a crowd, and do you see where it is and how long it has left (the violet arc)?
- [ ] 0.97.79: Maul: with RMB ready, does the dashed path and far circle tell you where the Quake goes? On the cast, does the crack read with the circles?
- [ ] 0.97.78: Binder: melee foes walk to the demon (violet chevron), shooters and casters keep aiming at you. Does the demon now help instead of pulling blasts next to you?
- [ ] 0.97.77: Binder: do your Special boons now show on the demon (Cinder Burst burns, Hoarfrost slows)? Does the demon feel like it carries its share (the log's ally share was 9% in Michał's run)?
- [ ] 0.97.77: Binder: nearby foes turn to the demon (violet chevron over them): readable? Does it make the run too safe? (It was already the safest variant in Michał's log.)
- [ ] 0.97.77: Binder vs the King: the demon's blows into his guard are parried without a riposte at you.
- [ ] 0.97.76: Shade: does the reach feel close enough to the Blade's now? Vanish, strike out of it: do the gold daggers and the chip next to HP make the 1.5 s crit window obvious, and is it worth stepping out of the shadow for?
- [ ] 0.97.76: Shade vs the King: break his guard with the ambush swing, then use the window; slashes into a raised guard still feed his riposte (unchanged on purpose).
- [ ] 0.97.76: Shade talents: Quick Smoke (1 s window every 4 s), Thick Smoke (2 s every 8 s), Shadow Run (2 s of ×1.5, no crits): is any of them the obvious pick?
- [ ] 0.97.75: Maul: hold LMB: the slam circle is round and the foes inside it are the ones hit. Downpour: the rain mark is round; foes just above or below it (inside the circle) are hit, as the circle shows.
- [ ] 0.97.64: hub: the three class cards and the class panel (click a card): can you see at once what is equipped, what is locked and why, what costs Embers? Equip → Descend still quick?
- [ ] 0.97.64: the strip under each variant card (runs, wins, best Pact, next unlock): useful, or noise? (no "Talents" label on purpose)
- [ ] 0.97.55: an elite with Warded (Pact: Anointed): the numbers after the shield show at most one decimal.
- [ ] 0.97.55: a REPLACES card: click the orange band behind it; your boon shows in full; click it (or the band) again to go back. Does it ever pick by accident?

### Waiting for a Pact you have not played (your highest is Pact 2; only Michał has played Pact 8)

### Waiting for other people or other hardware
- [ ] Michał: Chrome on the RTX 3070 (Windows Settings → System → Display → Graphics → Chrome → High performance, full Chrome restart, `chrome://gpu` shows NVIDIA), on mains power, then Full bench in fullscreen 2560×1440 like the previous one (board HD-015). Optionally on the integrated GPU: bench with Frame cap 72.

### Systems nobody has used yet

### Questions only you can answer (no data in the logs)
- [ ] Volley and Glyphs beyond "Volley: very strong on single targets, but fun": do Glyphs change how you play the Staff (a field before a wave, on the boss's path; camping the Kiln)? Do Special boons on a recall / glyph read well?
- [ ] Meta goals (0.97.34 / 0.97.37 / 0.97.42): do the goal grid and the "Next goal" line under Descend give you a reason for the next run, or just sit there? With Embers ×1.05 per Pact point, is anything (record, goals, feats) pulling you above Pact 2? (Board HD-006, HD-007.)

## Checked

### Closed 2026-10-31 (decision document: docs/decisions/018-decisions-2026-10-31.md)

- [checked] 0.97.74: the class panel: find the tree, read a card, buy a tier, switch picks without help? (Esc or a click outside closes it) **Maciej, 2026-10-31: talents "are fine in themselves"; visuals and placeholders remain (HD-052). No 0.97.74 runs in the 2026-10-31 export (last run 26 Oct), so this is an impression from play, not from the log.**
- [checked] 0.97.74: tier I of the variants you play: does each talent change how you play? Which one do you pick, and why (> 60% of runs = dominant, decision 009)? **Maciej, 2026-10-31: talents "are fine in themselves"; visuals and placeholders remain (HD-052). No 0.97.74 runs in the 2026-10-31 export (last run 26 Oct), so this is an impression from play, not from the log.**
- [checked] 0.97.74: `?unlock=all`, tiers II-III: do the new rules read on screen (Piercing Lunge, Epicentre, Arrow Step, Tripwire, Homing Storm, Echo Rune, Chain Glyphs, Soul Swap, Blood Bond, Bound Strikes)? Any that feels like pure power? **Maciej, 2026-10-31: talents "are fine in themselves"; visuals and placeholders remain (HD-052). No 0.97.74 runs in the 2026-10-31 export (last run 26 Oct), so this is an impression from play, not from the log.**
- [checked] 0.97.73: Bow at Pact 0-2: does the Bow feel weaker without half-draw damage? Which rhythm do you play now (taps, full draws, mixed)? Is the full-draw moment (ring, sound) readable enough? **Maciej, 2026-10-31: no big difference felt, "leave as is" (HD-051).**
- [log] 0.97.72: export the log after more runs: `logsum.py` "BOON DOORS" counts which door was taken when both stood side by side (Maciej, 2026-10-26: log after more runs). **Maciej, 2026-10-31: the 31 Oct export has one run with doors (Bow · Downpour win, 0.97.73): 15 boon doors, 7 upgrade doors, boon and upgrade door side by side twice (1 boon, 1 upgrade). Too few to count; not pursued.**
- [checked] 0.97.72: the upgrade door's offer: 3 of your boons up or augmented; worth a room? Does Rare → Epic from a door feel earned or too easy? **Maciej, 2026-10-31: doors are "git, leave as is" (HD-026).**
- [checked] 0.97.72: new-boon offers now rarely show an upgrade / augment (10% each): do you miss them? Fewer combos per run (simulated 2.35 → 1.91): noticeable? **Maciej, 2026-10-31: doors are "git, leave as is" (HD-026).**
- [checked] 0.97.71: Volley / Shade / Maul: hover the Attack icon, open the pause build view and Controls: does the Attack line describe the variant you hold? **Maciej, 2026-10-31: UI smoke test closed, no objections.**
- [checked] 0.97.70: Shade at 15 damage per slash: still too weak against bosses (especially the King's guard), or about right? **Maciej, 2026-10-31: Shade is too weak: short fighting distance, the Special is not rewarding. Ideas: two weapons, Special gives crits for a time window instead of one hit. Moved to analysis as its own task (HD-020).**
- [checked] 0.97.69: Lab (`?lab=1`): the "Class stats: on" chip, a Duelist stage (base or Shade): does +20 max HP change how melee feels, or only the numbers? (decision 014: the council says not needed) **Maciej, 2026-10-31: class stats closed as "no" (maybe per variant later; HD-029).**
- [checked] 0.97.68: Downpour (`?unlock=all`, Ranger → Downpour): does the delay make you place it ahead of foes (a read), or does it simply always land? Is the ring readable as yours (cyan), never mistaken for a foe's mark? **Maciej, 2026-10-31: Downpour "git", but its cast marker is an ellipse, not a circle (HD-053), and "not only visually" (to clarify; HD-021).**
- [checked] 0.97.67: Binder (`?unlock=all`, Occultist → Binder): is building Charge for a demon a real choice against the base rune? Does the demon read in a crowd (its ring, the claw)? **Maciej, 2026-10-31: Binder: the demon is "a bit useless", Special boons do not work on it (no freeze, no burn), foes do not target it so it runs after enemies doing nothing. Redesign task HD-022 (HD-023 for boons x variants). Log note: his only Binder run is 0.97.70 (4 rooms, abandoned), before Bound Strikes (0.97.74).**
- [checked] 0.97.67: Binder: the demon is invulnerable and ignored by foes (v1): too safe? too weak (~30 DPS at full Charge)? Should its kills count for on-kill boons? **Maciej, 2026-10-31: Binder: the demon is "a bit useless", Special boons do not work on it (no freeze, no burn), foes do not target it so it runs after enemies doing nothing. Redesign task HD-022 (HD-023 for boons x variants). Log note: his only Binder run is 0.97.70 (4 rooms, abandoned), before Bound Strikes (0.97.74).**
- [checked] 0.97.66: Maul (`?unlock=all`, Duelist → Maul): does winding into a Brute's or an Elite's slam and staggering it feel like a read, or like a free win? Is the immunity ring visible enough? **Maciej, 2026-10-31: Maul "seems really OK"; its cast circle must be a true circle consistent with the other marks, not an ellipse (HD-053). Tap/hold and small-foe questions not answered.**
- [checked] 0.97.66: Maul: tap vs hold: does the jab ever come out when you wanted a slam (or the other way)? Does the slam area on the floor tell you where it will land? **Maciej, 2026-10-31: Maul "seems really OK"; its cast circle must be a true circle consistent with the other marks, not an ellipse (HD-053). Tap/hold and small-foe questions not answered.**
- [checked] 0.97.66: Maul: small fast foes (Husks, Swarmers): too slow to deal with? Quake useful? **Maciej, 2026-10-31: Maul "seems really OK"; its cast circle must be a true circle consistent with the other marks, not an ellipse (HD-053). Tap/hold and small-foe questions not answered.**
- [checked] 0.97.65: Shade (open the game with `?unlock=all`, Duelist → Shade): is the vanish a real decision, or a button you press on cooldown? Did any hit taken while hidden feel unfair or unexplained? **Maciej, 2026-10-31: Shade is too weak: short fighting distance, the Special is not rewarding. Ideas: two weapons, Special gives crits for a time window instead of one hit. Moved to analysis as its own task (HD-020).**
- [checked] 0.97.65: Shade: do the `?` / `!` marks and the gold notch behind a foe read in a crowd? Can you find the decoy? **Maciej, 2026-10-31: Shade is too weak: short fighting distance, the Special is not rewarding. Ideas: two weapons, Special gives crits for a time window instead of one hit. Moved to analysis as its own task (HD-020).**
- [checked] 0.97.65: Shade vs bosses: a boss attack started while the decoy stands goes for the decoy: readable, too strong, too weak? **Maciej, 2026-10-31: Shade is too weak: short fighting distance, the Special is not rewarding. Ideas: two weapons, Special gives crits for a time window instead of one hit. Moved to analysis as its own task (HD-020).**
- [checked] 0.97.65: Shade: damage and speed feel: daggers too weak (the bot cleared rooms 20-50% slower than the Blade on 3 seeds)? **Maciej, 2026-10-31: Shade is too weak: short fighting distance, the Special is not rewarding. Ideas: two weapons, Special gives crits for a time window instead of one hit. Moved to analysis as its own task (HD-020).**
- [checked] 0.97.64: class names (working: Duelist / Ranger / Occultist) and the sets in decision 014: pick one **Maciej, 2026-10-31: working class names stay (Duelist / Ranger / Occultist), revisit after the variants are reworked (HD-017).**
- [checked] 0.97.64: open the game with `?unlock=all`: the orange TEST MODE line, every variant pickable; without the flag nothing is open that was not before **Maciej, 2026-10-31: UI smoke test closed, no objections.**
- [checked] 0.97.63: boon picks: can you read a card at a glance now (headline, rows, keyword colours)? Hover a keyword: is the rule useful, does the tooltip get in the way? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.63: an upgrade card (old → new), a REPLACES card with a kept augment, an augment card, a combo: anything cramped or unclear? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.63: HUD / pause tooltips, the pause build view, the Forge and the Codex: the same text everywhere, nothing cut off? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.62: crowded rooms and bosses without hit-stop: any freezes left? Do hits still feel heavy enough (shake, flash, sound), or is something missing? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.61: the bottom bar without boxes and the top corners with the side shade: readable in every biome (bright rooms, torches behind the text)? Skills far enough from the screen edge? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.61: the new boon glyphs on the cards, in the HUD and the Codex: can you tell boons apart at a glance? Any that still read badly? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.61: Settings › Show tips again, then a new run: the hint above the bar with the pulsing icon, the first wave waiting until all four steps are done; does it feel forced? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.61: a dash boon with 3 augments: the dash count readable on the icon's edge? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.60: hits / heals on the HP bar smooth, shake / flash not too much? Bow / Staff / variants: new symbols and the special's counters. **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.59: pause, Restart / Abandon: the question appears; Esc back to the pause menu, Enter does it. **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.59: Settings / Controls: bottom margin even? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.58: rebind a few keys (also a mouse side button) and play a room; anything not responding, or a moved key doing something unexpected? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.58: pause in a long run: build readable, 10+ passives fit? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.58: bosses: do the armour / window badges and the gold bar tell you when to hit? Bigger window numbers too loud? **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.58: anything on the HUD clashing with the bottom edge of the floor. **Maciej, 2026-10-31: UI smoke test closed, no objections (HD-024, HD-025, HD-042, HD-043).**
- [checked] 0.97.57 (Lab, `?lab=1`): Play from a stage → From a logged run with a Glyphs / Volley run: the Variant toggle shows that variant. **Maciej, 2026-10-31: closed with the Copy result decision (feature to be removed, HD-046) and the Lab fix (#111).**
- [checked] 0.97.57: after a run, press Copy result, then export the log: the run shows `resultCopied 1` (logsum `night:` line). **Maciej, 2026-10-31: closed with the Copy result decision (feature to be removed, HD-046) and the Lab fix (#111).**
- [moot] 0.97.56 (no gameplay change; 2026-10-24: one Bow and one Staff · Glyphs run at P2 on 0.97.57 logged, Blade runs still missing): play any run as usual and export the log; plain Blade at Pact 0 helps the bot comparison most (D3), the 2 Drought II Blade runs below count too. Bow / Staff runs give the first ranged numbers since 0.97.23. Does the export feel bigger or slower? **Maciej, 2026-10-31: melee closed without a further build (HD-001); heavy-rank Blade runs not needed. Gap: nothing above Pact 2 with the current Blade.**
- [moot] Decision 011 (2026-10-22), before any further melee build: **2 Blade runs with Drought II** (healing ×0.5; other ranks free, note them). Does the room tax still heal away before the bosses, and does the Blade die where ranged would not? Export the log after both. **Maciej, 2026-10-31: melee closed without a further build (HD-001); heavy-rank Blade runs not needed. Gap: nothing above Pact 2 with the current Blade.**
- [checked] 0.97.55: Shockwave (and other augments with a size): does "1.8 m" read well, or would you rather have no number (only "around the target")? **Maciej, 2026-10-31: Shockwave: remove the number, no metres (HD-046).**
- [moot] 0.97.54: Elite Brute: does the combo still carry you into the slam? (not reported) **Maciej, 2026-10-31: closed with the melee decision (HD-001).**
- [closed-not-played] 0.97.23 / 0.97.40 Deadline (no run with it since the description was rewritten): is it clear the limit is for the whole biome ("3:20 left in biome" on the HUD)? Is the 2 HP/s penalty noticeable but not absurd? **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] 0.97.23 Pact 3–6 (e.g. Relentless I + Horde I + Anointed I + Deadline I): which modifiers change decisions and movement, and which are just "more numbers"? Horde II–III: are room Embers about the same as without it (0.97.40)? **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] 0.97.23 Wrathful Lords II with the Blade: a wall, or fine? **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] 0.97.32 / 0.97.35 Wrathful Lords III (never played outside the Lab bench): is the echo readable (ring in the donor's colour, "Echo of …" under the HP bar, the donor's telegraph +0.15 s)? Any overlap with the host's telegraph with no way out (King: guard during the roots)? King F2: root lines visible behind the court columns? Harder than II, or easier (the boss only walks during an echo)? **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] 0.97.50 Feats at Pact ≥ 8: does "Feat: clean kill" appear and the cell light on Pact → Goals → Feats? Are the caps fair (Blade ≤ 45, Bow ≤ 10, Staff ≤ 15; `logsum.py` shows `featNear`)? Do they give you a reason for another run at Pact 9+? **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] After Michał's log (0.97.39): Pact 8 with the Blade, or with Deadline 2+, to see where the Pact starts to hurt (Michał or you). **Maciej, 2026-10-31: closed in bulk; Deadline, Pact 3-6, Lords II-III and Feats at Pact 8+ were never played. They return naturally through the talent tiers (Pact 4 and 8).**
- [closed-not-played] Michał: why did he abandon the Weekly after 20 s? **Maciej, 2026-10-31: a question for Michał, not a test; dropped.**
- [closed-not-played] Friend 2 (RTX 4070, stutters on the King #62): one King fight to the end with a log export, plus Lab Full bench and Tint A/B (0.97.21, 0.97.26, 0.97.28). **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] Friend with the Radeon R9 200 (0.97.17): did he feel stutters at the Kiln and the Thornmother (log: 106 frames > 50 ms)? **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] A new person on a clean browser (0.97.19): after the tips, do they understand the doors, the shrine, the swap and augments? (Everyone so far had played before.) **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] Weekly with a friend on the same build (0.97.36): same week code, same rooms and offers? Is the week's Pact (6–10 pts) a good level, or too hard for him? Is the panel readable? **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] Safari (0.97.43, optional): F and the fullscreen toggle in Settings. **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] MacBook (0.97.44): Esc in fullscreen during a run leaves fullscreen and pauses; F leaves without pausing. (The fix was asked for; no MacBook run since.) **Maciej, 2026-10-31: closed in bulk (hardware and people checks that block nothing); reopen by saying so.**
- [closed-not-played] Exile (0.97.29, win at Pact 4 to unlock, then buy it): Banish button / B on the boon pick. Does banishing change your builds? Nobody has bought it (Michał bought Augury, not Exile). **Maciej, 2026-10-31: closed in bulk (Exile, Augury, Lab stages, Tint A/B, hub buyout pace); the hub is to be rebuilt (HD-054) and the economy is in the talent tiers (HD-007).**
- [closed-not-played] Augury (0.97.29): can you feel the more frequent augments? Only 1 run with it (Michał, level 2). **Maciej, 2026-10-31: closed in bulk (Exile, Augury, Lab stages, Tint A/B, hub buyout pace); the hub is to be rebuilt (HD-054) and the economy is in the talent tiers (HD-007).**
- [closed-not-played] Lab, start from a stage (0.97.26 / 0.97.35): King with the "Generated" build and with a variant (Volley / Glyphs, also locked ones). Does the build look like what you tend to have at that point? (Michał did one "from a logged run" start: the variant was not carried over, #111.) **Maciej, 2026-10-31: closed in bulk (Exile, Augury, Lab stages, Tint A/B, hub buyout pace); the hub is to be rebuilt (HD-054) and the economy is in the talent tiers (HD-007).**
- [closed-not-played] Lab Tint A/B on your PC (0.97.28, ~7 min, Frame cap Off, hands off) and a look at the 4 modes on a frozen Kiln. Only matters if a cheaper tint is needed for weaker GPUs (#83). **Maciej, 2026-10-31: closed in bulk (Exile, Augury, Lab stages, Tint A/B, hub buyout pace); the hub is to be rebuilt (HD-054) and the economy is in the talent tiers (HD-007).**
- [closed-not-played] Hub buyout pace (0.97.40): how many runs to buy everything without gates after the ×0.6 Ember change? You play with Arsenal + Sorcery only on purpose, so this needs someone who buys (Michał needed 5 runs before 0.97.40). **Maciej, 2026-10-31: closed in bulk (Exile, Augury, Lab stages, Tint A/B, hub buyout pace); the hub is to be rebuilt (HD-054) and the economy is in the talent tiers (HD-007).**
- [checked] Copy result (0.97.33 / 0.97.47, bottom strip and C): do you or your friends use it? It cannot be read from the logs: the copy happens after the run is filed, so `resultCopied` is never recorded (#125). If nobody uses it, drop it? **Maciej, 2026-10-31: "absolutely nobody uses it": Copy result is removed (HD-046).**
- [checked] Codex in English (0.97.51): open `dist/hollowdeep-wiki.html`; anything still Polish, cut off, or a name that should match the game better (Rend, Root reply, Slam march, Bolt ring, Dying exhaust, Furnace breath)? **Maciej, 2026-10-31: nothing left in Polish in the Codex.**


- [checked] 0.97.72 upgrade door vs boon door at a glance: Maciej, 2026-10-26: yes, they are distinguishable.
- [checked] 0.97.72 boon door next to an upgrade door: Maciej, 2026-10-26: a real choice; which one depends on the stage of the run. The log will show the split.

- [checked] 0.97.60 dash mark under the feet and statuses beside HP: Maciej, 2026-10-24: OK. Obsidian: OK (felt smaller in the prototype: the artifact drew at about half size).
- [checked] 0.97.60 first-run hints: Maciej unsure about hints that follow the character; options (a fixed place, holding the first wave) proposed in chat, his decision.

- [checked] 0.97.58 first Begin opens Controls once: Maciej, 2026-10-24: not a good answer for new players; replace it with first-run hints in the first room, like the tips (HD-042, next bar build).
- [checked] 0.97.58 skill bar: Maciej, 2026-10-24: does not like it. Key label should sit on or under the bottom edge (ARPG style), icons centred, passives anchored right, dash charges invisible in a fight, rarity gem not worth the space, augment pips almost invisible; work on bar prototypes first (artifact "Hollowdeep Skill Bar"). Confirmations for Restart / Abandon and modal margins: fixed in 0.97.59.
- 0.97.57 drawing fixes (Maciej, 2026-10-24, Bow and Staff · Glyphs at P2, both won: "everything seemed fine"): bow in the hand and arrows from it, staff bolts from the crystal, Kiln ember rain from the chimneys (6 and 7 rain casts seen), the Thornmother's pollen wave (2 bursts in the Bow run), door icons. **[no remarks]**; reopen any of them by saying so. Copy result was not pressed, so #125 stays open in the list above.
- 0.97.54+ Blade at Pact 2 (Maciej, 3 wins: 0.97.54, 2× 0.97.55): rooms 8.4 damage / 0.67 hits per room (old Blade P2 11.4 / 0.83; Staff 1.7), clear 24.0 s (Staff 23.6); bosses per fight Warden 46 (sweep), Kiln 20, Thornmother 34 (Staff 36), **King 141, of it the King's riposte 208 of 423** (decision 011). Elite Brute question still not reported.
### Review 2026-10-18 (closed without an explicit report)

Maciej's logs since 0.97.24 rules: 11 full wins (0.97.46–0.97.54, P0–P2), plus Michał's 0.97.39 runs. Numbers below come from these unless stated.

- [log] 0.97.24 Rare → Epic 15%: Epic at the end 1–7 per win, average 4.3 (simulation 3.7). Rarity grows again without the 9-of-11 Epic of 0.97.20.
- [log] 0.97.22 augments: 3–12 per win, average 7.3 (simulation ~6), about half from fills. "Too strong combinations" stays with #19 / #63 (balance 0.98).
- [log] 0.97.24 swaps: REPLACES taken 10 of 155 shown (6.5%), slot rests (`slotRest`) fire. No complaint since 0.97.24, so it works as a rare emergency swap; whether it comes "when you need it" was not reported.
- [log] 0.97.24 King frame log: done in 0.97.45–0.97.46 (long frames 20–33 ms only at boss intros and the King's crescent, compositor, JS < 1.5 ms); 0 frames > 50 ms on the RTX 4080 in every run since.
- [moot] 0.97.24 Frame cap 120 on 240 Hz: never used (cap Off in all 31 runs logged since 0.97.39) and not needed on your PC (0 frames > 50 ms).
- [log] 0.97.21 "you: stutters in biome 4 on the RTX 4080": none in the numbers (above); 0.97.23 drops on the King were the tint cost, fixed in 0.97.27.
- [log] 0.97.17 "did you feel a stutter, fullscreen or window, monitor Hz": 238 Hz (env), drops felt on the King in 0.97.23 (PLAYTESTS), none reported since 0.97.27.
- [log] 0.97.31 variant unlock: Riposte, Volley and Glyphs unlocked and played after Pact 2 wins (Michał: Glyphs at Pact 8).
- [log] 0.97.31 Volley: 1 win, 126 recalls, lowest damage of that evening, King 1:43 vs 1:22 plain Bow; Maciej: "very strong on single targets but fun, rewards positioning". Recall through crowds not reported as too strong.
- [log] 0.97.35 Volley bench scene: run on the MacBook (115–120 FPS) and on Michał's PC (JS p95 14.5–15.5 ms at 1080p); fine.
- [log] 0.97.32 Lab `lords3w` / `lords3k` bench: MacBook 0 frames > 25 ms from lords3w on; Michał in line with his other scenes. Gameplay items of Lords III stay open (never played).
- [log] 0.97.30 Forge is a shop and opening it is comfortable: opened in every Threshold (3 per run) by both players since 0.97.39, no complaint.
- [log] 0.97.30 "is any item always the best": purchases since 0.97.39 boon 20, augment 12, reroll 10, temper 9, whetstone 5, mend 3; no single winner (boon most often).
- [no remarks] 0.97.37 Forge tip panel; 0.97.40 augment / temper cards with descriptions and no "No longer fits"; biome 4 Shard counter stops. Bought augment / temper many times since.
- [log] 0.97.40 Embers per win now 1076–1800 (P0–P2). Ember doors taken 11 of 169 offered, but you buy nothing in the hub, so Embers are worth nothing to you: no conclusion about the doors (#107, board HD-007).
- [no remarks] 0.97.41 weapon record with a variant (your Staff · Glyphs P2 win beat the base Staff P2); 0.97.42 "Embers ×…" on the hub and Pact screen.
- [no remarks] 0.97.47 post-run screen: record wins (0.97.53) and deaths (0.97.53 Bastion) seen since, nothing reported overlapping.
- [no remarks] 0.97.29 save reset v5 message and Pact records kept; hub 3 × 4 tiles.
- [no remarks] 0.97.26 Lab isolation (also a regression check) and the LAB pill / bench line (3 benches run).
- [log] 0.97.23 Pact 0 = 0.97.22: replayed by the regression suite against the archive; nothing different reported at Pact 0.
- [log] 0.97.23 records: "New record" lines in the log (pact.record) after Pact 2 wins.
- [no remarks] 0.97.23 hub Pact frame and ranks screen (you set Anointed I every run since 0.97.45); Anointed affixes in a crowd and the Mortar flash (every Pact 2 run since 0.97.45, about 18; the only report was the Warded decimals, fixed in 0.97.55); Ember multiplier at the shrine / end of the run; log export with the `pact` line.
- [moot] 0.97.23 Horde III too cheap for 1 point: tracked as #104 / #67 and board HD-008 (decision, not a test).
- [moot] 0.97.53 Bastion (4 items): withdrawn in 0.97.54 after 2 deaths at the Warden ("unplayable in this form", PLAYTESTS).
- [log] / [moot] 0.97.49 Riposte fix (4 items) and 0.97.39 "no parrying blasts": 0.97.51 run parried 32 of 51 (63%, target ≥ 45% met), but damage 27 per room in biome 2 and "still unplayable" in crowds; Riposte replaced by Bastion in 0.97.53, now no Blade variant. The red crossed circle was not rated.
- [moot] 0.97.31 Riposte window and special boons on parry: same as above.
- [log] / [moot] 0.97.48 leech (4 items): leech "changes nothing" (0.97.51), removed in 0.97.52; the Blade is not the safest weapon (0.97.54 P0: 8.7 per room vs Staff 4.0, Bow 1.9); the lighter knockback was folded into the 0.97.52 / 0.97.54 Blade ("better than it was").
- [moot] 0.97.38 bot in the Forge: nothing to play.
- [moot] 0.97.34 "should Next goal also be in the hub": built in 0.97.37 (its usefulness is in the questions above).
- [moot] 0.97.33 "do friends compare cards, the condition for the weekly seed": the Weekly was built in 0.97.36 anyway; whether the card is used is in the questions above.
- [no remarks] 0.97.20 tip panel and signs by the doors; 0.97.19 tips don't get in the way, swap confirmation panel, "?" on cards.
- [no remarks] 0.97.16 "Keeps 2 augments" line; a rejected boon sitting out (`sitOut` events in every run, no complaint). [moot] passive feel: superseded by the 0.97.22 rarity rework.
- [no remarks] 0.97.15 quality name; 0.97.14 card texts (you read them closely: the 0.97.55 report was about numbers, not words); 0.97.13 frames, bold numbers, one REPLACES per offer; 0.97.12 icons, combo icon, HUD box; 0.97.11 REPLACES stack (now also clickable, 0.97.55).
- [log] 0.97.08 new boons since 0.97.24, taken / offered: Reaping 6 / 35, Hoarfrost 4 / 40, Soul Drain 4 / 24, **Updraft 0 / 37** (dead card, #126). Difficulty: answered in 0.97.22 ("much harder, but beatable"). Fire no longer in every run: burn 3–16% of damage (0.97.10–0.97.13 findings).
- [no remarks] 0.97.08 REPLACES shows what goes out; "a sense of my build" was not reported (slots are now the core of every run).
- [no remarks] 0.97.05 top root in both layouts; 0.97.04 root fan, Uprooted window, pods, lash wedge, F3 petals, side look (20+ Thornmother fights since; length and damage stay with #44, balance 0.98).
- [no remarks] 0.97.03 Kiln back, Stokers (`fed:stoker` events), lava; 0.97.02 exhaust, furnace breath, F3 for ranged weapons, wheel and Stoker look. Kiln numbers stay with #39 (0.98).
- [no remarks] 0.97.01 too much red in F2–F3 (about 20 King fights; #37 stays as a note) and the King's side look (#36 stays).
- [no remarks] 0.96 Staff: charge and rune, readability, Bulwark, boons with the Staff, side look, hub illustrations (about 9 Staff wins of yours, "mega fun"); numbers stay with #22.
- [no remarks] 0.95 burn stack numbers; [moot] 25% augment chance (superseded by fills and option E: ~7 augments per win); which augments are taken is in the logs (`boon/augment:A`) and goes to #19 (balance 0.98). Effects without art stay as #20.
- [log] 0.94 augments are a real choice: 3–12 per win, taken alongside new boons; which Ember augments win: see #19.
- [no remarks] 0.90 Thrall, Bulwark, Sporecap, Vinelasher side models (you postponed the rating; dozens of runs since). Say if you still want a redraw pass.
- [moot] 0.87 "2 profiles or more directions": a design question, not a test; moved to the board (HD-037).
- [moot] 0.83 side-view prototype items: side view only since 0.97.07.
- [moot] 0.82 save reset v3, boon upgrades at 30%, buffed passives (all reworked since: saves v4 / v5, option E, passive cut 0.97.16). [log] combos: 1–6 per win, taken 62% of the time (R-001-D2). [no remarks] combo tip, crypt variants in biomes 2–3.
- [no remarks] 0.81 Vinelasher after the nerf, biome 3 "everything at once", Rootbound obstacles; [moot] 0.80 biome 3 difficulty (bosses, slots and the Pact since; balance 0.98).
- [no remarks] 0.72 shrine readable (and a tip since 0.97.19); [moot] save reset message (seen at several resets since).
- [no remarks] 0.70–0.71 "Unlocks combo" tip, golden ribbon, crypt torches; combos too strong goes to #19 (0.98).
- [moot] 0.66 Kiln (×0.5 armour, core window): rebuilt in 0.97.02.
- [moot] General: "boons too strong in the crypts" (slots, passive cut, option E since; balance 0.98); Warden leap fairness: no complaint, but the Warden is the Blade's weak spot (decision 011: 31 vs Staff 12 per fight).
- [moot] 0.97.50 mastery line counts from 0.97.50: a note, not a test.

### Earlier

- 0.97.54 Blade (Maciej, 2026-10-17, 4 wins: 3× P0, 1× P2): P0 rooms 8.7 damage / 0.60 hits per room (old Blade 12.3 / 0.86; Staff 4.0), blow damage 3.2, clear 22.5 s (as the ranged weapons); Kiln vent damage 0 in all 4 runs (old: 24 at P0, 92 at P2 per 4 runs); thorn ring 24 in 3 P0 runs (old 117 in 4). Decision 011 gates met at P0 except dashes (73% of the cap) and the Warden (31 vs Staff 12 per fight). P2: 1 run, 10.7 per room, King 255.
- 0.97.54 Kiln / Thornmother bands (Maciej, 2026-10-17, 1 run at P0: "it's OK"): no vent and no ring damage taken (8 vent and 3 ring wind-ups, so he still stepped in at times); the Warden cost 78 (stomp 38) in that run. More runs pending.
- 0.97.52 Blade, armour and reach (Maciej, 2026-10-17, 2 wins at P0 / P2): damage per room 10.0 / 7.8 (old Blade 12.3 / 11.4; Bow 1.9 / 2.5, Staff 4.0 / 1.7), clear 22.7 / 20.6 s (now the fastest), boss fights 0–84; "better than it was". Only 2 runs (≥ 3 asked). The armour rim was not noticed (21 of 45 hits landed during a swing). Hit 3's lunge walks the player into hug-blasts (Kiln vent, Elite slam): decision 011 addendum.
- 0.97.46 run snapshot (Maciej, 2026-10-15: "works"): 1 resume in the Blade Pact 2 win, logged as `resumes: 1`; no stutter after entering rooms on his PC.
- Michał's bench in fullscreen 2560×1440, integrated Radeon: JS p95 32.5–44 ms in every scene, at 1920×911 9–15.5 ms. Cause of #61 for him: the integrated GPU at 1440p (Chrome does not use the RTX 3070).
- `chrome://gpu` on Michał's PC: Canvas "Hardware accelerated" (also Rasterization, Compositing, WebGL). The "canvas drawn in software" hypothesis is out (#61).
- Bench from Michał's computer (0.97.39, window 1920×911, 145 Hz): 130–143 FPS, JS p95 in boss rooms 9–11 ms, while in his runs at 2560×1271 it was 32–41 ms. The bench ran in the background, so these are not his play conditions. Resolution suspected, waiting for a repeat in the game window (#61).
- 0.97.43 fullscreen on the MacBook (Chrome): F and the toggle work; Esc only left fullscreen without pausing (Maciej wanted a pause: 0.97.44).
- Pact 8 (Michał's log, Staff · Glyphs): won on the 1st attempt, 17:38, 274 damage; room modifiers do not hurt, the Pact 8 gate puts up no resistance (#104).
- 0.97.30 Forge prices (Michał's log, 3 full runs): spends down to the last Shard (390 per run: 4 purchases, about 1.3 per Threshold), most often augment and boon, reroll for the remainder, never Mend / Whetstone. Always 112 left = biome 4 income (#106). There was no saving up for the King.
- 0.97.29 hub pace (Michał's log): everything without gates + Augury after 5 runs (3 past the Warden). Too fast relative to the goal of 5–8 runs for the whole hub, if the Pact gates guard nothing (#104, #107).
- 0.97.27 tint look: Maciej "it's elegant" (exact tint as in 0.97.24).
- 0.97.27 full bench (RTX 4080, 1440p, 238 Hz) vs 0.97.26: exact tint costs on large bodies: Kiln JS p95 1.5 → 11 ms, average 210 → 185 FPS, worst second 166 → 128; court JS p95 6 → 10, worst second 169 → 138; Frost crowd (9 frozen small ones) JS p95 2; King, Warden, Vault unchanged. Still 0 frames > 25 ms. File `playtests/2026-10-14-maciej-lab2.json`.
- 0.97.26 full bench (RTX 4080, 2560×1440, 238 Hz, no cap, the version with outline tint): all 6 scenes 210–237 FPS, p95 4.5–8.5 ms, p99 8.5–13 ms, max 16.7–20.9 ms, 0 frames > 25 ms, JS p95 ≤ 6 ms. On this card there are no stutters in the bench; the JS spikes of 33–41 ms from the King in 0.97.23 (human play) did not repeat.
- 0.97.25 outline tint: Maciej: "looks very bad, visible pixels on the model edges". Reverted in 0.97.27.
- 0.97.22 REPLACES card 50% (playtest 2026-10-14 on 0.97.23, Pact 0, every weapon): Maciej: too few swaps when a slot has the wrong boon; he held off picking a boon for a slot, waiting for the right one (log: Blade Dash empty until room 11, Staff Special until room 16). Cards held back 35 times, shown 25, taken 3. The earlier conclusion "swaps are dead" applied to slots with a boon he was building around.
- 0.97.22 upgrades only up to Rare: Maciej "is not a fan"; he prefers a smaller chance of Rare → Epic to none. At the end Epic 1 / 2 / 3, Rare 9 / 8 / 7.
- 0.97.22 difficulty: "much harder, but beatable without upgrades, as expected". Log: Blade clearly harder (21:35, 642 damage, Vault down to 50 HP), Bow and Staff faster and with similar or less damage than in 0.97.20 (n = 1 per weapon).
- 0.97.22 export: the "REPLACES held back" line works (14 / 12 / 9 per run).
- 0.97.16 swap with augments (0.97.20 logs, 3 runs by Maciej + a friend): 3 of 46 REPLACES cards taken (6.5%, previously 4%), once with an augment; the friend 0 of 12. Carrying augments did not change behaviour: see PLAYTESTS.
- 0.97.16 end of the run (the same logs): fills taken 17 of 38 (45%), so it is a choice, not "take it because it is there". But mainly upgrades: 7 per run, 9 of 11 boons at Epic (Blade, Bow).
- 0.97.16 max HP / Bloodletting: max HP at the King 125–173 (previously 175–289); healing in a run 179–415 HP (the friend 974 in 49 min).
- 0.97.16 cooldown: works (Last Stand / Vitality sat out 2–3 times each), but they are still the most often shown.
- 0.97.18 reset: Maciej's first run on 0.97.20 without upgrades, Bow only after buying Arsenal: save wiped, the log kept the old runs.
- 0.97.17 frame measurement: works in Chrome and Firefox (open: did the friend feel stutters, Maciej will ask). Maciej (RTX 4080) about 233 FPS without stutters; the friend (Radeon R9 200, Firefox, 3440×1440) 106 frames > 50 ms, mainly Kiln and Thornmother (KNOWN_ISSUES #61).
- 0.97.04 pollen wave (Bow 0.97.10, 3 of 4 waves hit, 105): Maciej: with the Bow it is hard to time the dash, at first it looked unavoidable; stays unchanged.
- 0.97.10 Skip (Bow / Staff logs 0.97.10, Blade 0.97.13): used 3 times, only in offers with 2–3 swaps; after the limit of 1 swap (0.97.13) not once. Not tempting, works as an emergency exit.
- 0.97.13 swap limit (Blade log): at most 1 REPLACES card per offer, avg 0.59. Mechanically it works; the dead cards however shifted to repeating passives (Vitality 10 / 22 offers): see PLAYTESTS.
- 0.97.09 Codex (filters, one sentence with rarity numbers): Maciej "elegant".
- 0.97.07 (Staff run, win): everything looked and worked as before, no problems. 0.97.06 log 2: export with the new fields works (checked on this run, `tools/logsum.py`).
- 0.83 / 0.87 side or top view, permanent toggle: settled. Side by default since 0.97, top view removed in 0.97.07 (Maciej, 0.97.04 and 2026-10-10).
- 0.97.04 (2 wins, Blade and Bow): in F1 it is immediately clear that it is about the roots; the top middle root was hidden by her head (moved in 0.97.05). Phase design "very cool". Time 41 / 39 s, below the target 51–62 s; damage 0 / 66 (only the root fan). The difficulty curve over time does not add up (Kiln 30–31 s the shortest): balance 0.98.
- 0.81 Thornmother (burrowing, BLOOM OPEN): outdated – boss rebuilt in 0.97.04 (Maciej after 0.97.01: "turret", 0–56 damage, 51–62 s). The root lines stayed (no complaints about readability).
- 0.97.02 (3 runs to the Kiln, every weapon): the redesign "turned out well", phases more varied. Back unreadable (bonus only by accident), Stokers not visible (bug: counter while idle), lava should flood proportionally: all fixed in 0.97.03. Time 41–58 s, i.e. like the old Kiln (average 50 s); damage 0 / 53 / 0. HP held at the phase threshold rejected before the playtest (Maciej).
- 0.97.01 (3 runs, fresh save): King "mega fun to play", design "10/10". The Blade died on him (55% boss HP), Bow 1:25 and Staff 0:57 won; the riposte is the main source of damage, so the guard works. Fight length below the 2 min target: for balance 0.98, carefully. Bosses of biomes 2–3 to be reworked later (Maciej).
- 0.97.00 (3 wins, every weapon, fresh save): biome "totally distinct", atmosphere to be confirmed, no reservations so far; too easy and too few enemies (with the current scaling it shortens the run, balance 0.98.x); guard / lancer / adept impossible to assess because they die too fast; sunshafts negligible, but "fine" as another mechanic to avoid; Champion probably too easy (10.9–26 s); columns from the side OK.
- 0.96 (1 run, win): Staff "mega fun to play". Strength: "totally OP" (bosses about 2× faster than in previous wins, but with Might 5); we do not touch balance until biome 4 (Maciej: all 3 weapons with boons are OP). The remaining 0.96 items still open.
- 0.94: burn stacks can be felt ("it's good"). The Flare Step blast is not confused with an enemy attack (checked only on the 1st boss in god mode). 30% for an augment is too much: 25% since 0.95. Stack numbers should tick separately, not as one sum (0.95).
- 0.93: Hexer (soft, flowing hood + robe of plates) "elegant". Side view of Bonecaller, Hexer and Swarmer accepted.
- 0.92: Hexer "much better", but the hood stiff, and the robe of star-shaped layers made a wide cone; the robe should be from the earlier version (0.93).
- 0.91: Bonecaller (bow to the target, straight line) "elegant"; doors OK; the Hexer's hood looked even worse, the character from the top view should come back (0.92).
- 0.90: Blade no problem; boons at the right edge OK; burn/frost "much better"; the boss door should be in the middle (0.91); the Hexer's hood looked like a helmet (0.91); the Bonecaller's aim line was crooked (0.91: the bow turns to the target); narrower doors OK, but they were lower and the threshold like a windowsill (0.91).
- 0.89: slashes OK, but the Blade sometimes came out from behind the character / odd grip (fixed in 0.90). Bolt OK. Side aim line: two lines were confusing (one since 0.90). New spawn OK. Player scale and the other changes OK; boons should be at the right edge (0.90).
- 0.88: circles readable; Bonecaller "much better"; Hexer to be straightened (new model in 0.90); doors stuck out past the wall like a window (narrower in 0.90); HP at a glance OK, he does not look at the dash (short cooldown); a click outside the boon frame can attack (stays).
- 0.87: Swarmer "elegant" (stays). Bonecaller: the face looked stuck on, he should stand upright like an archer. Hexer: character OK, but should stand at about 45° and lean only in flight (both fixed in 0.88).
- 0.86 (full biome 1 from the side): the whole thing "really appeals". Bonecaller and Hexer lost their menacing character, Swarmer too tall and with different legs than from the top (fixed in 0.87). HP bars / statuses / variants no remarks.
- 0.85: side view direction tentatively OK; the boss from the side "looks much better". Next step (Maciej): all of biome 1 from the side, to judge the whole in the game (0.86).
- 0.84 (Codex): opens, nothing missing; live preview and PNG save work. Maciej did not verify the descriptions (accepted for now). Most "boxy": Brute, Elite Brute, Flarecaster and all bosses (from the top they are in practice circles with attached parts); combat animations too simple (e.g. the Warden's swing: the pose stands still for most of the swing, the blow in 1–2 frames).

- 0.81 (log): economy 2460 too cheap – a win gives 730–760 Embers (about 3 wins to max). Changed in 0.82.
- 0.81 (log): "bank or risk" is a real decision – with the Blade he banked both times, with the Bow not once.
- 0.81 (log): Kiln with the Bow 0:46, with the Blade 1:14; Thornmother 0:57 / 1:24. Bow faster, no changes for now.

- 0.81 (log, win on a fresh save): full run 18/18 in 13:57 (biomes 4:12 / 4:25 / 5:20).
- 0.81: boss times Warden 1:21, Kiln 1:14, Thornmother 1:24 – all on the target of about 1:20. Kiln dealt 19 (vent) + 13 (Thrall's flare).
- 0.81: combo boons offered 4×, taken 4× (Funeral Pyre already in the crypt). They appear, but are not a choice – always taken.

- 0.80: biome 3 looks different and has its own atmosphere. Sporecap and Stalker OK. Vinelasher: pull too strong (nerfed in 0.81). Impression of "everything at once" on a speed/dash build (eased in 0.81). Obstacles poorly visible (brightened in 0.81).

- 0.69: title screen fills the room, utility on the bottom wall (Maciej: "noticeably better").
