# Night 2026-10-31: working state

- Branch: `night/2026-10-31` from `origin/main` 1fcd6cb (v0.97.74 + docs, decision 018).
- Start: 2026-10-31T22:37Z (23:37 Warsaw). Budget: 8 h wall clock, ends 2026-11-01T06:37Z (07:37 Warsaw). At ~90% (05:50Z) the "Ending" rules apply.
- heartbeat_handled: 0
- Heartbeat ids: (filled after scheduling)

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

## Next

- Step 0 setup (heartbeats, npm install, baseline regression, reading STATUS / decision 018 / council).
- Save + summarise Michał's log.

## Heartbeats

| k | due (Z) | arrived | action |
|---|---------|---------|--------|
