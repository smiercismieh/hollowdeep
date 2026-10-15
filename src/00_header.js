/* =====================================================================================
 * HOLLOWDEEP — a top-down action roguelite in one HTML file.
 * Vanilla JS + Canvas 2D. No libraries, no assets, no network.
 *
 * This file is BUILT from src/*.js by tools/build.py — edit the modules, not dist/.
 * Docs: CLAUDE.md (how to work on it), docs/ARCHITECTURE.md (module map, systems, tuning),
 *       docs/STATUS.md (current state + backlog), docs/CHANGELOG.md (history).
 *
 * DEBUG: open with ?debug=1 (optionally &seed=12345). Keys in debug mode:
 *   K kill all · G god mode · H hitboxes · J bank +100 Embers · B open a boon pick
 *   N skip to the end of the biome · U jump to the next biome · ] skip chamber
 *   1 Husk · 2 Bonecaller · 3 Brute · 4 Swarmer pack · 5 Hexer · 6 Elite
 *   7 Cinder Thrall · 8 Flarecaster · 9 Bulwark · O autopilot bot · T slow motion 0.25x
 * TEST HOOKS: window.HD (see 19_main.js) exposes the state, a synchronous step() and bot.
 * ===================================================================================== */
'use strict';
// The wiki build (dist/hollowdeep-wiki.html) sets window.HD_WIKI before this script: no game loop,
// no input handlers, no save or log writes. See src/wiki/.
const WIKI_MODE = typeof window !== 'undefined' && window.HD_WIKI === true;
const VERSION = '0.97.33';   // bump on every delivered build; shown on the title, hub and pause screens. Scheme (0.97): 0.97.x biome 4 + final boss, 0.98.x balance, 0.99.x polish, 1.0 = the final build

