# 013: Boon card text (HD-024)

Date: 2026-10-24. Decided by Maciej in chat, after the card-text prototype (`prototypes/cards-text.inject.js`, built with `prototypes/cards-text.py`).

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
2. **Flavour lines go** from the cards (boons and augments, e.g. Blazing Wake's "Every step a smouldering grave."). Whether the Codex keeps them is still open.
3. **Rules move to keyword tooltips.** A keyword on a card is underlined to show it can be hovered; hovering it shows the rule
   (Burn stacking, crit damage, chain lightning, slow cap, untouchable ...). The Codex lists the same glossary.
4. **Round values per rarity.** Each boon gets a small table of values per rarity (for example 9 / 14 / 20) instead of a multiplier, so no card shows
   a fraction. This changes balance by a few percent per boon: the table is proposed to Maciej before the build, and the build moves `PACT0_BASE`.
5. **One format everywhere:** pick cards, the Codex, HUD and pause tooltips, the summary.
6. **Icon:** the obsidian icon with a ring in the family colour (variant B of `prototypes/cards-icons.inject.js`; a combo's ring is half and half).

## How bonuses combine today (Maciej asked)

- **Crit damage adds up.** A crit deals `critMult` (×2) + every crit bonus: High Voltage (Live Wire) +0.5, Fracture (Brittle, slowed foes only) +0.6.
  With both, a crit on a slowed foe deals ×3.1. Today's texts say "×2.5 instead of ×2" and "×2.6 instead of ×2", which reads as "only the higher one counts":
  the rewrite states them as "+0.5 crit damage" and "+0.6 crit damage vs slowed".
- **Conditional damage bonuses multiply each other** (`damageMult`, 09_combat): attack / special damage × (1 + vs Burning) × (1 + vs slowed) × (1 + Last Stand)
  × special-only bonuses × Hollow Mark × hub Might. Kindled Spirit +19% and Brittle +15% on a Burning, slowed foe give ×1.19 × 1.15 = ×1.37, not +34%.
  The glossary should say so in one line.

## Cost

31 boons, 7 combos and 49 augments get a headline, rows and per-rarity values; the card face, tooltips, Codex and the "card texts" regression check change.
About 2–3 sessions (board HD-024, L).
