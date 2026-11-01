# Night 2026-10-31: working state

**NIGHT DONE (~04:00Z):** every scope item finished; report `docs/night/2026-10-31.md`; heartbeats 6-9 deleted. Delete this file at the merge.

- Branch: `night/2026-10-31` from `origin/main` 1fcd6cb (v0.97.74 + docs, decision 018).
- Start: 2026-10-31T22:37Z (23:37 Warsaw). Budget: 8 h wall clock, ends 2026-11-01T06:37Z (07:37 Warsaw). At ~90% (05:50Z) the "Ending" rules apply.
- heartbeat_handled: 5
- **Stall:** the session went idle from ~23:12Z to 03:37Z (cause unknown: no tool error; the work was waiting on the Maul what-if batch, which had finished). Heartbeats 1-5 were all delivered together at 03:37Z.
- Heartbeat ids (send_later, k = 1..9, due 23:37Z ... 07:37Z): trig_01AMRfjn7mZyPS2uZ3w59urd, trig_01Jx5h4fJf6NwjBaA8gytrqG, trig_017kuLcUaxUWNPYMWLZaULYX,
  trig_01MFtE8wCYNxnR9eZ5FT9vni, trig_0111CHYJ8GSiuzrq8tShVceL, trig_01R1KcbbH9EULTaD9Rr7MxUz, trig_01VgRsntFXgwbRzQ7saYv6Gd, trig_01D13kaCBEtA1Zr7uhu6H3W2, trig_01H4ZawPHCxd26szdb9CZHvF

## Plan (Maciej's prompt, 2026-10-31, in his order)

0. Save Michał's export (attachment) as `playtests/2026-10-31-michal.json`, add it to `docs/PLAYTESTS.md`.
   Maciej's reading of Michał's 6 runs on 0.97.74 (one run per variant, other player, different Pact ranks: signals, not verdicts):
   Shade (Pact 2) died on the King, slower rooms and ~1.5x the biome-3 damage of Blade at Pact 4, special = 5% of damage;
   Binder (Pact 2) safest run in the log (0-6 damage / room), but the demon did only 9% of damage;
   Maul (Pact 4) died in biome 3, 1.7-1.9x the damage / room of Blade at the same Pact.
1. Shade (HD-020): rework (reach, special as a crit window instead of one blow, two weapons to judge; ideas from decision 018).
   Council for contested numbers, build, regression.
2. Binder (HD-022): the demon must matter (Special boons act on the demon, foes target it) at similar total power:
   move strength from the staff to the demon, do not add. Bot before and after.
3. Maul: bot diagnostics only (Maul vs Blade, same Pact), no game change.
4. Prototypes for the morning, no build: new demon art (HD-058) and Maul Quake readability (HD-057), 2-3 versions each, per `prototypes/README.md`.
5. If time is left: HD-053 (circles instead of ellipses for Maul and Downpour).

Do not touch: the look of the classes (decision 019, separate build after the night), branch `proto/visual-2026-10-31`, HD-008.
Decisions "for Maciej": describe and leave, do not guess. Report: `docs/night/2026-10-31.md`.

## Done

- Setup: branch, heartbeats, baseline regression ALL PASSED (22:44Z), npm install.
- Michał's log saved + PLAYTESTS rows and findings (commit 'docs: Michał's export...'). Maciej's three readings hold (computed).
- tools/botbatch.js: full runs take weapon:variant (blade:rogue ...).
- Brief 020 (Shade + Binder, one brief) drafted: docs/decisions/briefs/020-shade-and-binder.md.

- 0.97.75 HD-053 circles built, ALL PASSED, pushed (31c791e).
- Council 020 done (2 rounds, 7 personas); decision docs/decisions/020-shade-and-binder.md.
- 0.97.76 Shade: code + test in the working tree; first suite: one old test fixed (crit window leaked into the backstab check); second suite: resume seed 32 flake under CPU load (bot batch in parallel); third suite running alone.
- Bot after (Shade, 40 runs): expert 8-9/10 wins (before 2-3), dmg/room 6.7 / 4.6 (Blade 10.1 / 6.4): possible overshoot, note for Maciej.
- Prototypes written: prototypes/demon.inject.js (A imp, B hound, C familiar + today), prototypes/quake.inject.js (A stones, B fault line, C lane + today); screenshots checked.

- 0.97.77 Binder: code, tests (Binder checks pass alone), docs in the working tree; Maul what-if batch done (scratchpad maul-whatif.json).

## Next

- NOW (03:38Z): full regression 0.97.77 alone -> release -> commit; Binder bot after; Maul diagnostics write-up; prototypes committed + sent; board; report. ~3 h left.

- (done) Bot 'before' batch (scratchpad before.json / before.txt; 2 personas x blade, rogue, maul, staff, summoner x P2 horde2 / P4 hh1+horde3 x seeds 201-210). Append its table to brief 020.
- Council round 1 (7 agents) -> summary -> round 2 -> decision 020.
- Build 0.97.75 Shade; 0.97.76 Binder; HD-053 circles (Maul slam mark + Downpour rain mark are 0.42 ellipses while the hit test is a circle: a real mismatch) in a build.
- Maul diagnostics from the same batch (+ biome replay of Michał's Maul run).
- Prototypes HD-058 demon, HD-057 Quake (prototypes/game-proto.py inject).

## Heartbeats

| k | due (Z) | arrived | action |
|---|---------|---------|--------|
| 1 | 23:37Z | 03:37Z (batch of 5) | continued (resume after the stall) |
| 2 | 00:37Z | 03:37Z | ignored (same batch) |
| 3 | 01:37Z | 03:37Z | ignored (same batch) |
| 4 | 02:37Z | 03:37Z | ignored (same batch) |
| 5 | 03:37Z | 03:37Z | ignored (same batch) |
