# P5b round 1: wordsmith persona ("Hanna")

Run as the `council-persona` agent (Opus) on `p5b-brief.md`, 2026-11-12. Saved as returned; rows 1-4 were checked by the moderator against the code
(all four confirmed; KNOWN_ISSUES #182-#185).

| # | Type | Where | Text now | Rule broken | Proposed |
|---|---|---|---|---|---|
| 1 | Bug | 17d_ui_screens.js:82, :74 | "abandoning keeps half of the carried Embers" / "Giving it up keeps half … like Abandon" | False in the Weekly: keep = 0 (code, :65; 07b:170) | In the Weekly: "Abandoning banks nothing (Weekly)" |
| 2 | Bug | 07e_week.js:78; wiki.js:515 | "No hub upgrades, no variants, no Embers." | The Weekly also turns talents off (code, 10c:88) | "No hub upgrades, variants, talents or Embers." (wording waits on N3) |
| 3 | Bug | 17m_ui_talents.js:18 (Binder Defence) | "Nearby foes go for the demon" | Only 9 melee types switch to it (code, summoner.aggro.types) | "Nearby melee foes go for the demon" |
| 4 | Bug | wiki_text.js:243 | "Embers per kill (<1 = chance)" | Since 0.97.40 the fraction carries over and is never rolled (code, 09_combat:172) | "Embers per kill (fractions carry over)" |
| 5 | Consistency | config:291 bossName vs 11b:18 | "The Warden" (summary boss row and subtitle, Codex biome card) vs "The Hollow Warden" (boss bar, Feats) | One boss with two names | bossName "The Hollow Warden" |
| 6 | Consistency | 10c_talents.js:25 vs 09d:149 | Quick Hands "Swings 1-2 20% faster" (speed ×1.25); Tailspin "+25%" for its +25% | One kind of factor written two ways: ×1.25 is 25% faster, or 20% less swing time (computed) | "Swings 1-2 **25%** faster" |
| 7 | Consistency | 10c:43-44, 47-48 | "shadow", "hidden", "smoke", "vanish" | Four words for one state | Use "vanished": "Take 50% less damage while vanished" |
| 8 | Consistency | 10c:49-62; wiki_text:82, :119; 10b:12 | "Charged shot", "Charged", "full-charge arrow", "full-charge Bow shot", "piercing shot" | One shot, five names | "charged shot" for the shot, "full draw" for the hold |
| 9 | Style | 10c:56 Long Rain | "Lasts 1.2 → 2.4 s" | 013 point 7: the label is "Duration" | "Duration **1.2 → 2.4 s**" |
| 10 | Style | 10c:28 Footwork Guard | "Armour 0.25 s after a dash" | 013 point 1: the value is missing (×0.6, code) | "Armour **×0.6** for **0.25 s** after a dash" |
| 11 | Consistency | wiki_text:181 (×3); 16d:112, 16f:55 boss bar (HUD, outside scope) | "armored", "armor", "ARMORED" | British spelling ("armour" everywhere else) | "armoured", "armour", "ARMOURED" |
| 12 | Consistency | Codex: "elite rooms", "Court room 3", "Per room", "From room"; 17d:73 "the room you were in" | "room" | The game says "chamber" | "chamber" wherever a numbered stage is meant |
| 13 | Consistency | wiki_text:152-214 | "F1 / F2 / F3", "F1/F2/F3", "phase 2", "phases 1/2/3" | 013 point 5: one format | "F1 / F2 / F3" throughout |
| 14 | Consistency | 17d:77 | "Abandon" / "Give up (keep N)" in one panel | Two verbs for one action | "Abandon (keep N)" |
| 15 | Consistency | 07b:104 tip; 13b:8-13; 07b:113-115 | Tip: "tempering, healing, max HP"; wares: "Temper, Mend, Whetstone"; doors: "Upgrade, Heal" | Same effects under different names | The tip names the wares; "Mend" becomes "Heal" (as the door) |
| 16 | Naming, FOR MACIEJ TO DECIDE | 13b:12 | "Whetstone" = +15 max HP (code) | The name promises a sharper weapon | "Vigor Draught" (the run-only twin of hub Vigor) or plain "Max HP" |
| 17 | Naming, FOR MACIEJ TO DECIDE | 17d:45; wiki.js:318, 498; 09b:9 | "A nameless wraith…", Codex player "Wraith", boon family "Wraith" | One word for the player and for a boon family | Codex: "Player (Duelist / Ranger / Occultist)"; title: "A nameless shade…" collides with Shade, so it needs another word |
| 18 | Style, FOR MACIEJ TO DECIDE | 17d:45, 252 vs "Descend", "Weekly Descent" | You "claw up out of the Crypt" but press Descend | The direction of travel contradicts itself | Pick one direction |
| 19 | Style | wiki_text:206, 220, 234, 161 | "4 Petals", "three anchor Roots", "Four petals", "Three times" | The file's own rule: numbers are never typed in it. The values match today (code) | {bloom.petals}, {rend.count} |
| 20 | Naming | Foe names | Ashcaller, Bonecaller, Dawncaller, Thorncaller, Flarecaster | Near-twins | Separate topic. I have not checked whether other games use these names |

Checked and fine: talents (16 of 54 numbers against CONFIG, all match); hub upgrade texts (13, from CONFIG); tips (3 panels, 6 door lines, from CONFIG);
Codex foe entries (24, `{key}` placeholders, checked by the suite; "untouchable" 3 times, "invulnerable" never); decision 016 follow-ups C1 ("Wins") and B2
(capitals) hold; hard-coded numbers in variant texts match CONFIG.

Not checked: rendered fit on screen; every boon and augment card; the Thornmother's petals title; N1-N3 (decision 018).

Loose ends: `BASE_LONG`, `BASE_DEF`, `VAR_DEF` and the variants' `long` have no reader grep can find (dead text drifting; `long` still writes "x1.5"). The Codex
header calls the Codex a dev tool; if so, rows 4, 12, 13 and 19 are low priority.

What would prove me wrong: row 1, the Weekly suspend panel never appears; row 7, the three words are meant as separate mechanics; row 6, Quick Hands means
swing time, not rate.

# complete
