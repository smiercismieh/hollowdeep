# Brief 030: name sets (night 2026-11-18b, topic 4)

Board: HD-095 (new, this topic), related HD-018 (a new name for Volley), N1-N3 (names in records, Feats, Weekly). Decision 027 Q27-Q32 (audit P5).
Mode: **brainstorm, no build**. Names are taste: the result is 2-3 coherent sets for Maciej to pick from, each checked for collisions; nothing is
settled by the panel.

Sources: `docs/audit/P5-names-and-texts.md` (findings and P5's candidates), `docs/audit/data/p5-names.md` (all 253 player-visible names by category),
`docs/audit/data/council-P5b-r1-wordsmith.md` (the text review). Evidence tags: `code`, `computed`, `research` (P5's checks against three games),
`guessed`.

## 1. What needs a name (the slots)

| Slot | Today | Problem (P5) |
|---|---|---|
| S1 currency vs fire family (Q27) | Embers (meta currency, banked at the shrine, lost half on death) and Ember (the fire boon family; also the augment Long Embers) | the most-seen currency and a boon family share one word |
| S2 the difficulty ladder (Q28) | Pact (8 modules x 3 ranks, "Pact 8"); modules Hard Hits, Relentless, Horde, Anointed, Drought, Scarce Gifts, Deadline, Wrathful Lords | with Boon, Codex, "chambers" and a timer modifier "Deadline" the **set** reads as Hades' system vocabulary (Pact of Punishment, Tight Deadline); each word alone is ordinary |
| S3 run power (Q28) | Boon (24 boons in 5 families + 7 combos; boon doors, upgrade doors) | part of the same set; "Gift" is already used once ("Scarce Gifts") |
| S4 the in-game book (Q28) | Codex (`dist/hollowdeep-wiki.html`) | part of the same set |
| S5 the Staff's meter (Q29) | Charge (max 12; hits build it; the rune spends it) | Charge has five meanings: the Staff's meter, the Bow's charged shot, dash charges on the HUD, the Warden's charge attack, the boon Overcharge |
| S6 variant scheme (Q30) | Duelist: Blade / Shade / Maul; Ranger: Bow / Volley / Downpour; Occultist: Staff / Glyphs / Binder | mixed: some by object (Blade, Bow, Staff, Maul), some by style (Shade, Volley, Binder), some by effect (Downpour, Glyphs); "Staff" is a weapon, a variant and the class's weapon family; Volley's name does not say what it does (HD-018) |
| S7 the Warden (Q31) | "The Hollow Warden" (boss module, title card, Feats, echo names) and "The Warden" (the biome's `bossName`, the Lab label) | two names on screen |
| S8 small ones (Q32) | Whetstone (a Forge ware that gives max HP); "Wraith" (the player in the Codex and the title line, and the fifth boon family); direction: the title says "A nameless wraith claws its way up out of the Sunken Crypt" while the hub says "Descend" and the Weekly is the "Weekly Descent" | a whetstone sharpens; one word for the player and a family; up vs down |

Also in the cluster: "Hollow" (title Hollowdeep, The Hollow Warden, Hollow Mark, the Binder's familiar) sits near Dark Souls (Hollowing) and Hollow
Knight (P5 3.2); the title itself is not in scope unless a set needs it.

P5's candidates (from its section 5; checked only against Hades, Dark Souls, Hollow Knight): fire family Blaze / Kindle / Flame; currency Tallow /
Coal / Wicks; Staff meter Focus / Ward-sigils / Resonance; Pact Vow / Toll / Burden (not Oath: Oathknight; not Covenant: Dark Souls); Boon Gift /
Rite / Favour; Codex Ledger / Annals / Lorebook; Deadline Burnout / Guttering / Snuffed (not Last Light: the King uses it); variants (a) by style or
(b) by the object in hand (Sword, Daggers, Maul / Longbow, Quiver, Stormbow / Staff, Scroll, Shackle; not Chain: Chain Glyphs and chain lightning).

## 2. Rules for a set

- **Coherent:** one image or register runs through the slots (e.g. a torch / light motif already exists: the shrine, "Deadline passed" puts the
  torch out, Last Light), so the words support each other instead of four separate swaps.
- **No in-game collision:** a new word must not already name something else on screen (check against `docs/audit/data/p5-names.md` and grep the
  strings in `src/`); a renamed word must not leave an orphan (e.g. Long Embers if the family is renamed).
- **Not a close game's system word in the same role** (Hades / Hades II, Dark Souls, Hollow Knight, Dead Cells, Slay the Spire, Rogue Legacy,
  Risk of Rain, Enter the Gungeon, Vampire Survivors; say which you checked and how sure you are).
- **Fits the UI:** short (a currency and a ladder name appear on buttons such as "Descend · Pact 8" and in the HUD), plain English, British spelling
  as the game uses ("armour", "Epicentre").
- **Ids stay:** only display names change (`G.weapon`, variant ids, save keys untouched), so a rename is text, not a save change.

## 3. What each persona answers (round 1, at most 350 words)

1. Two or three **complete sets** (a word for S1-S6, plus a one-word answer for S7 and S8), each with its image in one line.
2. For each set: the in-game collisions you checked and found (or none), the close-game words it avoids or risks, the longest UI string it produces
   (e.g. the Descend button), and what a new player would misread.
3. Which slots are worth renaming at all, and which should stay (the game is not planned for release; a rename costs a text pass, the Codex and the docs).
4. Red flags. One line at the end: `PICK: <set> because <reason>`.
