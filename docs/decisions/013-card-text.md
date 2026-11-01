# 013: Boon card text (HD-024)

Date: 2026-10-24. Decided by Maciej in chat, after the card-text prototype (`prototypes/archive/cards-text.inject.js`, built with `prototypes/archive/cards-text.py`).

## Problem

A friend watching a stream said, unprompted, that the boon cards are hard to read: a lot of text running together that has to be read closely.
That is one viewer on a compressed stream who could not hover and does not know the game's words, so it is a signal, not proof.
The cards show the same problems without a stream:

- centred prose of 3–4 lines (ragged on both sides, the hardest layout to scan);
- 5–6 bold words per card, so bold no longer marks anything;
- rules in brackets ("stacks with other Burns", "jumps to 2 nearby foes, 50% damage") competing with what the boon does;
- repeated metadata: REPLACES in the banner and again at the bottom; two lines on an augment card; an upgrade repeats the whole sentence under "Now:";
- fractions from the rarity multipliers (12.8 damage, 14.4 Burn per second).

## Decisions

1. **Format: variant 3 of the prototype.** A one-line headline that says what the boon does, then 1–3 value rows (label left, value right).
   An upgrade shows its changed value as `old → new` with the new value in the rarity colour. Keywords take their status colour
   (Burn orange, slow / frost blue, chain lightning yellow, heal green, untouchable cyan, crit gold) everywhere they appear.
2. **Flavour lines go** from the cards (boons and augments, e.g. Blazing Wake's "Every step a smouldering grave."); the Codex keeps them as lore.
3. **Rules move to keyword tooltips.** A keyword on a card has a dotted underline in its colour to show it can be hovered; hovering it shows the rule
   (Burn stacking, crit damage, chain lightning, slow cap, untouchable ...). The Codex lists the same glossary.
4. **Round values per rarity.** Each boon gets a small table of values per rarity (for example 9 / 14 / 20) instead of a multiplier, so no card shows
   a fraction. This changes balance by a few percent per boon: the table is proposed to Maciej before the build, and the build moves `PACT0_BASE`.
5. **One format everywhere:** pick cards, the Codex, HUD and pause tooltips, the summary.
6. **Icon:** the obsidian icon with a ring in the family colour (variant B of `prototypes/archive/cards-icons.inject.js`; a combo's ring is half and half).

7. **Wording and layout (Maciej's review of the sheet, 2026-10-24):** row labels "Duration" (not "Lasts"), "Radius" (a distance gets its own row,
   "Damage 14 / Radius 2 m" instead of "14 within 2 m"), "Damage bonus" for a % bonus ("Damage" for a flat number); 0.5 instead of ½;
   Thermal Shock says "Burning and slowed". Layout: bigger name, a smaller and darker rarity line, equal gaps card edge → icon → name,
   bigger headline and rows; the fullest card (2-line headline, 3 rows) leaves the side padding (28) below its last row.
8. **Crit augments show the real multiplier (Maciej):** High Voltage "Crit damage ×2 → ×2.5"; Fracture "Crit vs slowed ×2 → ×2.6", or ×2.5 → ×3.1
   when High Voltage is owned. Display only: the card reads the owned bonuses (the same before → after as an upgrade); the values do not change.
9. **Renderer rules (sheet v3):** text widths are measured in the weight they are drawn in (a narrower measure ate the spaces, e.g. "Frostbite’s slow");
   a keyword of several words ("chain lightning") has one unbroken underline and never wraps across lines.

## How bonuses combine today (Maciej asked)

- **Crit damage adds up.** A crit deals `critMult` (×2) + every crit bonus: High Voltage (Live Wire) +0.5, Fracture (Brittle, slowed foes only) +0.6.
  With both, a crit on a slowed foe deals ×3.1. The old texts said "×2.5 instead of ×2" and "×2.6 instead of ×2", which read as "only the higher one counts";
  since 0.97.63 the cards show the real multiplier from what is owned (decision 8).
- **Conditional damage bonuses multiply each other** (`damageMult`, 09_combat): attack / special damage × (1 + vs Burning) × (1 + vs slowed) × (1 + Last Stand)
  × special-only bonuses × Hollow Mark × hub Might. Kindled Spirit +19% and Brittle +15% on a Burning, slowed foe give ×1.19 × 1.15 = ×1.37, not +34%.
  The glossary should say so in one line.

## Cost

31 boons, 7 combos and 49 augments get a headline, rows and per-rarity values; the card face, tooltips, Codex and the "card texts" regression check change.
About 2–3 sessions (board HD-024, L).

## Value table (approved by Maciej 2026-10-24: "no noticeable difference in practice"; in the game since 0.97.63)

Only boons whose values were fractions, or whose card rounds a value the game uses exactly, change. Everything else keeps its numbers.
Values per rarity Common / Rare / Epic; "today" is the game's real value.

| Boon | Value | Today | Proposed | Largest change |
|---|---|---|---|---|
| Searing Edge | Burn per second | 9 / 14.4 / 19.8 | 9 / 14 / 20 | Rare −2.8% |
| Blazing Wake | trail Burn per second | 6 / 9.6 / 13.2 | 6 / 10 / 13 | Rare +4.2% |
| Soul Drain | drain damage | 8 / 12.8 / 17.6 | 8 / 13 / 18 | Epic +2.3% |
| Glacial Step | slow lasts | 2 / 3.2 / 4.4 s | 2 / 3 / 4.5 s | Rare −6% |
| Featherlight | extra untouchable | 0.06 / 0.096 / 0.132 s | 0.06 / 0.1 / 0.13 s | Rare +4% |
| Kindled Spirit | damage vs Burning | 19 / 30.4 / 41.8% | 19 / 30 / 42% | Rare −1.3% |
| Ice Ward | damage taken | −7.5 / −12 / −16.5% | −8 / −12 / −17% | Common +0.5 pp |
| Live Wire | crit chance | +7.5 / +12 / +16.5% | +8 / +12 / +17% | Common +0.5 pp |
| Fleet Foot | move speed | +9 / +14.4 / +19.8% | +9 / +14 / +20% | Rare −0.4 pp |
| Second Wind | dash recharge (Rare and Epic only) | − / −7.5 / −15% | − / −8 / −15% | Rare +0.5 pp |

Ice Ward and Live Wire change at Common, so the plain game changes and the build moves `PACT0_BASE` to its own version.
Augments and combos have no rarity scaling; their values stay (distances like 2.3 m come from pixel radii and are exact).

Built in 0.97.63 on the branch `cards-0.97.63` (it moves `PACT0_BASE`); Maciej had it merged into `main` on 2026-10-25.
