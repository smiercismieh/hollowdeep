# P2 panel brief: threat fairness (audit HD-088, topic 5)

Panel: `combat` and `soulslike` personas (plan: P2 council = combat, soulslike). Round 1 only, then a challenge by the moderator (docs/council/README.md).
Read-only. Tag every number: code / computed / log (n) / bot / guessed.

## Data (read these files; do not recompute unless you doubt a number)

- `docs/audit/data/p2-attacks.md` (computed by `tools/audit/p2_attacks.py` from `src/01_config.js`): 59 attacks with tell (first cue to damage),
  phase-3 tell (`bossT`, src/11b_boss_warden.js:14 divides wind-ups by `phase3Speed`), the window after an aim locks, area, the avoid, and the human hit share.
- `docs/audit/data/p2-tells-human.md` (computed from the calibration log, 19 human runs: Maciej 13 on 0.97.57-0.97.73, Michał 6 on 0.97.74; Pact 0-4):
  telegraphs in range / dodged / hit per attack, damage by source, a tell-to-hit histogram. Caveat: walking out of reach counts as a dodge.
- Per boss fight in those runs (computed): damage per fight Maciej / Michał: Warden 25 / 46, Kiln 13 / 77, Thornmother 28 / 34, King 52 / 231
  (n = 5-8 fights each). King combo + riposte per fight: Maciej 15, Michał 205 (Michał at Pact 2-4 with variants; one player, five fights).
- Reaction-time references (research, cited in the P2 report): simple visual RT to an expected stimulus 213-238 ms mean, SD about 27 ms
  (Woods et al. 2015, Frontiers in Human Neuroscience, n = 1469 and 189, mouse button); a web-based game study (Claypool et al., WPI, n about 150): simple
  RT ~325-350 ms in a browser, a second choice adds about 50%, three choices about double; self-rated gaming skill had a small, mostly non-significant
  effect. Input + display latency of a browser game: not measured here (guessed 30-80 ms).
- Player (code, CONFIG): speed 260 px/s, hurt radius 12, dash 160 px in 0.14 s with 0.18 s i-frames, 2 charges, 1.2 s recharge, 0.12 s input buffer;
  0.6 s i-frames after a hit.
- Concurrency limits (code): court melee attackers (knights, lancers, Champion) 2 at once (`courtTurnFree`); swarmers 2 pouncing; stalkers 2 revealing;
  ranged foes per room 2-3 by biome (`rangedCap`); husks, thralls, brutes, sporecaps: no attack cap. Wrathful Lords III: an echo of another boss's attack every
  14 s, cue ring 0.7 s, +0.15 s on the donor's tell; KNOWN_ISSUES #93 (numbers guessed), #94 (the King's root echo can continue while he guards / ripostes).
  #37: F2-F3 often show many telegraphs at once; never checked by a human.

## Bar used in the table (an assumption to challenge)

Cue-to-damage R < 0.35 s (needs anticipation), A 0.35-0.5 s, G >= 0.5 s. T = the window after an aim locks is under 0.35 s (the answer must be timed
to the visible wind-up). Five attacks are R: Oathknight riposte 0.34, Champion riposte 0.30, King riposte 0.30 (0.25 ph3), King combo cuts 2-5 0.28
(0.23 ph3), King lunge spin 0.30 (0.25 ph3). All five are follow-ups or punishes: the riposte answers the player's blow on a raised guard (guard visible
1.0-1.4 s), the chained cuts follow a visible opener, the spin follows the lunge.

## Questions (each answer <= 350 words)

1. Is the bar right for this game (a top-down action roguelite for an experienced player, mouse + keyboard, side-view drawing)? What should replace it,
   if anything, and why?
2. Which attacks in the table are below a fair bar once you account for what the player knows in advance (a follow-up after a visible opener, a punish
   for hitting a guard)? Name them with numbers.
3. Which combinations of individually fair threats become unfair together (use the concurrency limits and #37, #93, #94)? Name the case and the numbers.
4. What should be measured, and how (a Lab scene, a log field, frames), to settle questions 2-3? The bot's survival is not evidence of fairness.
5. What observation would prove you wrong?

Constraints (README): no easy modes or hand-holding; ranged threats fair and readable; side view only; original IP; Pact 0 = plain game. Decisions are Maciej's.
