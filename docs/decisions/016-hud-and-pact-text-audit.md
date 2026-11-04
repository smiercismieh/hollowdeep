# Decision 016: audit of HUD and Pact texts and names (HD-046, 2026-10-25)

Scope (Maciej): every text a player reads in the run HUD (top corners, the bottom bar, tooltips, the pause build view, the boss bar, the Deadline torch)
and on the Pact side of the hub (the Pact box, the Pact screen, Goals, Feats, the Weekly Descent). Read from the code and from screenshots of each screen
(0.97.70, headless, 1280×720). Yardsticks: the card text rules of decision 013 (the action is the subject, keyword vocabulary such as "untouchable"),
the class names of decision 014, and plain consistency (one word for one thing).

Types: **Bug** = the text says something false (fixed in 0.97.71, no decision needed); **Consistency** = two words for one thing or an unclear unit
(proposal, FOR MACIEJ TO DECIDE); **Naming** = follows from decision 014 / HD-017 (FOR MACIEJ TO DECIDE).

## Bugs (fixed in 0.97.71)

| # | Where | Now | Problem | Fix |
|---|---|---|---|---|
| B1 | HUD skill tooltip (Attack), pause build view, Controls screen | Volley: "hold: charge ×2, pierces"; Shade and Maul: "hold: 3-hit combo" | the Attack note ignores the variant: Volley has no charge, Shade alternates daggers, the Maul jabs / slams | a variant may carry its own Attack note (`VARIANTS[].atkNote`): Volley "quick shots stay where they land", Shade "alternating dagger slashes", Maul "tap: jab · hold: slam that staggers" |
| B2 | Goals grid, locked variant rows | "win at pact 3 as duelist, then 1000 embers" | lower-cased in 0.97.64 (proper nouns lost their capitals) | the lock line as written: "Win at Pact 3 as Duelist, then 1000 Embers" |
| B3 | HUD skill tooltip (Dash), pause build view, Controls | "invulnerable, passes through foes" | decision 013's keyword is **untouchable** (cards, keyword rules); two words for one state | "untouchable, passes through foes" |
| B4 | `docs/STATUS.md` (Pact) | "Embers ×(1 + 0.1 × level)" | the game uses 0.05 per level since 0.97.42 | doc fixed |

## Consistency (FOR MACIEJ TO DECIDE; recommendation in bold)

| # | Where | Now | Problem | Proposal |
|---|---|---|---|---|
| C1 | Pact box "Runs · Victories", Pact screen "Victories at Pact 1+", Goals "a victory", Feats "runs · wins", class panel "Runs · Wins" | "victory" and "win" | two words for one thing | **"Wins" everywhere** (shorter, matches Feats and the class panel) |
| C2 | Hub Pact box "Embers ×1.2"; Pact screen "Embers banked ×1.2" | two labels | the box hides when it applies | **"Embers banked ×1.2" in both** |
| C3 | Pact rows "1 per rank", "2 per rank" | no unit | per rank of what? | **"+1 level per rank"**, "+2 levels per rank" |
| C4 | Pact rows | an unranked row reads "Rank I: …", a ranked row drops the prefix; Wrathful Lords III reads "As II, and every boss borrows…" | the row never shows what II was | **always prefix the rank** ("Rank III: …") and spell out II inside III |
| C5 | Pact screen "Deadline"; run HUD "2:35 left in biome" / "TORCH OUT  −2 HP/s" with a torch glyph | two names for one rule | the HUD never says "Deadline" | **HUD: "Deadline 2:35" / "Deadline passed  −2 HP/s"** (or rename the modifier "Torch" to match the glyph) |
| C6 | Deadline rank text | "4:00 of chamber time per biome in total, then −2 HP/s until the boss." | dense; a unit symbol in prose | **"Each biome's chambers get 4:00 in total; after that you lose 2 HP per second until the boss."** |
| C7 | Goals column "Pact 0"; hub line "Next goal: Bow at Pact 0" | "Pact 0" = any win | reads like a goal of zero | **column "Any win"; hub line "Next goal: a win with the Bow"** |
| C8 | Bottom bar / pause / Controls: "Attack" (Blade), "Shoot" (Bow), "Cast" (Staff); boon cards always "Attacks …", "Attack" slot | the Bow's bar says Shoot, its cards say Attack | one slot, two names | **"Attack" as the slot name everywhere**, the weapon's verb only in the description ("Attack · shoot, hold to charge") |
| C9 | Tooltips and the pause view: "lunge + spinning burst", "hold: 3-hit combo" | lower-case fragments with "+" | cards are sentences (decision 013) | sentences: "Lunge, then a spinning burst." (low priority; after C8) |
| C10 | Boss bar "INVULNERABLE" during a boss's untouchable window | the player's state is "untouchable" | a third word for the same idea | **"UNTOUCHABLE"** on the boss bar too |

## Naming after decision 014 (FOR MACIEJ TO DECIDE, together with HD-017)

| # | Where | Now |
|---|---|---|
| N1 | Pact screen "BEST VICTORY PER WEAPON: Blade / Bow / Staff"; hub Pact box "Blade best"; Goals rows "Blade · Shade"; Feats rows "Blade / Bow / Staff" and "(Blade 45, Bow 10, Staff 15)"; Weekly "WEAPON Blade (base)"; run summary "New record for the Blade · Shade"; pause build header "Blade" | weapon names, while the hub now shows classes (Duelist / Ranger / Occultist) |

Options: (a) **class names everywhere a record or a goal is named** ("Duelist · Shade", "Best win per class"), weapon names only where the weapon itself is meant
(card art, the variant's own name); (b) weapon names in records, class names only in the hub; (c) both ("Duelist (Blade)"). Recommendation: **(a)**, once the
names are fixed: every place reads `className()` / `WEAPON_NAMES` from one spot, so the change is small (a string sweep plus the regression texts).

| # | Where | Now | Proposal |
|---|---|---|---|
| N2 | Feats subtitle | "beat a boss taking little damage (Blade 45, Bow 10, Staff 15)" | "beat a boss taking at most 45 damage (Duelist; Ranger 10, Occultist 15); any variant counts" (feats are per class, the goals grid is per variant) |
| N3 | Weekly "RULES: No hub upgrades, no variants, no Embers." | fine; with classes: "Base variant only" reads clearer than "no variants" | "No hub upgrades, base variant only, no Embers." |

## Checked and fine

The Pact screen's title line, the rank texts of Hard Hits, Relentless, Horde, Anointed, Drought, Scarce Gifts, Wrathful Lords I-II (apart from C4), the affix
texts (Volatile, Swift, Warded, Mortar), the pause menu, "Abandoning costs half of the Embers you carry, like falling.", the run HUD top corners
(chamber, wave, foes, Shards, Embers, kills, time), the HP bar, the Weekly screen's layout, the Feats footer. Not covered: the summary screen beyond its
record line, the title screen, the Forge, the Codex (outside HUD / Pact).

## How to apply

The bug fixes are in 0.97.71. Each consistency / naming row is one string (or one CONFIG name); after Maciej's choice they go in one build with the
regression's text checks updated.

## Maciej's answers (2026-10-31)

C1-C10: yes, as in the table (HD-046). N1-N3 wait for the final class names (018).

Built in 0.97.84 (2026-11-05, HD-046). Maciej also removed Copy result entirely, the Weekly mention included, and the Shockwave metres. Beyond the table: the "The torch is out" banner follows C5. C9 covers the tooltips, the pause view and Controls; the hub's class cards keep their shorter fragments. Wrathful Lords III reads "borrow another boss's attack", to fit one Pact row.
