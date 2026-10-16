# Decision 007: weapon balance, risk / reward (night 2026-10-16)

Brief: `docs/decisions/briefs/007-weapon-balance.md`. Council: 7 personas, two rounds (round 2 for three personas ran on 2026-10-16 08:20 after
the session stalled overnight). Built in 0.97.48 on the branch `night/2026-10-16`; Maciej decides whether it stays.

## The problem (computed from the logs, brief 007)

Blade takes 3–7× the damage per room of the ranged weapons (Maciej 11.8 vs Bow 2.5 / Staff 4.2; Michał 14.8 vs 3.3; friend 2 17.9 vs 4.4)
and still clears rooms 10–25% slower, despite ~1.6× the paper DPS. High risk, negative reward. Any global difficulty lever kills the Blade and
leaves Bow / Staff almost untouched (naive replay: Hard Hits I takes Blade deaths 9 → 12 of 14, Bow / Staff 0 → 0).

## What the council said

| Persona | Round 1 | Round 2 (final) |
|---|---|---|
| Ola (casual) | +25 base HP; honest card line | leech 1% of Blade attack damage, cap 10 / room, Drought-scaled, visible "+1"; +25 HP as fallback |
| Kuba (roguelite) | leech 1%, cap 15; untouchable on hit 3 | leech 1% cap 10 + move while attacking ×0.5 + knockback of hits 1–2 260 → 120; +25 HP fallback |
| Marta (soulslike) | Reprisal (grey segment won back by hitting); dash refund; range +10 | Reprisal cap 10 + knockback 260 → 120 + hit-3 range 78 → 88; **no +HP** |
| Tomasz (systems) | leech 1% cap 15 + move ×0.5 | leech 1% cap 10 (logged, visible) + move ×0.5; +25 HP fallback |
| Agnieszka (producer) | +25 base HP (cost S) | leech 1% cap 10, own log source; **one lever per build**; +25 HP fallback |
| Rafał (combat) | armour −30% while swinging + knockback 260 → 120 | knockback 260 → 120 + move ×0.5 + hit 3 heals 1 HP per foe (max 3, cap 10); **no +HP, no armour** |
| Iga (progression) | leech 1% cap 10, Drought-scaled | leech 1% cap 10 + knockback 260 → 120; +HP is vertical power |

All 7: no Bow / Staff nerf before the Blade fix is measured; the fix lives in the base weapon, never in a hub upgrade.

## Conflicts

1. **Heal by hitting vs flat HP.** Round 1: 2 for +25 HP (Ola, Agnieszka), 4 for some heal-on-hit, 1 armour. Round 2: all 7 back a heal that comes from
   hitting, capped at 10 per room (Iga: a cap of 15 > Maciej's 11.8 damage per room would make the Blade the safest weapon). Mechanism: 1% of attack
   damage (5: Ola, Kuba, Tomasz, Agnieszka, Iga) vs hit-3 heal per foe (Rafał) vs Reprisal (Marta). → **1% leech, cap 10, visible, Drought-scaled.**
   +25 HP stays the fallback (5) if the gate fails; Marta and Rafał object to +HP in any form.
2. **Knockback of hits 1–2 260 → 120:** 4 for (Kuba, Marta, Rafał, Iga), Agnieszka against shipping two levers at once. → **In**, because it is a
   majority and shows up in a different log field (clear time) from the leech (heal by source). Dissent: Agnieszka (one lever per build).
3. **Move while attacking ×0.35 → ×0.5:** 3 (Kuba, Tomasz, Rafał). No majority. → **Not built**; FOR MACIEJ TO DECIDE.
4. Reprisal (Marta), hit-3 range +10 (Marta, Agnieszka later), armour (dropped by Rafał): not built.

## Decision (0.97.48)

- **Blade leech:** each Blade attack swing (not the Special, not burn or boon damage, not boss parts) heals 1% of the damage it dealt; the fraction is
  accumulated and paid in whole HP, at most **10 HP per room** (boss room included). Goes through `healPlayer`, so Drought scales it. A small green "+1"
  pops for each point. Logged as `ev.leech`. Numbers in `CONFIG.blade.leech` (`frac` 0.01 guessed, `capRoom` 10 computed from 11.8 dmg / room).
- **Knockback** of combo hits 1–2: 260 → 120 (guessed). Hit 3 stays 520 (the launcher).
- Pact 0 changes on purpose: `PACT0_BASE` moves to 0.97.48; `CONFIG.week.ruleset` bumped.

Expected (computed from the logs, naive): at 73 DPS and ~26 s per room, 1% hits the cap of 10 in most rooms, so Maciej's net Blade damage per room goes from
11.8 to ~2–4, near the Bow (2.5). Replay with leech 1% cap 15: 0 of 14 Blade replays die; cap 10 not replayed separately (guessed: 1–2 die).

## What the playtest must show (gate, Agnieszka / Tomasz)

- ≥ 3 Blade runs from Maciej and ≥ 2 from Michał at Pact 2: Blade damage per room ≤ 2× the ranged weapons, clear time ≤ 1.0× theirs;
  Michał gets past the Warden. `logsum.py` shows `leech` per room.
- Revert / adjust if the Blade becomes the safest weapon (net damage per room below the Bow's) or deaths do not move. Fallback: +25 base HP.

## How to undo

`CONFIG.blade.leech.frac = 0` and knockback back to 260 (two numbers), or `git revert` the 0.97.48 commit (the replay base then has to move back to 0.97.24).
