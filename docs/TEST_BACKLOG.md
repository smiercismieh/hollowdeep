# Test backlog

Things for Maciej to check in a playtest. Each build adds its items at the top of the "Open" section (with the version). After a playtest: a checked item moves to "Checked" with a one-sentence conclusion, and the run details go to `PLAYTESTS.md`.

## Open

### 0.97.55 – UI fixes: damage numbers, the card behind REPLACES, augment texts
- [ ] An elite with Warded (Pact: Anointed): the numbers after the shield show at most one decimal.
- [ ] A REPLACES card: click the orange band behind it; your boon shows in full; click it (or the band) again to go back. Does it ever pick by accident?
- [ ] Shockwave (and other augments with a size): does "1.8 m" read well, or would you rather have no number (only "around the target")?

### 0.97.54 – melee: lunge to reach, hug-blast bands, Bastion withdrawn (decision 011)
- [ ] Pact 2: only 1 run so far (King 255 damage, riposte 132); more P2 Blade runs when Maciej feels like it.
- [ ] Elite Brute: does the combo still carry you into the slam? (not reported)

### 0.97.53 – Blade · Bastion (decision 010) (withdrawn in 0.97.54; the items below are moot unless it returns)
- [ ] Bastion at Pact 2, 2+ runs: damage taken per room vs the base Blade (target: clearly lower), clear time, deaths. `logsum.py` night line: guard / block / blockShot / parry.
- [ ] In a crowd: does holding the shield toward the pack keep you alive, and does the 25% chip plus no attacking stop it from being a turtle mode?
- [ ] Perfect guard (first 0.2 s after raising): how often does it land, and is it worth lowering and re-raising (0.4 s wait) to fish for it?
- [ ] Readability: the raised shield, the cone on the floor, the glow in the perfect window, the red crossed circle over attacks the shield cannot stop.

### 0.97.51 – night: Codex in English
- [ ] Open `dist/hollowdeep-wiki.html`: anything still Polish, cut off, or a name that should match the game better (Rend, Root reply, Slam march, Bolt ring, Dying exhaust, Furnace breath)?

### 0.97.50 – night: Feats page (decision 009)
- [ ] Pact ≥ 8: beat a boss with little damage (Blade ≤ 45, Bow ≤ 10, Staff ≤ 15 in the fight): does the toast "Feat: clean kill" appear and the cell light on Pact → Goals → Feats?
- [ ] Are the caps fair per weapon? (`logsum.py` shows `featNear` with the damage when you miss by up to 50%.)
- [ ] Does the Feats page give you a reason for another run at Pact 9+? Which feat would you chase first?
- [ ] The mastery line (runs, wins, bosses beaten, best Pact) counts from this build on (older runs are not back-filled).

### 0.97.49 – night: Riposte fix (decision 008)
- [ ] Blade · Riposte, 2 runs: parry success rate (target ≥ 45%; `logsum.py` night line: parry / parryMiss), deaths caused by the miss lock (should be none now that the dash works).
- [ ] Does the burst on a parry (the old spin) and the reflected shot feel like a reward worth the risk? Is 0.30 s fair on the Warden's sweep and the King's combo?
- [ ] The red crossed circle over stomp / leap / slam / exhaust / vent / thorn ring / spin / Brute slam: visible in time, readable, never on an attack that can be parried?
- [ ] Damage taken per room with Riposte vs the base Blade (target: not more).

### 0.97.48 – night: Blade leech, lighter knockback (decision 007)
- [ ] Blade at Pact 2 (≥ 3 runs; Michał ≥ 2): damage taken per room vs your Bow / Staff (target ≤ 2×), clear time (target ≤ the ranged weapons), deaths. `python tools/logsum.py` shows `leech` per room.
- [ ] Do you notice the green "+1" while fighting, and does it make you stay in the fight instead of backing off?
- [ ] Hits 1–2 no longer push foes out of reach: does the combo feel stickier, or do foes now hit back during it?
- [ ] Does the Blade become the safest weapon (net damage per room below the Bow)? Then the cap of 10 is too high.

### 0.97.47 – post-run screen
- [ ] Win on the Pact with a record (and a variant unlock, if it happens): does nothing overlap, are the boss times readable on their own line?
- [ ] Death: does the layout also look good with fewer lines?
- [ ] Copy result on the bottom strip (and the C key): do you need it at all (for the Weekly with friends), or do we drop it?

### 0.97.39 – round 2: Riposte without parrying blasts
- [ ] Riposte: is the rule "you parry weapon blows and projectiles, not blasts around the body or marks on the ground" readable in combat (Warden, Kiln, King)?

### 0.97.38 – round 2: bot in the Forge (tool)
- [ ] Nothing to play: the change only affects the bot in measurements. If your logs show that the Forge or Volley / Glyphs are much stronger or weaker than for the bot, we will compare with the table in the annex of decision 004.

### 0.97.37 – round 2: Forge tip, next goal in the hub
- [ ] First Threshold after the update: "The Forge" panel (once). Does it explain enough?
- [ ] Hub: the "Next goal" line under Descend – does it help or get in the way?

### 0.97.44 – Esc from fullscreen pauses
- [ ] MacBook: in a run, Esc in fullscreen – the game leaves fullscreen and pauses. F in a run leaves without pausing.

### 0.97.43 – fullscreen
- [ ] Safari (if you can): F and the toggle in Settings.

### 0.97.42 – Pact Ember multiplier 0.05
- [ ] Hub and Pact screen: "Embers ×1.4" at Pact 8, "×1.05" at Pact 1. With the lower multiplier, do you still want to raise the Pact (are the record / goals enough of a reason)?

### 0.97.41 – weapon record with a variant
- [ ] Hub (Pact frame) and Pact screen: "Staff best: Pact 8 · 17:38 · Glyphs" when a variant win is higher than a base one. Summary: "New record for the Staff · Glyphs!".

### 0.97.40 – Embers, Horde, Forge fixes, Deadline description
- [ ] Embers: how many you get per run (win / late death) and whether Ember doors (40 + 8 per room, e.g. 120 in room 10) started beating a boon or max HP. How many runs to buy out the hub?
- [ ] Horde: at Horde II–III, are the Embers from rooms roughly the same as without it (and not higher).
- [ ] Forge: the Augment card shows what it does (description + quote), Temper the numbers after and "Now:"; does the "No longer fits" item still appear (it should not).
- [ ] In biome 4 the Shard counter stops (the text in the Forge says so). Is that clear?
- [ ] Deadline: the description on the Pact screen and "3:20 left in biome" on the HUD – is it now clear that it is a limit for the whole biome?

### After Michał's log (0.97.39, 2026-10-15)
- [ ] Michał: why did he abandon the Weekly after 20 s?
- [ ] Michał: Chrome switched to the RTX 3070 (Windows Settings → System → Display → Graphics → Chrome → High performance, full Chrome restart, `chrome://gpu` shows NVIDIA), on mains power. Then Full bench in fullscreen 2560×1440, like the previous one. Optionally on the integrated GPU: bench with Frame cap 72, to see whether frames are more even.
- [ ] Michał (or you): Pact 8 with the Blade or with Deadline 2+, to see where the Pact starts to hurt.
- [ ] You: how many runs to buy out the hub without gates (Michał: 5, 3 of them past the Warden).

### 0.97.36 – round 2: Weekly Descent
- [ ] Hub > Weekly: is the panel readable (weapon, Pact, rules, first / best attempt)? Play 2 attempts: are the first rooms, doors and boon offers the same?
- [ ] A friend on the same build: does he have the same week (code), the same rooms and offers? Compare result cards (Copy result).
- [ ] Is the week's Pact (6–10 pts) a good level for comparisons, or too hard for the friend?

### 0.97.35 – round 2: Lab with variants, Volley bench
- [ ] Lab > Start from stage > Variant: Riposte / Volley / Glyphs without unlocking (quick test of variants on the King and in the court).
- [ ] Lab > Full bench: new scene "Vault, Volley" (6 stuck arrows and recalls in a crowd) – performance on your GPU.
- [ ] Lords III on the King: does the roots echo no longer overlap the guard / riposte; do the columns not hide the lines.

### 0.97.34 – round 2: goal grid
- [ ] Hub > Pact frame > "Goals ›": does the table give you a reason for the next run (e.g. "Bow · Volley at Pact 4")? Do the thresholds 0 / 4 / 8 / … / 30 make sense at your levels?
- [ ] Should "Next goal" also be in the hub (one line in the Pact frame)? The council was split.

### 0.97.33 – round 2: result card
- [ ] After a run "Copy result" (or C) and paste to friends: does the text fit and is anything missing (your boons, augments, damage on bosses)? Does the clipboard work from a file on disk (if not, a field with the selected text appears)?
- [ ] Do friends actually compare cards? That is the condition for building the weekly seed (design in decision 004).

### 0.97.32 – night session: Wrathful Lords III (D.2)
- [ ] Pact: Wrathful Lords III (6 pts). Is the echo readable: a ring in the donor's colour under the boss, the text "Echo of …" under the HP bar, a telegraph like the donor's (+0.15 s)?
- [ ] Does the echo ever overlap the host's telegraph (e.g. King: guard during the roots)? Report every situation with no way out.
- [ ] Is III harder than II, or easier (during an echo the boss only walks = a damage window)? Log: `echo:*`, fight times.
- [ ] King F2: root lines behind the court columns – is the telegraph visible?
- [ ] Lab: bench `lords3w` / `lords3k` before and after (performance, #62).

### 0.97.31 – night session: weapon variants (F)
- [ ] Unlock: win with a weapon at Pact ≥ 2 → the summary says "Riposte unlocked", the weapon card has a Base / variant toggle.
- [ ] Riposte: is the 0.22 s window fair (court, King: combo, Oathknight's riposte; Bonecaller's arrows)? Is it clear what can be parried (blows, projectiles) and what cannot (rings, zones, lines on the ground)? Is the miss penalty (0.4 s) too harsh / too light? Log: `parry` / `parryMiss`.
- [ ] Volley: do stuck arrows stand out from enemy projectiles? Is the recall through a crowd not too strong (12 × 6 arrows)? Does the lack of a charged shot hurt on bosses?
- [ ] Glyphs: do traps change how you play the Staff (placing a field before a wave, on the boss's path)? On the Kiln (it stands still), is it not camping?
- [ ] Special boons: with Riposte they fire on a successful parry and on the counter blow; with Volley on the recall; with Glyphs on placing and on the blast. Is that readable?

### 0.97.30 – night session: Shards and the Forge (E2)
- [ ] The Forge in every Threshold: is it clear without reading that it is a shop (anvil, text, Shard counter in the HUD next to the Embers)? Is opening it by standing on the anvil comfortable rather than accidental?
- [ ] Is any item always the best (e.g. Boon, Mend at low HP)? Then the price or weight needs changing.

### 0.97.29 – night session: run-changing hub (E1), save reset
- [ ] Save reset (version 5): the message on the title is readable, 3 lines fit in the frame; Pact records (frame in the hub) remained.
- [ ] Hub 3 × 4: are the tiles readable (smaller than before), does "Win at Pact N to unlock" clearly say what to do?
- [ ] Exile (after a win at Pact 4): Banish button / B key on the boon pick, click on a new boon's card. Does banishing change your builds (e.g. removing a passive you never take)?
- [ ] Augury: can you feel the more frequent augments (30–35%) in a run?

### 0.97.28 – tint modes (Tint A/B)
- [ ] Lab > **Tint A/B** (about 7 min, Frame cap Off, hands off), then export. Table: Kiln and court in 4 modes; the most important columns are JS95, p99 and FPS.
- [ ] Look: Lab > Boss Kiln (or Start of Court), in the Tint row choose "60 Hz", then "Half res", then "60 Hz + half"; freeze the Kiln with a frost nova (Staff / Glacial Step or any frost). Does any mode look worse than "exact"? 60 Hz: the colour may lag slightly behind movement; half res: a softer edge.
- [ ] Bench at friend 2's, when there is a chance (full and Tint A/B).

### 0.97.26 – Lab (open `hollowdeep.html?lab=1`)
- [ ] Start from stage: boss King with the "Generated" build and with the "From a logged run" build. Does the build look plausible (similar to what you tend to have at that point)? Restart from pause / Enter after death repeats the stage.
- [ ] Isolation: after a few runs in the Lab, the Embers in the hub, stats, Pact records and "Export log" (playtest) unchanged.
- [ ] The LAB pill at the top of the screen and the bench line at the bottom: readable, do not cover anything important?
- [ ] Bench at friend 2's (weaker card, stutters on the King #62): full and Tint A/B, when there is a chance.

### 0.97.24 – swaps with rest, Rare → Epic 15%, frame log, frame cap
- [ ] Swaps: is the swap card there when you need it (a bad boon in the slot), and gone when you are happy with the slot (2 rejections = 4 offers of rest)? Do you still hold off on the first pick for a slot?
- [ ] Epic: the Rare → Epic upgrade appears rarely (15% of offers, when there is no Common → Rare). Does Epic feel good again, and does the run feel like it grows? Simulation: about 3.7 Epic per run (0.97.23: 2.2, 0.97.21: 6.2).
- [ ] King: one fight without a frame cap and a log export; the log will show every frame > 20 ms with the boss attack and the tick share.
- [ ] Frame cap 120 on your 240 Hz: do the drops on the King and Kiln stop being visible? Does an even 120 look worse than 240 with stutters?

### 0.97.23 – the Pact (build D)
- [ ] Pact 0 = 0.97.22: keep playing as before (Pact 0) to measure rarity; in the log `pact` has `lv: 0`. If anything at Pact 0 looks different than in 0.97.22, report it.
- [ ] Hub: Pact frame instead of Runs / Victories / Best (after the first win), Pact screen: a click on a diamond sets the rank, a click on the current one steps back; hover shows all ranks. Is it clear what each rank does?
- [ ] Records: after wins from before 0.97.23, does the hub show Pact 0 records for the weapons (from the run log)? After a win at Pact > 0, a "New record" line in the summary.
- [ ] To start, Pact 3–6, e.g. Relentless I + Horde I + Anointed I + Deadline I. Which modifiers change the game (decisions, movement), and which are just "more numbers"?
- [ ] Anointed: are the affixes readable in a crowd (ring at the feet, icon above the HP bar)? Mortar: is the flash before the shot visible and is the shot fair? Volatile: is the circle after death readable?
- [ ] Deadline: limits from your times in 0.97.20 (I 4:00 touches none of the 12 biomes, II 3:20 one, III 2:45 about half). Is the torch in the corner visible and is the 2 HP/s penalty noticeable but not absurd?
- [ ] Horde: at Horde III the bot takes 2× more damage per room. Is that not too cheap for 1 point (#67)?
- [ ] Wrathful Lords: phase thresholds 75% / 45%, II: bosses recover faster after an attack. The Blade already finishes bosses with a few HP left: is Lords II with the Blade a wall?
- [ ] Ember multiplier: the shrine and the end of the run show the bonus. In D, Embers matter little anyway (the real economy comes in E).
- [ ] After runs, log export (logsum will show the `pact` line).

### 0.97.22 – rarity (option E) and rarer swap cards
- [ ] End of the run: instead of "X: Rare → Epic" more augments (simulation: about 6 per run instead of 3). Are these more interesting decisions, or "take the augment because there is nothing else"?
- [ ] Augments: at about 6 per run, is any combination clearly too strong (#19)? Write down the names.

### 0.97.21 – stutters on the King (#62)
- [ ] Friend 2 (same computer, Chrome): one fight with the King to the end, then a log export. The log will show at which attack and phase the long frames happen and whether on the first use of an attack.
- [ ] You: if you (RTX 4080) also feel something in biome 4, export; for you in 0.97.20 there were practically no stutters.

### 0.97.20 – tip panel after fixes
- [ ] The panel at the first doors: describes only the rewards of those doors, each on its own line; if you finish a room at the top of the arena, it opens at the bottom and is not greyed out right away.
- [ ] Signs closer to the doors: readable, do not blend into the doors? A message (e.g. the name of a taken boon) at the middle door moves below the sign.

### 0.97.19 – tips for new players
- [ ] You (you will see them once): do they not get in the way; the panel above the doors fades when you walk under it. Do the labels under the doors (now always) not clutter the top of the arena, especially with 3 doors.
- [ ] First boon swap: a confirmation panel, readable? Is the "?" on the cards noticeable and is the text clear on hover.
- [ ] Most important, but not by you: a new person on a clean browser (the friend from 0.97.20 does not count: he had played before). After the tips, do they understand the doors, the shrine, the swap and augments.

### 0.97.17 – frame measurement in the log
- [ ] Friend (Radeon R9 200, Firefox, 3440×1440): did he feel stutters at the Kiln and Thornmother (log: 106 frames > 50 ms)? Maciej will ask at the next game.
- [ ] For comparison with the numbers: did you *feel* a stutter anywhere (which room / boss / moment)? Did you play fullscreen or in a window? What monitor do you have (Hz)?

### 0.97.16 – build C: passives, swap with augments, thin pool
- [ ] Is the line "Keeps 2 augments: …" on the swap card readable (in the log 1 swap with an augment).
- [ ] Feel: do passives after the cut still give a sense of building power? (log: 9 of 11 boons at Epic, so numerically they barely weakened)
- [ ] Did you notice that a rejected boon disappears for a few offers, and did you ever miss it at a bad moment.

### 0.97.15 – quality name on the card
- [ ] Quality name under the title (e.g. "Rare · Rime · Passive", colour like the frame): readable? Common hardly differs from the grey caption (same colour as the white frame): does it bother you?

### 0.97.14 – boon descriptions
- [ ] Are the descriptions clear without the word "hit" (e.g. Hoarfrost "Special slows foes by 40% for 4 s", Surge, Thermal Shock, Frozen Heart)? Does any still confuse?
- [ ] Featherlight in seconds (+0.1 s untouchable) instead of percentages: understandable?

### 0.97.13 – cards after the cleanup
- [ ] Quality only on the frame (thick, with glow and shadow): readable at first glance? Icon in the family colour: helps or confuses?
- [ ] Bold numbers and keywords in descriptions: easier to read?
- [ ] At most one REPLACES card per offer: are offers more interesting now.

### 0.97.12 – icons on cards
- [ ] Mouse with a highlighted button (attack / special) and space (dash) in the top-left corner: readable? Double arrow (upgrade) and link (combo pair) on the right: noticeable?
- [ ] New combo icon (chain links) instead of two circles.
- [ ] The HUD box with Bloodrush no longer jumps.

### 0.97.11 – swap card
- [ ] Does the REPLACES card (a stack with the old boon's card behind it) differ right away from an augment and an upgrade; can it still be picked "on autopilot".

### 0.97.08 – boon slots
- [ ] REPLACES card: is it immediately visible what goes out and at what rarity; is the swap a real choice rather than a no-brainer.
- [ ] After 2–3 biomes, do you have a sense of "my build" (3 slots + passives), or rather a handful of random passives.
- [ ] New boons: Hoarfrost (special slows), Updraft (special returns a dash + speed), Reaping (finishing with the special heals), Soul Drain (dash drains). Which is dead, which too strong?
- [ ] Difficulty: the bot plays 25–35% longer; has the game become clearly harder for you (bosses 3–4, King), or still too easy.
- [ ] Fire: still in every run, or do you now have to give up slots for it.

### 0.97.05 – top root moved away
- [ ] Top root in both layouts (top-left, top-right) visible next to the Thornmother's head, regardless of which way she leans.

### 0.97.04 – Thornmother rebuilt
- [ ] Cut root response (a fan of lines to the wall): fair for the Blade and for the Bow/Staff? (in 2 runs of 0.97.04 it did not hit even once)
- [ ] Uprooted (6 s ×2): is that a good window; do you finish F1 in the first window (I expect so), or do you see the second root layout.
- [ ] F2: Pods – is the growth shield readable, is the choice "pods or boss" real, has anyone thought of using her roots to break pods. Lash: is the wedge enough of a warning.
- [ ] F3: are 4 petals in 8 s a good DPS test (the bot usually breaks them); pollen wave: is dashing into the wave readable and fair (window about 0.10–0.15 s), or is a single wave too small a penalty.
- [ ] Side look: walking on roots, the lash (arm up by the head), the toppled Thornmother, the golden heart while charging, the anchor root, the pod, the petals.

### 0.97.03 – Kiln after the playtest
- [ ] Back: is it now visible where to hit (blue sector on the floor, blue hit numbers, PRESSURE bar + VALVES: ITS BACK) and is circling around deliberate.
- [ ] Stokers (fixed): are they visible, are they a priority, is F2 not too long.
- [ ] Lava in F3 proportional to the room.

### 0.97.02 – still open
- [ ] Exhaust (penalty for standing behind its back after 1.4 s): readable? not too frequent? (with the Bow it hit once for 24)
- [ ] Furnace breath: is the wedge with the sweep direction enough.
- [ ] F3: are ranged weapons not punished too hard (after the change in lava proportions).
- [ ] Look: the wheel with a pressure gauge on the shoulder, the Stoker.

### 0.97.01 – still open
- [ ] Readability in F2–F3: is there not too much red at once (no remarks in 0.97.01, to be confirmed in later runs).
- [ ] The King's side look (knight skeleton): no remarks, not rated directly.

### 0.96 – Staff (mage's staff), weapon illustrations in the hub
- [ ] Charge (12 hits to full) and the rune: does the 0.75 s delay let you hit moving targets, or do enemies get out too easily; is a full rune (68, radius 102, interrupts swings) worth waiting for, or is it better to cast right away.
- [ ] Readability: the purple rune is not confused with the enemies' red / orange circles; the rune placement preview at the cursor (dashed circle): helps or gets in the way.
- [ ] Bulwark: the rune passes through the shield from every side, a full one breaks the cover. Too easy?
- [ ] Boons with the Staff: Searing Edge / Static Strike / Frostbite work on every projectile (3 per burst), Cinder Burst / Surge / Overcharge on the rune. Shockwave is not offered (the Staff has no heavy attack).
- [ ] Staff side look (at rest, while shooting, while casting a rune).
- [ ] New Blade / Bow / Staff illustrations on the cards in the hub.

### 0.95 – augments for all families, separate burn ticks
Tested in parallel with the work on the mage's staff (Maciej's decision); conclusions from log exports.
- [ ] Separate burn stack numbers (source colour, spread to the sides): readable in a crowd, or too many digits.
- [ ] Which augments you take, and which never (41; log: `boon/augment:A`). Suspected of being "too strong": Glacier Skin, Chill Aura, Phase Step, Sunder (on the Kiln), Spark Gap + Static Strike.
- [ ] Effects without their own graphics: is it clear when Windrunner (green sparks when ready), Lightfoot, Rhythm, Tailwind, Adrenaline, Mend are active.
- [ ] Is 25% for an augment a good frequency.

### 0.94 – still open
- [ ] Augments: are they a real choice instead of a new boon (tentatively yes, the logs will decide).
- [ ] Which Ember augments you take, and which never (the logs will decide).

### 0.90 – still open
- [ ] New side models (Thrall, Bulwark, Sporecap, Vinelasher): Maciej postponed the assessment (fixes e.g. with biome 4).

### 0.87 – still open
- [ ] 2 profiles or more directions.

### 0.83 – side view (prototype)
- [ ] Readability in combat: can you see which way you aim and when the Husk/Stalker attacks (heads stick out above the hitbox, hitboxes unchanged).
- [ ] Does anything flip strangely (left/right) when aiming straight up/down.

### 0.82 – economy, boon upgrades, enemy variants
- [ ] The save resets (version 3). Purchase pace: upgrades total 3710, boss ×1.35 on carried ones.
- [ ] Boon upgrades (UPGRADE card, 30% per pick): are they an interesting choice, or do they push out new boons.
- [ ] New combo boon tip ("Pairs with your … · … can appear in later offers"): is it clear.
- [ ] Combo boons rarer (25%): do they still appear (goal: about 2–3 per run).
- [ ] Buffed: Searing Edge (9/s), Kindled Spirit (+25%), Last Stand (<35% HP, +40%), Vitality (+40): do you start taking them.
- [ ] Crypt enemy variants in Cinderworks/Rootbound: are the colours and details enough, or are different behaviours needed.

### 0.81 – The Thornmother + fixes
- [ ] Vinelasher after the nerf (range 270, pull about 135 px).
- [ ] Is biome 3 still "everything jumps at once" (lower budget, max 2 Stalkers attack at once, max 2 shooters in rooms 1–2), especially on a slower build.
- [ ] Obstacles in Rootbound: are they well visible now.

### 0.80 – Rootbound Vault (biome 3, no boss)
- [ ] Biome 3 difficulty (HP ×1.6, damage ×1.35) on a build without speed/dash.

### 0.72 – economy
- [ ] Are the shrine in the Threshold and its rules readable without explanation?
- [ ] The save reset message on first launch.

### 0.70–0.71 – combo boons, UI
- [ ] Is any of them too strong (suspects: Funeral Pyre, Thermal Shock with the Bow).
- [ ] Are the "Unlocks combo" tip and the golden ribbon readable.
- [ ] Torches in the alcoves (crypt): do they now look like part of the wall.

### 0.66 – Kiln
- [ ] Is it still hard to beat without taking damage, and what hits you (log).
- [ ] Is the ×0.5 armour (grey numbers) not "spongy", is the core window (3 s, ×2) readable.

### General
- [ ] The opinion "boons too strong in the crypts" (on a fresh save the crypt did not look easy; more logs needed).
- [ ] Warden: the leap (34 damage) is the biggest hit in the crypt; is it fair.

## Checked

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
