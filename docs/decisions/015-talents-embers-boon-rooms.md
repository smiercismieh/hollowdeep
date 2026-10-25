# Decision 015: talent trees per variant, the Ember sink, two kinds of boon rooms (2026-10-25)

Brief: `docs/decisions/briefs/015-talents-embers-boon-rooms.md`. Council: 7 personas, two rounds (the round-1 summary was given to every persona in round 2).
**Design only, nothing built.** Board: HD-045 (talents), HD-007 (Embers), HD-026 (boon rooms). Every choice below is a proposal; the open ones are in
"FOR MACIEJ TO DECIDE".

## Unanimous (7 of 7)

- **A talent is a sidegrade in a choice pair**: each tier offers A, B or none; switching is free in the hub between runs. **No stat nodes** (decision 009's 7/7 rule:
  +X% flattens the Pact ladder, ~1-2 Pact points per +10%, guessed).
- **Shape 3 tiers × 2, base variants first** (Blade, Bow, Staff: 18 talents). The four new variants get trees only after a human has played them.
- **One axis per tier** (Rafał, adopted by all): tier 1 the attack's shape / tempo, tier 2 the Special, tier 3 armour vs movement. The brief's example touched the
  swing armour on two tiers (pay once, collect twice); that is gone.
- **Where:** normal runs and the Pact; **off in the Weekly; free in the Lab**; records, the result card and the run log name the talents (so the "> 60% of runs =
  dominant" rule of 009 can be checked). "None" chosen = every hook returns early (the Pact 0 replay stays valid).
- **Drop Bulwark Swings** (armour ×0.45: rewards face-tanking and swinging into the King's guard, the opposite of decision 011). **Tier 2 is good as briefed.**
- **Split the boon rooms; upgrade doors may lift to Epic** (Marta moved from Rare-only in round 2); about **1/3 of boon doors**; **as its own build behind a CONFIG
  switch** (it changes the plain game: `PACT0_BASE` and the Weekly ruleset move); **log which door is picked before any tuning** (the simulation assigns doors at
  random; real players pick the better door, so the real effect is probably a small power gain: Tomasz guesses +0.3-0.6 mass at Pact 0).

## Final votes on the open points

| Persona | Embers | Tier 1 gate | Tier 2 gate | Tier 3 gate | Upgrade door | Owned before an upgrade door | Quick Hands fix | Long Edge fix |
|---|---|---|---|---|---|---|---|---|
| Ola (casual) | no | 3 boss kills | any win | feat or Pact 4 | Epic | 3 | damage cost | arc |
| Kuba (roguelite) | no | any win | Pact 4 | feat or Pact 8 | Epic | 3 | damage cost | close range |
| Marta (soulslike) | no | any win | Pact 4 | feat or Pact 8 | Epic | 3 | hit 3 no stagger | arc |
| Tomasz (systems) | per tier | any win | Pact 4 | Pact 6 or feat | Epic | 3 | damage cost | arc |
| Agnieszka (producer) | per tier | any win | Pact 4 | Pact 6 or feat | Epic | 3 | damage cost | drop it |
| Rafał (combat) | per tier | 3 boss kills | Pact 4 | Pact 6 or feat | Epic | 3 | hit 3 no stagger | arc |
| Iga (progression) | per tier | 3 boss kills | Pact 4 | feat or Pact 8 | Epic | 4 | replace | speed |

Tallies: **Embers: one payment per tier opens both choices, switching free (4) vs no Embers (3)**; tier 1 **any win (4)** vs 3 boss kills in lost runs too (3);
tier 2 **Pact 4 (6)**; tier 3 feat or Pact 8 (3) vs **Pact 6 or a feat (3)** vs feat or Pact 4 (1): median **Pact 6 or a feat** (feats need Pact ≥ 8, so for Maciej
"a feat" alone is Pact 8, which nobody can test yet, #104); Quick Hands **pays with damage per hit (4)**; Long Edge **pays with its arc (4)**.

## The proposal (what a build would do)

**Talents (HD-045)**
- Three tiers per variant, base variants first. A tier opens when its gate is met **and** its price is paid once; both choices of the tier open together; switching
  between A, B and none is free.
- Gates (read from the Pact records, which already hold the best win per weapon and per variant, so wins from before 0.97.64 count):
  tier 1 = any win with that variant, tier 2 = a win at Pact 4 with it, tier 3 = a win at Pact 6 with it or any feat of its class.
- Prices (guessed, HD-007): **300 / 600 / 1 000 Embers per tier**: 5 700 for the three base variants, 17 100 for all nine (≈ 4 / 12 wins at Pact 2, computed).
  The gate does the pacing; the price is a sink for future income (Tomasz: Maciej has ~38 000 Embers idle, owner split of the logged wins unverified).
- `?unlock=all` opens every tier for tests, like the variants.
- Every talent: one CONFIG block, a one-line card text (Ola: "Longer reach, narrower swing"), the numbers on hover; zero-net-power checked with paired bot runs
  (boss time-to-kill and damage per room within ±10%, Tomasz) and a human pick rate ≤ 60% over time.

**The base Blade tree (corrected, all numbers guessed)**

| Tier (axis) | A | B |
|---|---|---|
| 1 (attack shape) | **Long Edge**: "Longer reach, narrower swing": combo range 88 → 102, arc 130° → 90° (swept area about the same, computed) | **Quick Hands**: "Faster swings, lighter hits": swings 20% faster, damage per hit −17% (DPS ×1.04, computed; the gain is on-hit procs) |
| 2 (Special) | **Rooted Spin**: "Spin where you stand": no lunge, radius 90 → 110 (+49% area, computed) | **Piercing Lunge**: "The lunge cuts through": the lunge hits everything on its path (20), spin radius 90 → 70 (−40% area) |
| 3 (armour vs feet) | **Light Feet**: "Move while you swing, no armour": move while attacking ×0.35 → ×0.65, swing armour off | **Footwork Guard** (Tomasz): "Armour after a dash, not in a swing": the ×0.6 armour moves from swings to 0.25 s after a dash |

Tier 3 B had no majority. Alternatives from the round: Planted Finisher (armour only on hit 3, ×0.4; Kuba), Recovery Step (a free short step after the finisher,
armour ×0.8; Iga), Short Steps (dash distance −25%, dash recharge −25%; Agnieszka). Two suggestions do not work as written: **Cancel Step / Clean Break** ("a dash
cancels a swing") is already true today (the dash has top priority and cancels anything, `updatePlayer`).

Checks before any Blade talent ships (Rafał, Marta): re-run `meleesum` on the Warden / Kiln bands with Long Edge (reach 102 must not open the 011 bands; the arc pays);
Quick Hands must not raise hits into the King's guard (his riposte was 208 of 423 Blade damage in three fights).

**Boon rooms (HD-026)**
- A boon door is either a **new-boon door** (new boons and REPLACES; upgrade 10% and augment 10% per offer, **no Epic roll** there: Marta's condition) or an
  **upgrade door** (upgrades of owned boons, Common → Rare and Rare → Epic, and augments).
- About **1/3 of boon doors** are upgrade doors, and only once the player owns **≥ 3 upgradeable boons** (Iga: 4). The door icon and its tip say which kind it is.
- Simulated (computed, random door assignment): mass unchanged (+0.01 ± 0.16), ~1.5 boons move from Rare to Epic, −0.4 passives, −0.1 combos per run.
- Its own build behind `CONFIG.boons.doors.on`, moving `PACT0_BASE` and the Weekly ruleset; `RunLog.ev` for the door picked; a door-choice model in `offersim` before tuning.
  Gate (Marta): Pact 0 mass does not rise once real door picks are logged.

## FOR MACIEJ TO DECIDE

1. **Embers for talents:** one payment per tier (4 votes) or none, Embers buying boon bans / cosmetics / Codex pages instead (3 votes, and decision 009's 4:3 against
   paying per talent). This is the HD-007 question.
2. **Gates:** tier 1 any win (4) or 3 boss kills counted in lost runs too (3, "a bad evening still moves something"); tier 3 Pact 6 or a feat, or feat or Pact 8.
3. **The Blade tree:** the table above, and tier 3 B (Footwork Guard or one of the alternatives).
4. **Boon rooms:** split as above (upgrade doors to Epic, 1/3, from 3 owned boons)? This partly reverses 0.97.22's "Epic is rare" by making Epic a door you choose.
5. Order of builds (Agnieszka): the talent screen prototype → the boon room split (own build, moves `PACT0_BASE`) → the talent frame with tier 1 for the base variants →
   tiers 2-3. Never the room split and talents in one build.

## How to undo

Nothing is built. When built: talents behind "none" + a CONFIG list; the room split behind `CONFIG.boons.doors.on`.

## The screen (Maciej, 2026-10-25, prototype approved after 6 rounds)

`prototypes/talents.inject.js` (commit 738954d) is the approved layout; its drawing code moves into `src/` when the talent frame is built.
- One screen per class (no extra panel): the class name centred over the variant column; no Back button (Esc or a click on the backdrop closes it; the backdrop click is new).
- Left: the variants as an accordion; the open one reads like a boon card (decision 013): a headline, then Attack / Special / Defence, then Equip or its unlock condition.
  New keywords armour, vanish, stagger need `CARD_GLOSS` lines; a fit check like the card one (at most 3 sections, 2 lines each).
- Right: the tree as a spine from a big variant medallion, one fork per tier (the fork carries the state: open, price, or condition), A and B cards on either side
  with an icon (obsidian frame, a glyph of the rule, the base shape as a dashed ghost; the ghost may be dropped).
- The price button reads "Unlock" + the ember icon + the price, sized to its text.

## Maciej's answers (2026-10-25 18:48)

1. **Embers:** one payment per tier, 300 / 600 / 1 000; both choices open together, switching free.
2. **Gates:** tier 1 = any win with that variant; tier 2 = a win at **Pact 6**; tier 3 = a win at **Pact 8** (he asked whether 6 and 8 sit too close; open, see below).
3. **Blade tier 3 B:** Footwork Guard stays for now.
4. **Order:** step by step: the boon room split first (its own build), then the talent frame with tier 1, then tiers 2-3.

Open on the gates (session note, not decided): with any win / 6 / 8 the step from tier 1 to tier 2 is +6 Pact levels and from tier 2 to tier 3 only +2, so the
ladder between Pact 1 and 5 gives nothing; any win / 4 / 8 (the council's tier 2) spaces them evenly. Feats need Pact ≥ 8, so "Pact 8 or a feat" would only
add a lost run with a clean boss kill as a way in.

## Maciej, 2026-10-25 18:51

- **Gates final: any win with the variant / a win at Pact 4 / a win at Pact 8** (evenly spaced; replaces Pact 6 / 8 above).
- **No ghost on the talent icons** (the dashed base shape said nothing at icon size): plain glyphs only; removed from the prototype.

## Built: boon rooms in 0.97.72 (HD-026, Maciej 2026-10-25 19:04)

- `CONFIG.boons.doors` = `{ on: true, upShare: 0.33, minOwned: 3, newUpgradeChance: 0.1, newAugChance: 0.1 }`. A boon door becomes an upgrade door with `upShare`
  once the player owns `minOwned` boons that can still rise (not Epic, not combo); no extra `G.rng` draw before that.
- Upgrade door offer (`rollUpgradeOffer`, 09b): up to 3 different owned boons, each one rarity step up (Rare → Epic too) or one of its augments (even pick when both fit).
  No new boons, no REPLACES, no combos (the brief did not give combos to either door; they stay with the new-boon offer).
- Every other offer (new-boon door, the Threshold's boon, the Forge's boon) rolls an upgrade at 10% (Common → Rare only, no Epic roll) and an augment at 10% (+ Augury);
  thin-pool fills unchanged.
- Icon: Maciej chose prototype B (the boon orb in the Epic violet with a double chevron; violet arch, keystone and plate); the new-boon door keeps today's icon.
- Logged: `ev 'door:<taken>|<offered>'` on every door choice with a boon or upgrade door, `door: 'upgrade'` on the upgrade door's pick; `logsum.py` prints both and a total.
- `PACT0_BASE` → 0.97.72, `CONFIG.week.ruleset` 6 → 7; with `doors.on` false the build replays 0.97.63 to the bit (regression check).

`offersim` before the build (computed; the real offer code; Maciej's pick model of 0.97.20; every logged offer counts as a door, so the Threshold / Forge offers are
treated as doors too; no model of which door a player picks, so the rows bracket it; mass = sum of rarity multipliers, which counts a new Common (+1.0) above an
upgrade (+0.6), so it undervalues upgrades):

| Variant (900 runs each, same seeds) | upgrade-door offers / run | upgrades | augments | end Common / Rare / Epic | mass | passives / combos at end | paired Δ mass | paired Δ combos |
|---|---|---|---|---|---|---|---|---|
| 0.97.71 (`doors.on` false) | 0 | 4.77 | 5.10 | 0.17 / 6.80 / 3.73 | 19.27 | 7.80 / 2.35 | – | – |
| split, doors at random (upShare 0.33, the build) | 6.4 of 19.6 eligible | 5.19 | 5.27 | 0.57 / 5.64 / 4.42 | 19.32 | 7.73 / 1.91 | +0.06 ± 0.14 | −0.45 ± 0.10 |
| split, the player never takes an upgrade door | 0 | 3.56 | 5.43 | 0.26 / 8.67 / 2.22 | 19.01 | 8.24 / 2.66 | −0.25 ± 0.12 | +0.31 ± 0.11 |
| split, upgrade door in 66% of eligible offers | 11.4 | 6.13 | 6.65 | 0.57 / 3.13 / 5.57 | 17.84 | 6.42 / 1.11 | −1.43 ± 0.17 | −1.24 ± 0.10 |
| split, upgrade door whenever eligible | 13.1 | 6.69 | 7.22 | 0.33 / 2.15 / 5.95 | 16.87 | 5.63 / 0.93 | −2.40 ± 0.17 | −1.43 ± 0.10 |

Reading: at random door picks the split keeps mass (+0.06 ± 0.14, as the council's run) and moves ~1.2 boons from Rare to Epic, but **combos fall by about a fifth
(2.35 → 1.91 per run)** because an upgrade door never offers one; that was not in the council's numbers (its harness gave −0.1). The more often a player takes the
upgrade door, the fewer passives and combos a run ends with. Marta's gate stands: read the real door picks (`logsum.py`, "BOON DOORS") before any tuning.

