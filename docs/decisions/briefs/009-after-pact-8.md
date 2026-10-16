# Brief 009: the loop after Pact 8 (night 2026-10-16, design only)

Context: a Hades-like browser roguelite for Maciej and a few friends, designed as if it could be released later. One HTML file, offline, no server.
Weapons Blade / Bow / Staff, one variant each (unlocked by a win with that weapon at Pact ≥ 2). Decisions 001–008 in `docs/decisions/`.

## What exists today (from code and docs)

- **Hub:** 12 upgrades, ~7 080 Embers in total; Might / Vigor are small flat bonuses (max +15% damage / +30 HP); Augury, Exile, Wider Stock gated
  behind a win at Pact 2 / 4 / 8. A Pact 0 win banks ~1 500–1 750 Embers, the Pact multiplier is ×(1 + 0.05 × level) (Pact 8 = ×1.4).
  Michał bought nearly the whole hub in ~5 runs (TEST_BACKLOG "Checked"). After that, Embers have no sink.
- **The Pact:** 8 modifiers, level = sum of ranks, max 30. Records per weapon and per variant (best level, then time).
  **Above Pact 8 nothing unlocks**: the last gate is Wider Stock at 8. The goal grid (weapon / variant rows × Pact 0 / 4 / 8 / 12 / 16 / 20 / 25 / 30)
  lights a cell per win and shows a "next goal".
- **Weekly Descent:** one shared seeded run per ISO week (no hub, no variants, curated Pact 6–10), first and best attempt recorded.
- **Result card:** text to paste to friends after a run.
- Michał won Pact 8 with Staff · Glyphs on the first try (17:38, 274 damage taken); the Pact 8 gate does not resist (KNOWN_ISSUES #104).
- Decision 008: second weapon variants are postponed until the first ones are fixed; Iga proposed them as the answer to "what is above Pact 8".

## The idea from Maciej's friends

"Levelling" a weapon or variant by playing it: per-weapon perks earned through use, instead of (or on top of) hub upgrades.

## Questions

A. Is per-weapon levelling a good idea for this game? What exactly would a "level" give, and how do you avoid (1) grind (repeat to fill a bar) and
   (2) power inflation that flattens the Pact ladder (if a levelled Blade has +X%, Pact 12 becomes Pact 8)?
B. Alternatives: perks as a choice of behaviour (sidegrades / loadout slots), new rule-changing mutators or Pact modifiers, new goal-grid targets
   (per-boss feats, no-hit, speed), second variants as unlocks, cosmetics, an Ember sink that is not power, anything else.
C. What should unlock between Pact 8 and 30, and how often (pace in runs and hours, marked computed / guessed)?
D. The smallest first build that gives a Pact 9+ player a reason for the next run, and what to log to know it works.
E. Red flags (scope in one HTML file, readability for a new player, the Pact 0 baseline, offline cheating, save resets).

Constraints: no easy modes or hand-holding; side view only; original IP; Pact 0 = the plain game; no server; no new currency unless it clearly
earns its place (decision 001 rejected a third currency).
