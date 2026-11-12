# P5b brief: texts outside the HUD and the Pact screen (audit HD-088, topic 2)

One reviewer: the `wordsmith` persona (docs/council/wordsmith.md), read-only. This is a check against written rules, not a taste vote.

## Scope (texts a player reads, outside decision 016's HUD and Pact scope)

- The Codex: `src/wiki/wiki_text.js` (all of it) and the strings in `src/wiki/wiki.js`.
- Tips and first-run hints: grep `TIPS\|tip(` and `hint` in `src/17*.js` (e.g. `src/17a_ui_core_hud.js`, `src/17d_ui_screens.js`).
- The hub: `src/17b_ui_hub.js` (class cards, variant cards and lock lines, hub upgrade texts in `src/07b_meta.js`).
- The run summary / result screen: `src/17d_ui_screens.js`.
- The Forge: `src/17f_ui_forge.js`, `src/13b_forge.js`.
- The Weekly: `src/07e_week.js` and its screen.
- Talents: `TALENT_TEXT` in `src/10c_talents.js` and `src/17m_ui_talents.js`.
- Variant texts: `src/10b_variants.js:9-15` (`line`, `long`, `atkNote`).

## Rules to check against

- Decision 013 (`docs/decisions/013-card-text.md`, points 1-9): the action is the subject; a one-line headline then value rows; no flavour on cards
  (the Codex keeps lore); rules go to keyword tooltips, not brackets; round values per rarity (no fractions such as 12.8); one format everywhere;
  row labels "Duration", "Radius"; crit augments show the real multiplier.
- Decision 016 (`docs/decisions/016-hud-and-pact-text-audit.md`): its Bug / Consistency / Naming tables and Maciej's answers in that file: "Wins" not
  "victories" (C1), "untouchable" not "invulnerable", "Deadline" used in the HUD (C5), capitals on proper nouns (B2), one word for one thing.
- Plain consistency: a number in a text must match CONFIG (spot-check a few numbers against `src/01_config.js`), British spelling as used elsewhere ("armour").

## What to return (<= 600 words, English, plain text)

A table of problems: where (file:line), the text now, the rule it breaks (013 point / 016 item / consistency / wrong number), a proposed text.
Types: **Bug** (the text says something false), **Consistency**, **Style**. Then: what you checked and found fine (counts per area), what you could not
check. Tag numbers (code / computed). Do not edit files.
