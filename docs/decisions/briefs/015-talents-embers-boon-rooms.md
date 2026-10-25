# Brief 015: talent trees per variant, the Ember sink, two kinds of boon rooms (2026-10-25)

Two topics share one brief and one council run (allowed by the council README): **A** = HD-045 (a talent tree per variant) together with HD-007
(what Embers are for once the hub is bought out); **B** = HD-026 (split boon rooms into "new boon" and "upgrade"). Design only: nothing is built in
this session. Numbers are labelled computed (from code / logs / simulation) or guessed.

## 1. What Maciej asked (2026-10-24 / 2026-10-25)

- Decision 014, point 2: "prepare for a future talent tree per variant (per-variant progress in the data, room on the screen), do not build it".
  Done in 0.97.64: `Save.data.vprog[variant] = { runs, wins }`, a record strip under each variant card in the class panel.
- 2026-10-25: design the tree now (frame + one full example), together with the Ember economy; then the boon room split; feedback after.

## 2. Facts (computed unless marked)

**Embers.** A win banks ~1 450 at Pact 0 and ~1 410 at Pact 2 (22 and 12 logged wins), 1 944 at Pact 8 (one win); a death keeps ~130-210.
Banked Embers are multiplied by `1 + 0.05 × Pact level` (0.97.42; STATUS still says 0.1, a doc slip). Hub upgrades cost 7 080 in total (~5 wins).
Variants since 0.97.64: slot II 600, slot III 1 000 once each; the four new ones cost 3 600 (~2.5 wins). After that Embers have no use again.

**Prior council rules that bind a tree (decision 009, "after Pact 8", unanimous):**
- No weapon levelling by XP or stats (7/7): a bar filled by kills is grind (Horde becomes the farm); +X% flattens the Pact ladder (+10% ≈ 1-2 Pact points, guessed).
- Progress tied to a weapon is earned by **feats**, gives **choices, not numbers**.
- Later sidegrades must be **zero-net-power with a real cost**, "none" = the base weapon, named on records and the result card, off in the Weekly; one picked in
  > 60% of runs is dominant and gets redesigned.
- Open in 009 (HD-006): do Embers pay for sidegrades? 4:3 against (Kuba, Marta, Rafał, Ola: a price on a choice is a grind tax; Embers buy cosmetics / boon bans);
  for: Tomasz, Iga, Agnieszka (feat + ~1 500 Embers).
- Feats exist since 0.97.50 (no power): per weapon, at Pact ≥ 8: a clean kill per boss (Blade 45 / Bow 10 / Staff 15 damage in the fight) and a win under 15:00.

**Players.** Maciej wins at Pact 2 (every weapon); one Pact 8 win exists (Michał, Glyphs). Nobody has played above Pact 8 in normal runs. Nine variants now
(3 classes × base / II / III); four of them are one night old and untested by a human.

**Plain game.** Pact 0 with a variant-free base weapon must stay the plain game to the bit (regression replay). A tree that changes numbers must return early
when nothing is chosen, like the variant hooks.

## 3. Part A: the talent tree, questions

**A1. What is a talent?** Options: (a) a stat (+HP, +damage); (b) a **sidegrade**: a rule change with a cost in the same node (decision 009 style);
(c) a binary choice between two sidegrades per tier (each tier: pick A or B or none, switch freely in the hub); (d) a mix: small stat nodes leading to sidegrades.

**A2. Shape.** A draft to argue with (guessed): **3 tiers per variant, each tier a choice of 2** (A / B / none), switchable in the hub between runs.
9 variants × 3 tiers × 2 = 54 talents to design and test. A smaller start: base variants only (3 × 3 × 2 = 18), the new ones after their playtest.

**A3. How tiers open (no XP).** Candidates: wins with that variant at Pact thresholds (e.g. tier 1: any win, tier 2: Pact 4, tier 3: Pact 8);
feats with that variant (decision 009 suggests feats); boss kills with that variant (3 / 8 / 15, counted in lost runs too). Maciej wins at Pact 2 today:
a tier gated at Pact 8 is far for him (and Pact 9-12 is untested, #104).

**A4. Do Embers pay?** (HD-007 and HD-006 meet here.) Options: (a) no (009 majority); (b) first unlock of each talent costs Embers, switching is free
(computed sink if every talent of 9 variants costs 300 / 600 / 1 000 by tier: 9 × 2 × (300 + 600 + 1 000) = 34 200 Embers ≈ 24 wins at Pact 2, ≈ 17 at Pact 8);
(c) only a respec fee; (d) Embers buy something else (cosmetics, boon bans, Codex pages).

**A5. Where talents apply.** Normal runs only? The Weekly (009: off)? The Lab (always free, to test)? Records and the result card name the talents (009).

**A6. A worked example for the base Blade (Duelist · Blade), to tear apart (all guessed):**
- Tier 1 (opens: any win with the base Blade)
  - A **Long Edge**: combo reach +14 px, combo damage −10%.
  - B **Quick Hands**: combo swings 20% faster, but the swing armour is gone.
- Tier 2 (opens: a win at Pact 4 with the base Blade)
  - A **Rooted Spin**: the Special spins in place (no lunge), radius 90 → 110.
  - B **Piercing Lunge**: the lunge hits everything on its path (20), the spin's radius 90 → 70.
- Tier 3 (opens: a Blade feat, or a win at Pact 8)
  - A **Bulwark Swings**: swing armour ×0.6 → ×0.45, move while attacking ×0.35 → ×0.2.
  - B **Light Feet**: no swing armour, move while attacking ×0.35 → ×0.65.
Questions: zero-net-power? a real choice (no dominant pick)? readable on a card? anything that fights decision 011's melee lessons (hug blasts, King riposte)?

**A7. Screen (prototype later, UI rule).** The class panel's strip under each variant card holds the tree: 3 rows × 2 choices, locked rows show their condition.

## 4. Part B: two kinds of boon rooms (HD-026), simulation

Today a boon door gives an offer of 3 cards: new boons (REPLACES for owned slots), and by chance an upgrade (Common → Rare 30% per offer; Rare → Epic 15% when
the first roll gives nothing) and an augment (25%). Maciej (board): "often 2 of 3 doors are boon doors and the choice between them means nothing".
Proposal: a **new-boon door** (mostly new boons; upgrades / augments rare) and an **upgrade door** (only upgrades of owned boons and augments).

Simulation (`offersim` with the real offer code and the pick model fitted to Maciej's logs; 900 runs per row; one third or half of the offers made upgrade
doors at random, i.e. no model of which door the player picks; no synergy; mass = sum of rarity multipliers, a rough power proxy; computed):

| Variant | new boons | upgrades | augments | end Common / Rare / Epic | mass | passives / combos at end | paired Δ mass vs today |
|---|---|---|---|---|---|---|---|
| today | 10.7 | 4.8 | 5.1 | 0.17 / 6.80 / 3.73 | 19.27 | 7.80 / 2.35 | – |
| 1/3 upgrade doors (to Epic), new doors upgrade 10% / augment 10% | 10.3 | 5.9 | 4.6 | 0.52 / 4.59 / 5.19 | 19.27 | 7.39 / 2.23 | +0.01 ± 0.16 |
| 1/2 upgrade doors (to Epic), same | 9.2 | 6.5 | 5.6 | 0.41 / 2.89 / 5.92 | 18.07 | 6.36 / 1.85 | −1.20 ± 0.18 |
| 1/3 upgrade doors (Common → Rare only) | 10.4 | 3.5 | 6.9 | 0.17 / 7.80 / 2.45 | 18.04 | 7.52 / 2.31 | −1.23 ± 0.15 |
| 1/3 upgrade doors (to Epic), new doors keep today's rates | 9.6 | 6.5 | 5.1 | 0.25 / 3.59 / 5.78 | 18.71 | 6.74 / 1.95 | −0.55 ± 0.18 |

Reading (computed, with the harness's limits): one third upgrade doors that may lift Rare → Epic keeps total mass unchanged while moving ~1.5 boons from Rare to
Epic and costing 0.4 passives and 0.1 combos per run; half upgrade doors cost mass and combos. Restricting upgrade doors to Common → Rare turns them mostly into
augment doors. Note 0.97.22 (Maciej's option E) deliberately made Epic rare ("rarity meant nothing" when 9 of 11 boons ended Epic); an upgrade door to Epic
partly reverses that, but as a **choice** the player makes (the door), not a roll.

**B questions.** B1: split or not? B2: upgrade doors to Epic, or Common → Rare only? B3: share of upgrade doors (a fixed share of boon doors, or "an upgrade
door appears only when the player owns ≥ N boons")? B4: what the door icon must say. B5: interaction with Scarce Gifts II (fewer boon doors) and the Forge's
Temper (also an upgrade).

## 5. What each persona answers

Round 1 (≤ 350 words): A1-A6 and B1-B3, numbers marked computed / guessed, red flags, and one line
`VOTE: talent=<stat|sidegrade|choice-pair|mix> shape=<3x2|other> gates=<wins|feats|bosses|mix> embers=<no|first-unlock|respec|other> scope=<base-first|all-9> example=<ok|change:...> rooms=<split|no> updoor=<epic|rare> share=<1/3|1/2|owned>=N>`
