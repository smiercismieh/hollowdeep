# Brief 007: weapon balance, risk / reward (night 2026-10-16)

Game context: a Hades-like top-down action roguelite in one HTML file, side-view art. A run = 4 biomes × 6 rooms + a boss each, Threshold
(shrine, Forge) between biomes. Boons in slots (Attack / Special / Dash, one each; passives and combos unlimited) apply to every weapon.
Hub: 12 upgrades (Might / Vigor are small flat bonuses: max +15% damage / +30 HP). The Pact: 8 modifiers, level = sum of ranks (max 30),
Pact 0 = the plain game. Players: Maciej (experienced; owner), Michał (friend, mid), friend 2 (first roguelike).

## The weapons today (CONFIG, computed)

| | Blade (starting weapon) | Bow (Arsenal) | Staff (Sorcery) |
|---|---|---|---|
| Attack | 3-hit combo 20 / 20 / 32, arc 100–110°, range 70–78 px, ~0.98 s per combo → **~73 DPS single target, cleaves**; move ×0.35 while attacking; hit 3 knocks back / interrupts | tap 18 every 0.4 s = **45 DPS**, range ~710 px; hold 0.8 s = 36 piercing (45 DPS); move ×0.55 charging | 3 bolts × 7 every 0.5 s = **42 DPS**, range ~450 px; each hit = +1 Charge (max 12); move ×0.7 firing |
| Special (RMB) | lunge 110 px + spin 35 dmg r 90, cd 5 s | fan 3 × 22, cd 4 s | rune at cursor (≤ 320 px), 0.75 s delay, 26 + 3.5/Charge, r 78 + 2/Charge, cd 4.5 s |
| Variant | Riposte (parry, brief 008) | Volley (no charge, arrows stick, RMB recalls) | Glyphs (up to 3 rune traps) |

Player: 100 HP, 0.6 s i-frames after a hit, dash 160 px with 0.18 s i-frames, 2 charges, 1.2 s recharge. Crit 5% ×2.

## What the logs say (all exports with log 2 from 0.97.20 on; computed)

Per combat room (Maciej unless noted):

| Player / weapon | runs (result) | rooms | clear s / room | damage taken / room | rooms with a hit |
|---|---|---|---|---|---|
| Maciej Blade | 9 (4 win, 2 death, 3 quit/abandon) | 128 | 26.2 | **11.8** | 50% |
| Maciej Bow | 3 (3 win) | 72 | 23.1 | 2.5 | 17% |
| Maciej Bow · Volley | 1 win | 24 | 20.4 | 1.5 | 12% |
| Maciej Staff | 3 (2 win) | 49 | 22.2 | 4.2 | 29% |
| Michał Blade | 3 (3 death) | 36 | 38.7 | 14.8 | 67% |
| Michał Staff (+ Glyphs) | 3 (3 win, one at Pact 8) | 72 | 30.4 | 3.3 | 16% |
| friend 2 Blade | 4 (2 win) | 66 | 30.6 | 17.9 | 68% |
| friend 2 Staff | 1 win | 24 | 20.6 | 4.4 | 25% |

- Blade takes **3–7× the damage per room** of the ranged weapons and still clears rooms 10–25% **slower**, despite ~1.6× the paper DPS.
- Bosses (mean s, Maciej): King Blade 154 / Bow 101 / Staff 122; Kiln 83 / 54 / 62. Blade dashes ~2× as often in boss fights (King 75 vs 41).
- 2026-10-15, Pact 2, no hub power: Blade 1 win in 4 attempts (567 damage taken, 21:14), Bow 2 / 2 (141 and 123, 15–16 min).
- Michał: Blade died 5× at the Warden and once at the King; Staff won Pact 8 on the first try with 274 damage taken.
- Blade survives through healing: the Blade win healed 685, the Bow wins 237 and 143.

## Naive replay (computed, pessimistic: the same hits and heals, no adaptation; 24 logged runs ≥ 0.97.20 that reached ≥ 6 rooms)

The model replays every room's HP dip (entry HP − lowest HP) scaled by the lever. At "today" it reproduces 9 Blade deaths vs 8 real (one revive).
For runs that really died, "survives" only means the death room is survived (the log ends there).

| Lever | Blade (14 runs): replays that die | Bow (4) / Staff (6): die, lowest HP fraction of the run |
|---|---|---|
| today | 9 | 0 / 0, 0.29–0.67 |
| Blade +25 base HP | 1 | – |
| Blade +50 base HP | 0 | – |
| Blade takes ×0.85 damage (any source) | 0 | – |
| Blade heals 1% of attack damage dealt (cap 15 per room) | 0 (margins 0.04–0.27) | – |
| +25 HP and the 1% heal | 0 (margins 0.13–0.59) | – |
| everyone takes ×1.15 (stand-in for "ranged clears 15% slower") | 13 | 0 / 0, 0.10–0.60 |
| everyone takes ×1.3 | 13 | 0 / 1 |
| Pact Hard Hits I (×1.1) | 12 | 0 / 0 |

Reading: small Blade-only levers flip most Blade deaths; any global or ranged-side difficulty change barely touches Bow / Staff and kills the Blade.
The replay cannot model slower clears, positioning or the bot. Bot table: appended below by the session when it finishes.

## Levers on the table (Maciej asked to look beyond HP)

1. Base HP per weapon (Blade 125–150, or Bow / Staff 75–90).
2. Damage reduction or brief armour while swinging (e.g. −30% during the combo's active frames) or i-frames on hit 3.
3. Healing from melee hits (lifesteal per hit, per kill, capped per room).
4. Blade damage / range / arc (more reward for being close: e.g. range 70 → 85, combo damage +15%).
5. Ranged weapons pay for safety: damage falloff with distance, commitment while shooting (move ×0.55 → lower), cooldowns, ammo.
6. Encounter-side: more gap-closers / projectiles that pressure ranged play (biome design, not weapon numbers).

## Constraints

No easy modes or hand-holding; attacks readable and fair; side view only; original IP; one HTML file. Pact 0 must stay a known baseline:
a change that alters the plain game moves `PACT0_BASE` to the new archive on purpose (described in the decision) and bumps `CONFIG.week.ruleset`.
Blade is the starting weapon for new players. Decisions are Maciej's: the council recommends; the session builds only what has a majority
and is easy to undo (one CONFIG number or a flag).

## Questions

A. Which levers (1–6, or your own), with numbers, so that Blade becomes high risk **and** high reward, at Pact 0 and higher?
B. Should Bow / Staff lose anything now, or only after the Blade fix is measured?
C. What does each option do to the feel of the weapon (not only to survival)?
D. What must the next playtest show to keep or revert it?
E. Red flags.

## Appendix: bot table on 0.97.47 (computed; `node tests/regression.js --balance`, Pact 0, no hub power, seeds 201–203)

| Weapon | bot that dodges (0.25 s reaction) | bot that never dodges: where it dies |
|---|---|---|
| Blade | 3/3 wins (934–1056 s) | biome 1 room 3–4 or the Warden, **54–130 s** |
| Bow | 1/3 wins (2 deaths on the Thornmother) | the Warden, 189–208 s |
| Staff | 3/3 wins (842–1028 s) | the Warden or the Thornmother, 147–647 s |

The dodging bot is the opposite of the humans (Blade is its best weapon) because it dodges almost perfectly, which removes exactly the Blade's risk.
The no-dodge bot is a crude measure of exposure: with no dodging the Blade dies 2–3× sooner than the ranged weapons.
