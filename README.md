# Hollowdeep

A top-down action roguelite for the browser, inspired by the structure of Hades. The whole game is one self-contained HTML file
(vanilla ES2020 and Canvas 2D, no libraries, no network, no asset files), played with keyboard and mouse on a desktop.
Characters and bosses are drawn from the side on a top-down floor. It is a hobby project made for its author and a few friends;
there is no public release.

## The run

A run is four biomes of six rooms each, every biome ending in a boss, with a safe room (The Threshold) between biomes:

| Biome | Rooms | Boss |
|---|---|---|
| Sunken Crypt | 6 | The Hollow Warden (a brawler) |
| Cinderworks | 6 | The Kiln Colossus (positioning around a machine that builds Pressure) |
| Rootbound Vault | 6 | The Thornmother (targets and priorities: roots, pods, petals) |
| The Gloaming Court | 6 (room 3 is a duel with the Sunsworn Champion) | The Eclipsed King (a three-phase duel with a guard) |

- **Rooms and doors.** Clear a room, then pick one of the doors; each shows its reward (a boon, max HP, healing or Embers).
- **Boons.** 24 boons in 5 families with rarities (Common, Rare, Epic), 7 combo boons and augments that change how an owned boon works.
  Attack, Special and Dash are slots that hold one boon each, so a new boon for a taken slot replaces the old one (a REPLACES card);
  passive and combo boons are unlimited.
- **The Threshold.** A fountain, a boon, a shrine that banks carried Embers, and the Forge: an anvil that sells boons, rarity tempers,
  augments, healing, max HP and rerolls for Shards, a currency that exists only within a run.
- **Weapons.** Blade (a 3-hit combo, lunge with a spinning burst), Bow (hold to charge a piercing shot, a fan of 3 arrows) and
  Staff (bolt bursts that build Charge, a delayed rune at the cursor that spends it). Each weapon has one variant that changes its rules,
  unlocked by a win with that weapon at Pact 2 or higher: Blade · Riposte (parry), Bow · Volley (arrows stick and can be recalled),
  Staff · Glyphs (rune traps).

## Between runs

- **The hub.** Embers buy 12 upgrades (more HP and damage in small steps, weapon unlocks, rerolls, a revive, augment chance, boon banishing,
  Forge stock). Some upgrades open only after a win at a given Pact level. Carried Embers are at risk: death or abandoning keeps half.
- **The Pact.** Modular difficulty unlocked by the first win: 8 modifiers with ranks (Hard Hits, Relentless, Horde, Anointed, Drought,
  Scarce Gifts, Deadline, Wrathful Lords; rank 3 of the last one makes each boss borrow an attack from another). The Pact level is the sum of
  ranks (max 30), records are kept per weapon and variant, and a goal grid shows wins per weapon × Pact level. Pact 0 is the plain game.
- **Weekly Descent.** One shared run per ISO week (UTC): weapon and Pact from the week's seed, no hub upgrades or variants, the same rooms and
  offers for everyone on the same build. After a run, "Copy result" puts a short text result card on the clipboard.
- **Run snapshot.** The run is saved when you enter a room; after a closed tab the title screen offers Continue (the room restarts) or Abandon.

## Controls

| Key | Action |
|---|---|
| W A S D | move |
| mouse | aim |
| left mouse button | attack (hold for the weapon's combo, charge or burst) |
| right mouse button | special |
| Space or Shift | dash (invulnerable, passes through foes) |
| 1 2 3, R | pick a boon, reroll |
| Esc | pause / back |
| F | fullscreen |
| M | mute |

## Running it

- **Play:** open `dist/hollowdeep.html` in a browser (tested in Chromium-based browsers). It is always the latest build.
  `?debug=1` enables debug keys.
- **Older builds:** `dist/versions/hollowdeep-v<version>.html`, one archived copy per version, each playable on its own.
- **Codex:** `dist/hollowdeep-wiki.html`, a developer wiki built from the same code: enemies, bosses with their movesets, boons, the player,
  biomes, a live preview with zoom, slow motion and forced boss attacks, and a pose sheet.
- **Lab:** `dist/hollowdeep.html?lab=1` adds a Lab button to the hub: a performance bench (a god-mode bot plays fixed scenes and exports frame
  times) and starting from a given biome or boss with a generated or logged build. Lab runs never touch the save, the records or the run log.
- **Run log:** the hub's `Export log` button downloads the last 60 runs as JSON (damage, healing, boss phases, offers, frame times).

The game keeps its save, Pact records, weekly records, run snapshot and run log in the browser's `localStorage`, so another browser or
cleared site data means a separate save.

## Building and testing

Requirements: Python 3 and Node.js; the regression suite uses Playwright with Chromium.

```
python tools/build.py --check      # concatenate src/ into dist/hollowdeep.html and check the syntax
python tools/build.py --release    # also write dist/versions/hollowdeep-v<VERSION>.html (refuses to overwrite another archive)
npm install                        # Playwright, once
node tests/regression.js           # headless regression suite; must print ALL PASSED
node tests/regression.js --balance # adds a table of bot runs (the bot dodges almost perfectly, so its numbers are optimistic)
python tools/logsum.py <export.json> [--perf]   # summary of an exported run log or Lab export
node tools/offersim.js 900 '[{"name":"now"}]'   # simulation of boon offers with the real offer code
python tools/meleesum.py                        # per-weapon room / boss damage and damage classes from all exports in playtests/
```

The regression suite replays fixed seeds at Pact 0 against an archived build (`PACT0_BASE`), so any unintended change to the plain game fails it.

## Repository

```
src/          game source: one module per area (NN_name.js), concatenated in the order of src/ORDER.txt; src/wiki/ is the Codex
tools/        build.py, logsum.py (log summaries), meleesum.py (melee analysis), offersim.js (offer simulation)
tests/        regression.js
dist/         build output (committed): the latest game, the Codex and archived versions
docs/         STATUS.md (state and backlog), ARCHITECTURE.md (code map), CHANGELOG.md, PLAYTESTS.md, TEST_BACKLOG.md,
              KNOWN_ISSUES.md, LOOP_PLAN.md, decisions/ (design decisions and their briefs), council/ (advisory personas),
              night/ (reports of unattended sessions), RESEARCH.md + research/ (outside research and its verification, Polish)
patchnotes/   one file per version for players (Polish up to v0.97.47, English from v0.97.48), index in README.md
playtests/    raw run-log exports from playtests (private)
aktualizuj.bat  Windows helper: fast-forwards a local copy of main and tags the versions
aktualizuj.command  the same helper for macOS (double-click in Finder)
```

## How it is made

The code, art (all drawn in code) and documents are written in sessions with Claude, an AI model by Anthropic; the author decides the design,
plays every build and sends exported run logs. Balance decisions are made from those logs (`docs/PLAYTESTS.md`) rather than from the bot,
which plays better than a person. Larger design questions go through a written brief and an "advisory council" of fictional personas
(`docs/council/`), and the result is recorded in `docs/decisions/`; the author approves or rejects it. `CLAUDE.md` holds the working rules
for these sessions. Testing is headless (Chromium, no GPU, no audio); performance on real hardware is measured from the author's and
friends' log and Lab exports.
