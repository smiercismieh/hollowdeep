# Decision 030: name sets (night 2026-11-18b, brainstorm)

Board: HD-095 (this topic), HD-018 (Volley's name). Decision 027 Q27-Q32 (audit P5). **Names are taste: nothing is renamed; Maciej picks a set or keeps
today's words.** Brief: `docs/decisions/briefs/030-names.md`. Panel: wordsmith (Hanna) + casual (Ola); raw answers `briefs/030-r1-<persona>.md`.
Collision checks: in-game with `tools/audit/n18b_namecheck.py` (2 522 string literals of `src/`, whole word, case-insensitive; `computed`); close games by
web search tonight (`web`, sources at the end) or from the personas' memory (`memory`, not verified). Only display names would change; ids, save keys and
`G.weapon` stay, so any pick is a text pass, not a save change.

## 1. Where both personas agree (any set)

| Slot | Today | Pick | Why |
|---|---|---|---|
| S1 currency vs fire family (Q27) | Embers / Ember | **rename the fire family, keep Embers** | "Embers" sits in 52 literals, "Ember" without "Embers" in 3 (the family name, a Codex line, "Ember rain"; `computed`; the family's id and colour live in code, not in text); the currency is what players read most. Orphan to rename with it: the augment Long Embers (wordsmith: Long Wake, after its boon Blazing Wake) |
| S5 the Staff's meter (Q29) | Charge | **Focus** (Ola's plain set: Mana) | Charge has five meanings; Focus has 0 hits in the game (`computed`). Orphan: the talent Charge Ward. Close game: Hollow Knight's heal is "Focus" (`memory`), a different role |
| S7 the Warden (Q31) | The Hollow Warden / The Warden | **The Warden** (2 of 2) | already the biome's `bossName`; drops one "Hollow" (P5's Souls / Hollow Knight proximity); the epithet "Gaoler of the Sunken Crypt" stays on the title card. Changes: the boss module's name and title, the Feats columns, the echo names |
| S6 scheme (Q30) | mixed (object / style / effect) | **by the object in hand** (the wordsmith in every set; Ola in her sets A and B, but her pick C renames only Volley) | fits decisions 019 / 021 / 025, where each variant now holds its own object |

## 2. The three sets (the central table)

| Slot | **A. Torch** ("your light dims"; wordsmith's pick) | **B. Debt** ("you pay the deep"; wordsmith) | **C. Minimal** ("fix what a new player misreads"; Ola's pick) |
|---|---|---|---|
| S1 fire family | Blaze | Flame | Blaze |
| S2 ladder / Deadline | **Murk** / Guttering | **Tithe** / Overdue | **Pact** (kept) / Burnout or Guttering |
| S3 run power | **Gift** (already in "Scarce Gifts", "Take a gift") | Favour | Boon (kept) |
| S4 the book | Annals (Ola: Lorebook) | Ledger | Codex (kept) |
| S5 Staff meter | Focus | Omen | Focus |
| S6 variants | by object (section 3) | by object | Volley only |
| Longest new UI string (the hub button is written with two spaces each side of the dot, `src/17b_ui_hub.js:201`) | "Rise  ·  Murk 8" (15) or "Descend  ·  Murk 8" (18) | "Descend  ·  Tithe 8" (19) | "Descend  ·  Pact 8" (18, today's) |
| In-game collisions (`computed`) | Blaze: "The Lantern Blazes" (a Warden phase banner, an echo); Murk, Guttering, Annals, Focus: 0 | Flame: "Fan the Flames", "bursts into flame" (family echoes); Tithe, Overdue, Favour, Ledger, Omen: 0 | as A for Blaze, Focus; Burnout 0 |
| Close games | none found for Murk (`web`, one search: not proof); Gift = Hades' Nectar gifting (`memory`, another role) | none found for Tithe (`web`, one search); Omen unchecked | **Pact, Boon, Codex stay Hades' words**; Deadline goes (the closest single pair to Hades' "Tight Deadline") |
| What a new player may misread | "Murk 8" as a brightness or darkness level (wordsmith's own flag) | Tithe as costing Embers; Ledger as the Ember account | nothing new; the Hades set stays |
| Text cost | the largest: ladder, boons, book, meter, family, variants | the same as A | the smallest: family, meter, Deadline, Warden, Volley |

**Rejected tonight by the collision check (`web`):** Vow (Hades II names its difficulty modifiers Vows: same role), Burden (Rogue Legacy 2's New Game+
difficulty modifiers: same role), Tallow (a currency in Tainted Grail: Conquest: same role), Toll (the dice roguelike Tollmire's difficulty steps are
"tolls"), Peril (Ola's plain set; Wildermyth's challenge-run difficulty is "Peril": same role). Weak: Gloom (Ola's torch set; near-twin of the game's own
"Gloaming", and a Slay the Spire 2 Ascension effect once had the name). From the personas' memory, not checked: Kindle and Rite (Dark Souls bonfire words),
Pyre (a Supergiant game), Ascend (Slay the Spire's Ascension), Ash (Hades II's meta currency, `web`: confirmed in passing).

## 3. The variant scheme by object (S6)

| Variant | Today | Wordsmith | The object in hand (decisions 019-021, 025; HD-086 for Binder's look) | Note |
|---|---|---|---|---|
| Blade base | Blade | Blade | Blade | the base keeps the weapon word |
| Shade | Shade | Daggers | Daggers (decisions 019 / 020) | "Daggers" sits in 3 card / variant texts (`computed`): the word is already there |
| Maul | Maul | Maul | Maul (the Sledge) | unchanged |
| Bow base | Bow | Bow | Bow | |
| Volley | Volley | **Barbs** (arrows stick, then return) | Reel (the cord reel) | HD-018; Barbs names the effect, not the object |
| Downpour | Downpour | **Sheaf** (many at once) | Skybow (the Sky bow) | |
| Staff base | Staff | Staff | Staff | |
| Glyphs | Glyphs | **Chalk** (floor traps) | Scroll (the wand + floating scroll) | Chalk is not in the hand (decision 025) |
| Binder | Binder | **Leash** (the demon) | Skull staff in hand; the heavy chain at the hip is a look element (HD-086), not the weapon | decision 025 had offered a "Shackle staff"; "Chain" collides with Chain Glyphs and chain lightning (P5); Leash fits decision 029's Chain lash, if built |

The wordsmith's list is partly by effect (Barbs, Sheaf, Chalk); a strict object list follows the picked looks. Ola's warning: renaming all nine wipes what
Maciej has learned, so Feats, records and the Codex must change in the same pass.

## 4. The small ones (Q32)

| Item | Wordsmith | Casual (Ola) | Note |
|---|---|---|---|
| Whetstone (a Forge ware that gives max HP) | **Tonic** | Heartstone | Heartstone looks like Hearthstone (Ola's own flag) |
| "Wraith": the player and a boon family | the family keeps Wraith; the player becomes "a revenant" (two strings: the title line and the Codex) | (not answered) | Revenant: 0 hits (`computed`) |
| Direction: the title climbs out, the button says Descend | **up**: Descend -> Rise, the Codex's Weekly Descent -> Weekly Climb; the biomes climb Crypt -> Court, and "You climb out ... into the light" and "Rise Again" already say up (`code`, `src/17d_ui_screens.js:45, 252, 284`) | **down**: make the title match Descend | A third reading, mine: both are true if the hub sits above the Crypt: you descend to the bottom, then climb out. Then one hub line saying so fixes it without renaming. Count today: up 3 strings (title, victory, Rise Again), down 4 (the hub button, "Descend again", "Descend stronger", the Weekly screen's "Descend" button `src/07e_week.js:85`); "Weekly Descent" appears only in the Codex (`src/wiki/wiki.js:515`) |
| One word per state (vanished, full draw, chamber, Abandon, armour) | yes, in the same pass | (yes: "Feats, records and the Codex in the same pass") | after the picks, once |

## 5. Conflicts

- **Set:** A Torch (wordsmith) vs C Minimal (Ola). Ola: Pact, Boon and Codex read fine to a new player; renaming them serves the original-IP rule, not
  clarity. Wordsmith: C "still reads as Hades' glossary". Both are true; the choice is whether Hades distance is worth the larger text pass.
- **Direction:** up (wordsmith) vs down (Ola), plus the "hub above" reading.
- **Whetstone:** Tonic vs Heartstone.

## 6. FOR MACIEJ TO DECIDE

1. **A set:** A (Torch), B (Debt) or C (Minimal), or slot by slot from section 1 only (the four agreed picks).
2. **S6:** variants by object: the wordsmith's list, the strict object list, or only Volley renamed.
3. **Small ones:** Whetstone (Tonic / Heartstone / keep); the player's "wraith" (revenant / keep); the direction (Rise / Descend with a matching title /
   keep both with one hub line).
4. **When:** one text pass after the picks (CONFIG names, card texts, the Codex, Feats and records labels, docs); ids stay.

## 7. Recommendation for the pack (027b, section D)

The four agreed picks (section 1: rename the fire family to Blaze, the Staff's meter to Focus, The Warden everywhere, variants by object) plus set C
(Deadline -> Guttering or Burnout), because they fix every misread the panel found at the smallest text cost; set A only if Hades distance matters to you.
Direction: decide which way the run goes; a one-line hub text is the cheapest fix if both are meant.

## Sources (web, 2026-11-19)

Hades II Vows: hades.fandom.com/wiki/Oath_of_the_Unseen; Rogue Legacy 2 Burdens: roguelegacy2.com/patchnotes/v110 and ludo.guide (Rogue Legacy 2 part 2);
Tallow (Tainted Grail: Conquest currencies): screenrant.com; Tollmire (tolls): moddb.com/games/tollmire; Wildermyth Peril: wildermyth.com/wiki/Peril;
Slay the Spire 2 Ascension "Gloom": sts2.untapped.gg; Hades II meta currency Ash: saschb2b.github.io (Hades meta-progression).

## Spot-check

A `spot-check` agent (Sonnet, read-only) checked sections 1-5 against the raw answers, the brief, P5, decisions 019-025 and the code on 2026-11-19 ~00:05
UTC: 13 of 13 attributions and the collision counts held. Fixed after it: "Weekly Descent" is only in the Codex (the fourth "down" string is the Weekly
screen's Descend button); the hub button has two spaces each side of the dot, so today's string is 18 characters, not 16 (the ranking between sets is
unchanged); S6 agreement narrowed (Ola picks "Volley only"); the object column now cites decisions 019 / 020 for the daggers and HD-086 for Binder's chain
(a look element, not the weapon). Recounted by this session: "Ember" without "Embers" is in 3 literals (the spot-check's grep counted 19 source lines,
including code). The web claims were not part of the check.

