# Decision 009: the loop after Pact 8 (night 2026-10-16)

Brief: `docs/decisions/briefs/009-after-pact-8.md`. Council: 7 personas, two rounds. The night plan said design only, with a build only if time was
left after A and B and the council agreed; the council was unanimous on the first build, so a small version of it was built in 0.97.50
(no power, behind `CONFIG.feats.on`). Everything after the first build is FOR MACIEJ TO DECIDE.

## The question

Above Pact 8 nothing unlocks; the hub (7 080 Embers) is bought in ~3–5 wins (Michał ~5 runs), after which Embers pile up with no use. Friends suggested
"levelling" a weapon or variant by playing it.

## Unanimous

- **Weapon levelling as XP or stats: no (7 of 7).** A bar filled by kills or runs is grind (and Horde becomes the farm); +X% per weapon flattens the
  Pact ladder (guessed: +10% ≈ 1–2 Pact points, so a levelled Pact 12 plays like Pact 10); Bow players would level faster and widen the Blade gap (Rafał);
  Pact 0 would stop being the plain game (Agnieszka). The kernel worth keeping: progress tied to a weapon, earned by **feats**, giving **choices, not numbers**.
- **First build: feats on the goal grid and a mastery line per weapon, no power (7 of 7 in round 2).** Reason (KNOWN_ISSUES #104): Michał won Pact 8 on the
  first try; the ladder above 8 is untested, so any reward hung on it measures nothing. This build is also the test of whether Pact 9–12 resists.
- **Feats scaled per weapon (Rafał, adopted by all):** the Blade takes 4–5× the Bow's damage, so one no-hit target for every weapon is a Bow feat in disguise.
- **Later sidegrades must be zero-net-power with a real cost**, one slot per weapon, "none" = the base weapon (hooks return early, Pact 0 replay intact),
  named on records and the result card, off in the Weekly; a sidegrade picked in > 60% of runs is dominant and gets redesigned.
- Nothing enters the boon pool; no XP per kill; no new currency; data in the Pact key (survives `saveVersion` resets).

## Conflicts

1. **Do Embers pay for sidegrades?** Yes: Tomasz (Tempers, feat + 1 500 Embers ≈ 0.65 of a Pact 8 win, computed), Iga (Tenets, Pact 12 win + 1 500),
   Agnieszka (~2 000). No: Kuba ("a price on a choice is a grind tax"; Embers buy capped boon bans), Marta (Embers buy cosmetics and Codex timing pages),
   Rafał (cosmetics), Ola (cosmetics). **4 : 3 against.** FOR MACIEJ TO DECIDE; recommendation: feats unlock sidegrades, Embers buy cosmetics / boon bans.
2. **What unlocks a sidegrade:** a Pact 12 win with the weapon (Iga, Tomasz, Marta at 12 / 16 / 20), a weapon feat (Kuba, Rafał, Agnieszka), boss counts 3 / 8
   (Ola). Open.
3. **Names:** Marks (Kuba), techniques (Rafał, Marta), Tempers (Tomasz; clashes with the Forge's Temper), Tenets (Iga). Open; "technique" avoids the clash.
4. **Second variants:** at Pact ≥ 12 with the first variant (Kuba, Iga, Agnieszka) after Riposte is measured (decision 008). Marta: Wrathful Lords IV
   (a desperation attack below 15% boss HP) at Pact 16 as a new pattern instead of bigger numbers.

## Built in 0.97.50 (first step, no power)

- **Feats per weapon** (base and its variant count for the weapon), kept in the Pact key (`feats`):
  - **Clean kill, one cell per boss:** beat the Warden / Kiln / Thornmother / King at **Pact ≥ 8** taking at most **Blade 45 / Bow 10 / Staff 15** damage in
    that fight (`CONFIG.feats.clean`; guessed from the per-room damage ratio, to be tuned against logs; counts in a lost run too).
  - **Swift:** a win at Pact ≥ 8 in **under 15:00** (`CONFIG.feats.swift`, guessed; Maciej's Pact 2 wins 14:43–21:14, Michał's Pact 8 17:38).
  - 5 feats × 3 weapons = 15 cells (computed).
- **Mastery line per weapon:** runs, wins, bosses beaten (counts in lost runs, Ola), best Pact.
- Goals screen: a "Feats" page next to the Pact grid. Log: `ev.feat:<id>` when a feat lights, `ev.featNear:<id>` when a clean kill misses by ≤ 50% of the cap
  (Rafał's near misses). No reward, no change to any number in a run.

## Expected pace (guessed)

Pact 8+ wins take ~15–20 min; a player at the frontier wins maybe 1 in 2. Clean kills on the Warden / Kiln come first; King clean kills with the Blade
(45 damage) will take the longest. Rough guess: 15 cells in 20–40 runs for a player of Maciej's level.

## What the playtest must show

- Does a Pact 9+ player start another run for a feat (log: runs after a Pact 8 win; feats lit per session; near misses)?
- Does Pact 12 resist (#104)? Only then do sidegrades get a price or a gate.
- Are the clean-kill caps fair per weapon (near-miss log)?

## How to undo

`CONFIG.feats.on = false` hides the page and stops recording; the stored `feats` field is ignored. `git revert` the 0.97.50 commit.
