# Brief 014: classes and weapon variants (night 2026-10-25)

One shared brief for seven personas. Maciej's decisions of 2026-10-25 are **fixed** (section 1); the council advises on what he left open
(section 3). Numbers are labelled computed (from code / logs) or guessed.

## 1. Fixed by Maciej (not up for debate)

1. Three classes, ids `melee` / `ranged` / `magic` (= today's Blade / Bow / Staff). Display names are his choice: the council proposes 2-3 sets.
2. Hub: pick one of 3 classes, then one of 3 variants (base + 2). Prepare data and screen space for a per-variant talent tree, do not build it.
   The screen is functional, from existing UI parts; the final look comes later from prototypes.
3. Class stats (base HP, move speed, ...): to analyse; built only as a separate, last build with a CONFIG switch if the majority is for it.
4. Third variants are unfrozen (decision 011, question 7). Order: (a) melee rogue, (b) a second new melee variant (3 concepts below, the council picks one),
   (c) magic summoner, (d) ranged rain of arrows. Max ~2 h of building each.
5. Boons should mostly fit the new variants; senseless pairs go to a list, no rebuild.
6. Unlocks combine a Pact threshold and Embers (e.g. a win at Pact 3 opens a variant, which then costs Embers). Volley and Glyphs stay unlocked; no save reset.
7. Maciej must be able to play every new variant tomorrow morning without grinding, and those runs must log the variant id.

Constraints no persona may break: no easy modes or hand-holding, readable fair attacks, side view only, original IP, one HTML file,
Pact 0 with the base weapon (variant null) = the plain game to the bit.

## 2. Facts (computed unless marked)

**Weapons today** (`CONFIG.blade / bow / staff`):
- Blade: 3-hit combo 20 / 20 / 32 dmg, ~0.30-0.38 s per hit, reach 88-92 px, arc 130°; hit 3 lunges up to 46 px but stops at reach (0.97.54);
  swing armour (damage taken ×0.6 while a swing runs); Special: lunge 110 px + spin (35 dmg, r 90), cd 5 s. Paper DPS ~73.
- Bow: tap 18 dmg every 0.4 s (45 DPS), hold 0.8 s for ×2 piercing; Special: fan of 3 (22 each), cd 4 s.
- Staff: bursts of 3 bolts (7 dmg each, a burst per 0.5 s, 42 DPS, ~450 px), each hit +1 Charge (max 12); Special: rune at the cursor (≤ 320 px), erupts
  after 0.75 s, 26 + 3.5 / Charge dmg, r 78 + 2 / Charge, cd 4.5 s.
- Player: 100 HP, speed 260, dash 160 px with 0.18 s i-frames, 2 charges (1.2 s each), crit 5% ×2. Same for every weapon today.

**Variants today** (`10b_variants.js`): one per weapon. Volley (Bow: no charge, arrows stay planted, RMB recalls them through foes), Glyphs (Staff: up to 3
trap runes), Bastion (Blade: shield; withdrawn in 0.97.54, hidden, code kept). Riposte (0.97.31-0.97.52) and Bastion both failed:
- Riposte: a one-target timing window. Maciej hit 63% of parries but still took 12.7 blow damage per room; in a crowd every foe attacks at its own moment.
- Bastion: in its runs 68% of room damage came from body blasts round a foe, which no shield can meet. Decision 011: 45% of the Blade's damage can never be met
  by a parry or a shield (36% in rooms, 56% in boss fights).
- Lesson for any new melee defence: it must work against several foes at once and against shots and blasts, not only against one blow at the right moment.

**Melee after decision 011** (Maciej's runs, Blade 0.97.54-0.97.55, 6 wins, 144 combat rooms): 8.6 damage per room vs ranged 2.5 (3.5×, 90% interval 2.5-5.0×);
0 deaths in 8 Blade runs on 0.97.52+; HP at boss entry 97-99% median; clear 22.5-24 s per room (ranged 22-24); dashes 37-40 per minute (73-79% of the cap ~50).
Damage sources in rooms: court guard foes 31%, Brutes / Elites 28%, small fast foes 19%, Sporecap / Vinelasher 14%. Bosses per fight Blade vs Staff:
Warden 38 vs 12, Kiln 28 vs 23, Thornmother 36 vs 49, King 102 vs 52 (the whole King gap is his riposte into the Blade's front hits).
Boss hug-blast triggers sit inside the Blade's reach by design since 0.97.54 (Kiln vent / Thornmother ring triggered at 68 px; Warden stomp at < 113 px,
Blade reach 136 from centre). Brute slam starts < 138 px, Elite < 146; only heavy hits (hit 3, lunge, full rune, charged arrow) interrupt anything.

**Runs in the logs** (deduped, all players, not bots / Lab): 118 runs; Blade base 35, Staff 10, Bow 8, Glyphs 4, Riposte 3, Bastion 2, Volley 1.
Maciej has won with every weapon at Pact 2; one Pact 8 win exists (Michał, Glyphs).

**Embers** (computed, normal runs): a win banks ~1450 at Pact 0 (mean of 22, median 1511), ~1410 at Pact 2 (n 12), 1944 at Pact 8 (n 1);
Pact multiplies by (1 + 0.1 × level). A death keeps ~130-210 (median). The whole hub costs 7080 (~5 wins). Once the hub is bought out Embers have no use
(board card HD-007, open: "Ember economy after the hub is bought out"). Variant unlock today: a win with that weapon at Pact ≥ 2 (`CONFIG.variants.unlockPact`), free.

**Enemy behaviour relevant to stealth** (code): every foe reads `G.player` directly for both aiming and hit tests; most turn their `e.face` toward the
player at ~10 rad/s while chasing; ranged foes aim at the player's position when they fire; shots, ground marks, rings and fire pools are separate passes
that test the real player. Bosses use the same pattern.

## 3. Open questions for the council

### Q1. Class display names (and base weapon names; HD-017)
Ids stay `melee / ranged / magic`. Avoid names already used by foes and bosses (Husk, Bonecaller, Brute, Swarmer, Hexer, Thrall, Flarecaster, Bulwark, Stoker,
Sporecap, Vinelasher, Stalker, Oathknight, Lancer, Adept, Champion, Warden, Kiln, Thornmother, King). Candidate sets (rank them or propose your own):
- A: **Duelist / Ranger / Occultist** (weapons Blade / Bow / Staff).
- B: **Sellsword / Wayfinder / Ashcaller** (weapons Longblade / Recurve / Emberstaff).
- C: **Vanguard / Strider / Hexwright** (weapons Blade / Bow / Staff).

### Q2. Class stats
Options: (0) none, same body for all (today); (1) melee +HP (e.g. 110-120) and ranged / magic −HP (90); (2) move speed per class (e.g. melee 260, ranged 270,
magic 250); (3) both. Any stat change alters the plain game (moves `PACT0_BASE`, bumps the Weekly ruleset) and would sit in its own build behind a CONFIG switch.
Data: melee already meets Maciej's target A (not dominated: no more deaths, not slower, HP at boss entry ≥ 90%) but takes 3.5× the damage per room.
Question: build stats tonight (yes / no), and which?

### Q3. Hub flow
Proposal (guessed): the hub's weapon column becomes three class cards (the existing card component); clicking a class opens a floor panel over the hub
(like the Pact screen) with three variant cards side by side (name, one-line rule, lock state and price, record crest), Equip on the card, and an empty
reserved strip under them labelled "Talents" (per-variant progress is already stored: runs, wins, best Pact). Is a two-step flow right, or should the panel
open straight from the Descend side? Anything missing for the later talent tree?

### Q4. Unlock thresholds and prices (link HD-007)
Proposal (guessed, to argue with): variant slot 2 (Volley, Glyphs and the first new melee variant): a win with the class at Pact ≥ 2, then 600 Embers
(Volley / Glyphs already open stay open for free); slot 3: a win with the class at Pact ≥ 4, then 1200 Embers. Alternatives: Pact 3 for both; prices
as a share of a win (0.4 / 0.8 of ~1450); no Ember cost for slot 2 since it was free until now. What fits a player who has bought the hub out?

### Q5. The melee rogue (variant a, HD-020): rules
Draft (all numbers guessed):
- **Two daggers:** LMB alternating slashes, 12 dmg each, ~0.2 s per slash (60 DPS paper), reach ~64 px, arc 110°; no swing armour (its defence is the vanish).
- **Backstab:** a hit on a foe whose facing points away from the player (> 110° off) deals ×1.6.
- **Vanish (RMB, cd ~6 s):** a puff of smoke leaves a **decoy** where you stand; for ~1.4 s every non-boss foe within ~420 px loses you and goes for the decoy
  (they walk to it, attack it, ranged foes shoot at it; a small "?" over each distracted foe). You are a shadow (see-through), move ×1.15.
  **Not invulnerable:** shots in flight, ground marks, blasts and fire pools hit you as usual; an attack aimed at the decoy also hits you if you stand close
  to it (within ~48 px) or closer to the attacker than the decoy. Taking damage ends the vanish. When it ends, foes take ~0.3 s to find you (a "!" flash).
- **Ambush:** the first swing out of the vanish (within 0.5 s) and every hit in it crit.
- **Bosses:** distracted for half the time (or not at all?); their area attacks hit as usual.
- Why it should beat the Riposte / Bastion lesson: the decoy acts on the whole crowd at once and pulls aimed shots away; it does not depend on one blow's timing.
Questions: is the decoy an easy mode? Should bosses be fooled (how long)? Backstab ×1.6 and the ambush crit: too much, too little? What must the foes show?

### Q6. The second new melee variant (variant b): pick one of three
Each must fill a gap neither the base Blade (mid reach, 3-hit combo, area spin, swing armour) nor the rogue (short reach, decoy, single-target burst) covers.
- **B1. Warpike (reach and spacing):** LMB thrusts along a line (~150 px long, ~36 px wide; 2 thrusts 18 dmg, then a sweep 150° at ~120 px with
  knockback). Special: **Vault**, a pole-vault 150 px in any direction over foes, landing with a small heavy tap (heavy = interrupts a wind-up).
  Gap: fights from beyond every hug-blast trigger (thrust 150 > Brute 138 / Elite 146 / Kiln vent 68); weak up close (inner 40 px of a thrust hits only with
  the sweep). Risk: kiting melee that is really ranged; boss hug-blasts lose their bite.
- **B2. Maul (heavy hits and stagger):** tap = a short jab (14 dmg); hold LMB = wind a slam (0.5 s, armour ×0.5 while winding), slam 48 dmg r 100, heavy:
  interrupts wind-ups and staggers a Brute / Elite (today impossible with light hits). Special: **Quake**, a line of 3 ground bursts ahead.
  Gap: interrupting heavy foes (decision 011: "only heavy hits interrupt anything; light hits interrupt no foe"). Risk: slow in a crowd of small foes; a
  stun-lock if staggers chain.
- **B3. Chain-glaive (tether and pull):** LMB sweeps a chain round you at mid range (hits in a ring 60-130 px, weak inside 60). Special: **Hook**, throw the
  glaive: it sticks in the first foe; a small foe is yanked to you, a big foe or a boss pulls you to it. Gap: control of positions (pulling a Flarecaster or
  an Oathknight out of its group). Risk: the hook is a new pathing case (walls, boss parts), the ring is hard to read.
Which one, and what would make it fail?

### Q7. Later variants (c, d), only red flags
(c) magic summoner: RMB summons a demon that fights beside you for a while (ally AI, does not block you; its kills count as yours?).
(d) ranged rain of arrows: RMB marks a spot, a rain falls there after a delay (area over time).
Decision 011 warned that new ranged / magic power widens the gap to melee unless range gets a cost (HD-004, Maciej: decide after D3).

## 4. What each persona answers

Round 1 (≤ 350 words): Q1-Q6 short answers with reasons, numbers marked computed / guessed, red flags, and one line
`VOTE: names=<A|B|C|own> stats=<yes:...|no> hub=<ok|change:...> unlock=<slot2 pact/embers, slot3 pact/embers> rogue=<ok|change:...> b=<B1|B2|B3>`.
