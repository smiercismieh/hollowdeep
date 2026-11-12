# Audit P5: names and texts (topics 1 and 2)

Part of the audit HD-088 (`PLAN.md`). Unattended session of 2026-11-12 (branch `night/2026-11-11`), game 0.97.89 (no game change).
Evidence tags: `code`, `computed` (script in `tools/audit/`), `research` (cited), `guessed`. **Status: P5a** (topic 1 and an automated pass of topic 2);
the full read of the Codex, tips, hub, summary, Forge, Weekly and talent texts against decisions 013 / 016 is **P5b**, not done (STATE.md).

## 1. Question

(1) Which player-visible names collide, mislead, break one register, overflow their box, or sit close to other games' vocabularies? Proposals for the
flagged ones. (2) Do texts outside the HUD and the Pact screen follow decisions 013 and 016?

## 2. Method

- `tools/audit/p5_names.py` -> `data/p5-names.md`: every `name: '...'` literal in `src/*.js` (boons and families, augments, combos, hub upgrades, Pact
  modifiers, affixes, foes and skins, Forge wares, boss parts, arenas), talent names (`TALENT_TEXT`, `src/10c_talents.js`), CONFIG names (classes, variants,
  biomes, boss names), the three weapons and three resources: 253 names in 21 categories; words shared across categories; names over 16 characters.
- Other games' vocabularies: web search without the project's name. Hades: rpgsite.net's Pact of Punishment guide (Pact of Punishment, Heat, Boons, the
  modifier list incl. "Tight Deadline"). Dark Souls III: fextralife wiki pages "Ember" and "Hollowing" (found by search; not fetched). Hades' Codex and
  chambers: general knowledge, not fetched (low risk, but say so).
- Topic 2, automated only: `tools/audit/p5_terms.py` -> `data/p5-terms.md`, a term scan over 1923 string literals (12+ characters, outside `//` comments) of the UI modules (`src/17*.js`), the Codex text (`src/wiki/wiki_text.js`) and the
  variant / talent / boon / augment / combo / Pact / hub / Forge modules: Attack vs LMB, Special vs RMB, foe vs enemy, armour vs armor, Untouchable vs
  invulnerable, capitalisation of Embers / Shards. Flavour lines: where `flavor` is used.
- Panel (plan: wordsmith, casual, roguelite_fan): **not run** (time; the proposals below are candidates for such a panel or for Maciej's pick).
- Not measured: the real UI box of each name (only a length flag), how names read in play.

## 3. Findings

### 3.1 Collisions: one word, two things (`computed`, `data/p5-names.md` section 2, read by hand)

| Word | Meanings in the game | Severity (reading) |
|---|---|---|
| **Ember / Embers** | the meta currency (Embers); the fire boon family (Ember); the augment Long Embers | high: the most-seen currency and a boon family share a word |
| **Charge** | the Staff's resource (Charge, Charge Ward); the Bow's charged shot; dash charges (HUD); the Warden's charge attack (whether that word reaches the screen: not checked); the boon Overcharge | high: five uses |
| **Shard(s)** | the run currency (Shards, Shard Purse); the augment Rime Shards; the Staff's look parts (code name `LOOK_SHARDS`, not shown) | mid |
| **Mend** | a Forge ware; an augment of Vitality (KNOWN_ISSUES #108) | mid (already logged) |
| **Swift** | the hub upgrade Swiftness (yours); the Anointed affix Swift (a foe's) | mid: one word for a player buff and a foe threat |
| **Staff** | the Occultist's weapon; the name of its base variant; the family of three Occultist variants that all hold it | mid (P0 handoff; HD-018) |
| **Glacial / Static** | Glacial Step (a boon) vs Glacial Edge (an augment of Hoarfrost, not of Glacial Step); Static Strike (a boon) vs Static Trail (an augment of Dash Strike) | low-mid: the augment looks like it belongs to the other boon |
| **Second** | Second Wind (a boon: +1 dash) vs Second Chance (a hub upgrade: revive) | low |
| **Warden** | the boss is "The Hollow Warden" in its own module and "The Warden" in the biome's `bossName` (`src/01_config.js:291`), so two names reach the screen | low-mid: inconsistency |
| **Heart** | The Kiln Heart, The Root Heart (boss parts), Frozen Heart (a combo), Heart Petal | low |

### 3.2 Proximity to other games (`research` as cited in 2; a set problem, not one word)

| Our words | Closest other game | How close |
|---|---|---|
| Boon + Pact (a rank-based difficulty list of modifiers) + Codex + chambers + a timer modifier "Deadline" | Hades: Boons, the Pact of Punishment (modifiers summed into Heat, incl. "Tight Deadline"), the Codex, chambers | **the set** is Hades' core vocabulary; each word alone is ordinary English. "Deadline" next to "Tight Deadline" in the same role is the closest single pair |
| Embers + Hollow (title, The Hollow Warden, Hollow Mark, the Binder's "Hollow Familiar") | Dark Souls III: Ember (an item / embered state), Hollowing / Hollow; Hollow Knight (title) | "Hollow" carries two franchises; Embers as a currency is close to DS3's Ember item, less so as a word |
| Wrathful Lords, Anointed, Eclipsed King, Sunsworn, Oathknight | generic dark-fantasy register | not close to one game |

The plan's rule: original IP, no names from Hades, Dark Souls, Hollow Knight. None of our names is a copied proper name; the risk is the **cluster**
(Boon + Pact + Codex + Deadline) reading as Hades' system vocabulary.

### 3.3 Register and length (`computed`)

- One register mostly (plain English compounds: Searing Edge, Fleet Foot, Hard Hits). Outliers: "Through-Shot" (hyphen), "Mine Field" (two words; usually one),
  "Epicentre" (British spelling, consistent with "armour" elsewhere).
- Names over 16 characters: bosses and biomes only (The Rootbound Vault 19, The Gloaming Court 18, The Throne of Dusk 18, Elite Gilded Brute 18 ...);
  `fitText()` shrinks text that does not fit (CLAUDE.md rule), so length is a readability flag, not an overflow.

### 3.4 Texts outside the HUD (`computed`, automated pass only; `data/p5-terms.md`)

The counts depend on the scan's scope: the spot-check's wider scan (4301 literals, any length) found Special 55 / RMB 17, Attack 52 / LMB 2, foe 119 / enemy 2,
armour 23 / armor 4. The proportions, not the counts, carry the findings.


| Check | Count | Reading |
|---|---|---|
| "Special" vs "RMB" in strings | 27 / 13 | variant lines use the key ("RMB: vanish..."), cards use the slot ("Special"): two vocabularies for one button, decision 016's B1 kept variants' own notes |
| "Attack" vs "LMB" | 23 / 2 | consistent |
| "foe" vs "enemy" | 111 / 2 | one string twice: "Dashing through enemy shots destroys them" (an augment text) |
| "armour" vs "armor" | 19 / 4 | the Codex's Kiln text says "armored" |
| "untouchable" (5 capitalised + 19 lower case) vs "invulnerable" | 24 / 0 | decision 016's keyword holds |
| Flavour lines | used only by the Codex (`src/wiki/wiki.js:162, 390`) | decision 013 point 2 holds (off the cards, kept as lore) |

The riposte rule (P2's question) **is explained in the Codex**: "Guard and riposte: Raise {guardRaise} s (blows still land), then {guardTime} s of parrying
from the front ... A parried blow from close range ...: windup ..., thrust ..." for the Oathknight (`src/wiki/wiki_text.js:117`) and the King (`:155`); the
Champion "has the same guard and riposte" (`:140`). Whether the game itself (tips, first meeting) says it was not checked (P5b).

## 4. Interpretation

1. **The worst collisions are on the most-used words:** Embers (currency) vs Ember (fire family), and Charge (four mechanics). (high for the facts; mid for
   "worst", no player test)
2. **The proximity problem is a set, centred on the Pact screen:** Boon, Pact, Codex, and a "Deadline" modifier. Renaming one of Pact / Boon breaks the set. (mid)
3. **Two names for one boss** (The Hollow Warden / The Warden) is a plain inconsistency to fix whichever name stays. (high)
4. Text vocabulary is mostly consistent; the RMB / Special split is the one systematic mix. (mid; automated pass only)

## 5. Proposals (candidates, not applied; Maciej picks; original words, checked only against the three games above)

| Flagged | Candidates | Criteria met |
|---|---|---|
| Ember (fire boon family) | **Blaze** (first), **Kindle**, **Flame** | frees "Ember" for the currency; one word like Rime / Volt / Zephyr / Wraith; says fire. Kindle and Flame sit next to the family's own Kindled Spirit and Fan the Flames (a family echo, not a clash) |
| Embers (currency), if the family keeps "Ember" | **Tallow**, **Coal**, **Wicks** | a fuel you carry and bank; fits the torch / shrine motif; no collision in the inventory |
| Charge (Staff resource) | **Focus**, **Ward-sigils**, **Resonance** | separates the Staff's meter from the Bow's draw and the dash charges |
| Pact (difficulty ladder) | **Vow**, **Toll**, **Burden** | breaks the Hades set; one syllable; "Vow ranks" / "Toll 8" read well; avoid "Oath" (Oathknight) and "Covenant" (a Dark Souls term) |
| Boon (run power) | **Gift** (already used: "Scarce Gifts"), **Rite**, **Favour** | Gift is already the Pact's word for boons, so it unifies one existing term |
| Codex | **Ledger**, **Annals**, **Lorebook** | an in-world book; not Hades' term |
| Deadline (Pact modifier) | **Burnout**, **Guttering**, **Snuffed** (not "Last Light": the King's phase 1 and death banner use it, `src/16r_boss_king.js:6, 41, 43`) | ties to the torch-out rule ("Deadline passed" banner) and leaves Hades' "Tight Deadline" |
| Swift (affix) | **Hasted**, **Frenzied**, **Quickened** | a foe word distinct from Swiftness |
| Rime Shards (augment) | **Rime Splinters**, **Ice Splinters**, **Frost Spurs** | frees Shards for the currency |
| Mend (Forge ware, #108) | **Salve**, **Poultice**, **Bandage** | frees Mend for the augment |
| Glacial Edge / Static Trail (augments) | **Cold Edge** / **Spark Trail** | no longer looks like a child of Glacial Step / Static Strike |
| The Hollow Warden vs The Warden | pick one; **The Gaoler** or **The Crypt Warden** if "Hollow" goes | one name on every screen; less Hollow / Souls proximity |
| Class and variant scheme (HD-018, N1-N3) | (a) all nine named by **style** (e.g. Duelist: Blade / Shade / Maul is already style-like; Ranger: Bow -> Archer, Volley, Downpour; Occultist: Staff -> Channeller, Glyphs, Binder), or (b) all nine named by the **object** in hand (Sword, Daggers, Maul / Longbow, Quiver, Stormbow / Staff, Scroll, Shackle; not "Chain": Chain Glyphs is a talent and "chain lightning" a boon effect) | (a) fixes the Staff-as-weapon-and-variant collision; (b) fits the looks of decisions 019 / 021 / 025, where each variant holds its own object |

## 6. FOR MACIEJ TO DECIDE

1. **Ember vs Embers:** rename the fire family (Blaze / Kindle / Flame) or the currency (Tallow / Coal / Wicks), or keep both?
2. **The Hades set:** rename Pact (Vow / Toll / Burden) and / or Boon (Gift / Rite / Favour) and Codex, or accept the set as genre vocabulary (the game is
   not planned for release)?
3. **Charge:** give the Staff's meter its own word?
4. **Variant naming scheme:** by style (a) or by the object in hand (b)?
5. **The Warden's two names:** which one stays?

## 7. Handoff

- **P5b (next session):** read the Codex entries, tips, hub, summary, Forge, Weekly and talent texts against decisions 013 / 016 by hand (the automated pass
  covers terms only); check whether the riposte rule is explained anywhere (P2); check the Ember door and the talent gates' texts (P4).
- **P8:** names are taste: proposals go to decision 027 as picks for Maciej (one table), not as a council vote.

# complete
