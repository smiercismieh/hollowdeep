# Decision 014: classes and weapon variants (night 2026-10-25)

Brief: `docs/decisions/briefs/014-classes-and-variants.md`. Council: 7 personas, two rounds (round-1 answers and the round-1 summary were given to every
persona in round 2). Built on `night/2026-10-25` from 0.97.64. Board: HD-044 (structure), HD-045 (talent tree, card only).

## Maciej's decisions (2026-10-25, fixed before the council)

1. Three classes with stable ids `melee` / `ranged` / `magic` (= Blade / Bow / Staff); display names in CONFIG, he picks them from 2-3 proposed sets.
2. Hub: pick a class, then one of its three variants (base + 2). Prepare per-variant progress and screen space for a later talent tree; do not build the tree.
   Functional screen from existing UI parts; the final look comes later from prototypes (CLAUDE.md "UI prototypes").
3. Class stats (HP, speed, ...): analyse with data and the council; build only as a separate last build with a CONFIG switch if the majority is for it.
4. Third variants unfrozen (decision 011, question 7): (a) melee rogue, (b) a second new melee variant (council picks one of three concepts), (c) magic summoner,
   (d) ranged rain of arrows; max ~2 h each; stop and describe a concept that does not work.
5. Boons should mostly fit the new variants: fix copy where it does not fit, list senseless pairs in HD-023, no rebuild.
6. Unlocks combine a Pact threshold and Embers; Volley and Glyphs stay unlocked; no save reset.
7. Maciej must play every new variant without grinding, and those runs must log the variant id.

## What the council said (final round)

| Persona | Names (1st, 2nd) | Strip | Slot II | Slot III | Switch | Bosses vs vanish | Backstab | Stack | Hidden rule | Radius | Decoy | Notice | Stagger immunity |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ola (casual) | A, Iga's | unlabelled | 600 | P3 / 1000 | config | started in vanish | ×1.5 | no | cut | 240 | timer | first hit | 2.5 s |
| Kuba (roguelite) | B, A | filled | 600 | P3 / 1200 | url | started in vanish | ×1.5 | no | cut | 220 | 2 blows | first hit | 3 s |
| Marta (soulslike) | B, A | unlabelled | 400 | P3 / 1000 | url | never | ×1.6 | no | cut | 220 | timer | first hit | 2.5 s |
| Tomasz (systems) | A, Iga's | filled | 600 | P3 / 1200 | url | never | ×1.4 | no | cut | 220 | timer | first hit | 2.5 s |
| Agnieszka (producer) | A, Iga's | unlabelled | 600 | P3 / 1000 | url | never | ×1.4 | no | cut | 220 | timer | first hit | 2.5 s |
| Rafał (combat) | B, A | filled | 600 | P3 / 1000 | url | started in vanish | ×1.5 | no | cut | 240 | timer | first hit | 2.5 s |
| Iga (progression) | Warrior / Ranger / Occultist, A | filled | 600 | P3 / 1000 | url | started in vanish | ×1.5 | no | cut | 220 | timer | first hit | 2.5 s |

Unanimous (7 of 7): **no class stats tonight**; **B2 Maul** as the second melee variant; slot II gate = a class win at Pact 2; slot III gate = Pact 3
(Kuba and Tomasz moved from Pact 4 because Maciej's wins are at Pact 2); ambush crits **only the first swing** and does **not stack** with the backstab
(the larger multiplier applies); the **hidden proximity rule is cut**; the first foe you hit notices you.

### Conflicts and how they were settled

1. **Names** (Maciej picks): A Duelist / Ranger / Occultist (3 first + 4 second places), B Sellsword / Wayfinder / Ashcaller (3 first), Iga's
   Warrior / Ranger / Occultist (1 first + 3 second). Objections recorded: "Duelist" means one target and reads wrong on a Maul (Iga, Rafał, Ola in round 2);
   "Vanguard" promises a tank (dropped); "Hexwright" reads like the Hexer foe; "Ashcaller" ties magic to fire and sounds like Bonecaller / Flarecaster;
   renaming the weapons (Longblade / Recurve / Emberstaff) costs a string sweep and pins a weapon to one variant. **Found after the vote:** "Ashcaller" is
   already the Bonecaller's name in Cinderworks (`11d_foe_variants.js`), so set B needs another magic name. **Built: A as working names** (most points),
   weapon names unchanged; every name is one CONFIG line.
2. **The strip under the variant cards**: filled now with the variant's own record and the next unlock (4: Kuba, Tomasz, Rafał, Iga) vs left unlabelled
   (3: Ola, Marta, Agnieszka). **Built: filled, with no "Talents" label** (everyone agreed an empty "Talents" label looks broken).
3. **Prices**: slot II 600 (6) vs 400 (Marta); slot III 1000 (5) vs 1200 (Kuba, Tomasz). **Built: 600 / 1000** (guessed; ~0.4 and ~0.7 of a Pact 2 win of
   ~1410 Embers, computed). Total for the four new variants: 600 + 3 × 1000 = 3600 Embers, about 2.5 wins (computed). Tomasz: a bought-out player spends
   this in about one evening; HD-007 (Ember economy) stays open, the talent tree is the long sink.
4. **Test switch**: URL flag (6) vs a CONFIG switch on in the morning build (Ola: Maciej should not have to type a URL). **Built: `?unlock=all`** (cannot reach
   anyone's normal game; a CONFIG switch could be merged by mistake).
5. **Bosses and the vanish**: a boss attack started during the vanish aims at the decoy for its whole wind-up (4: Ola, Kuba, Rafał, Iga) vs bosses never fooled
   (3: Marta, Tomasz, Agnieszka; Tomasz: keeps boss damage and feats comparable). **Built: started in the vanish** (the boss never walks to the decoy).
6. **Backstab**: ×1.5 (4) vs ×1.4 (2) vs ×1.6 (1). **Built: ×1.5.**
7. **Decoy**: timer (6) vs breaks after 2 blows (Kuba). **Built: timer.** Pull radius 220 px (5) vs 240 (2): **220**.
8. **Maul stagger immunity** per foe: 2.5 s (6) vs 3 s (Kuba): **2.5 s**.

## The decision

### Classes and hub (0.97.64)

- `CONFIG.classes`: ids `melee / ranged / magic`, bound to the weapons `blade / bow / staff` (the code and the logs keep the weapon ids), working names
  Duelist / Ranger / Occultist.
- Hub: the weapon column shows three class cards (the existing card): class name, weapon · equipped variant, the variant's rule line. A click opens the
  class panel over the hub: three variant cards side by side (base, slot II, slot III; an empty slot reads "In development"), each with its defence line
  (Rafał), rule text, and Equip / EQUIPPED / Unlock for N Embers / the one-line condition (Ola). Under each card: runs, wins, best Pact of that variant and,
  when locked, the class's best win against the gate (Iga, Tomasz). Esc / Back closes it; Equip closes it too.
- Per-variant progress in the save (`Save.data.vprog`: runs, wins per variant id, base under the weapon id) for normal runs only (not Lab / Weekly / bot / god);
  bought variants in `Save.data.vbought`. Both are new optional fields: no `saveVersion` change; an older build drops them when it rewrites the save.
- Not a final look: the UI prototype rule applies to the look; this is the functional pass Maciej asked for.

### Unlocks

- Slot II: a win with the class (base or any variant, hidden ones too) at Pact ≥ 2, then 600 Embers once. Slot III: Pact ≥ 3, then 1000 Embers.
  Volley and Glyphs (and the hidden Bastion) keep the old rule: the Pact 2 win alone opens them (`CONFIG.variants.free`).
- `?unlock=all` (`TRIAL_ON`): every variant can be picked without the win or the Embers, nothing is bought or saved, the hub shows an orange TEST MODE line,
  and the run log marks such runs `trial: 1` next to the variant id. Without the flag nothing changes.

### Melee rogue (variant II, "Shade", working name)

- Two daggers: LMB alternating slashes, 12 damage each, about 0.2 s per slash (paper ~60 DPS), reach ~64 px, arc 110°, no swing armour.
  **0.97.70: 12 → 15** after the bot check (bosses took 1.5-2.7× the Blade's time at 12: the backstab almost never lands on a boss, so the council's ~74 DPS,
  which assumed backstabs on 20% of hits, did not hold there).
- Backstab ×1.5: a hit on a foe that faces away from you (> 110° off its facing). Outside the vanish this is rare (foes turn at 8-12 rad/s, Rafał: a skill window
  during a locked wind-up or on the slow-turning Bulwark).
- Vanish (RMB, cd 6 s): smoke leaves a decoy where you stand; for 1.4 s every non-boss foe within 220 px loses you and acts on the decoy (walks to it, attacks it,
  shoots at it). A boss never walks to the decoy, but an attack it starts during the vanish aims at the decoy for its whole wind-up.
  You are a dark shadow and move ×1.15. **Not invulnerable**: shots in flight, ground marks, blasts and pools hit you as usual; taking damage ends the vanish.
  An attack aimed at the decoy hits you only when you are inside it (see "Implementation note"). The decoy has no HP (timer only).
- Ambush: the first swing out of the vanish crits (×2). The ambush and the backstab never stack (the larger applies), so the burst is ×2, not ×3.
- The first foe you hit (while hidden or within 0.3 s after) notices you: a "!" over it, and 0.3 s later it acts on you again; a wind-up it had aimed at the
  decoy starts over (Marta). Every distracted foe shows a small "?" and is dimmed.
- Log: `vanish`, `decoyHit` (attacks the decoy took), `hurtHidden` (hits taken while hidden), `backstab`, `ambush`.
- Expected (computed by Tomasz from the guessed numbers): ~74 DPS over a 6 s cycle vs the Blade's ~73 paper.

**Implementation note (honest):** the foes' code reads the player for both aim and hit tests. While a foe is distracted it is run against the decoy, so its
own hit test is against the decoy. When such an attack lands on the decoy, the real player is hurt too if he stands at least as close to the attack's
source as the decoy and, for a blow (not a blast), inside a 60° cone from the source toward the decoy. That approximates "whatever is inside its arc or
radius" without per-foe code; it can be a little generous for wide blasts whose radius reaches past the decoy. Flagged for the playtest.

### Melee Maul (variant III, "Maul", working name)

- Tap LMB: a jab, 14 damage, reach ~80 px, light (interrupts nothing).
- Hold LMB: wind a slam (0.5 s); damage taken ×0.5 while winding; move ×0.4; a white flash when it is ready (Ola). Releasing at full slams: 48 damage,
  radius 100 around a point ahead, heavy (interrupts wind-ups like hit 3) and it **staggers a Brute / Elite** out of its slam wind-up (today impossible).
  Released early: a half slam (×0.6 damage, not heavy).
- Stagger: a non-boss foe hit by a full slam reels 0.8 s; then it cannot be staggered again for 2.5 s (a pale ring under it while immune).
  Bosses: damage only (no new interrupt rules for bosses in v1).
- Special: Quake, three ground bursts in a line ahead (70 px apart, 0.15 s apart), 22 damage each, radius 55; only the third is heavy. Cooldown 5 s.

### Later variants (c, d)

- Summoner (magic III): the demon's kills do **not** count as the player's for on-kill boons (Kuba; no objection); simple AI in v1.
- Rain of arrows (ranged III): cheap (uses the hazard pass); decision 011's warning stands: more safe ranged area damage widens the melee gap unless range gets
  a cost (HD-004).

### Class stats

7 of 7: **no**, not tonight. Melee meets target A (0 deaths in 8 runs on 0.97.52+, HP at boss entry 97-99%, computed); +20 HP would be ~2.3 rooms of
buffer at 8.6 damage per room (computed) with no measured need; stats are vertical power, move `PACT0_BASE` and the Weekly ruleset and confound the first
logs of four new variants. If bodies ever differ, per variant as part of its rules (Rafał, Iga). **Not built into the game**: 0.97.69 keeps the proposal
(melee +20 max HP, guessed) in `CONFIG.classes.stats` with `on: false`, and the Lab's "Class stats" chip tries it in a Lab run (FOR MACIEJ TO DECIDE).
Turning it on for everyone would move `PACT0_BASE` and bump `CONFIG.week.ruleset`.

## Boons × the new variants (point 5, checked 2026-10-25 night against the code)

| Slot | Shade (rogue) | Maul | Binder (summoner) | Downpour (rain) |
|---|---|---|---|---|
| Attack boons (Searing Edge, Frostbite, Static Strike, Gale Force, Heavy Hand) | fit (5 slashes a second: on-hit boons proc often; watch Static Strike) | fit (jab + slam are attacks; Gale Force shortens the wind) | fit (bolts as the Staff) | fit (arrows as the Bow) |
| Special boons (Cinder Burst, Hoarfrost, Overcharge, Updraft, Reaping) | fit: the ambush swing is a Special hit (said in the variant text); Updraft / Cold Snap / Discharge / Cyclone fire on the vanish | fit (Quake bursts are Special hits) | **Cinder Burst, Hoarfrost, Reaping do nothing** (the demon's claws carry no boons); Overcharge, Updraft, Discharge, Cold Snap, Cyclone work | fit (every rain tick is a Special hit) |
| Dash and Passive boons | fit | fit | fit | fit |
| Augments | **Shockwave** never offered (no heavy swing; `noVariants`, the 0.97.55 rule) | Shockwave reads "Full slams" (card + desc) | Smoulder, Firebrand, Glacial Edge, Execution, Grim Harvest come only with the dead boons above | fit |

Copy fixed tonight: Shade's variant text ("counts as your Special"), Shockwave for the Maul. Senseless pairs (for HD-023, no rebuild, Maciej's rule):
Binder × Cinder Burst / Hoarfrost / Reaping (+ their damage augments). Options for later: let the demon's claws count as Special hits (then the council's
"no boons on the demon" goes), or keep those three boons out of Binder's offers (a boon-level version of the 0.97.55 augment rule).

## What the playtest must show (gates)

- Hub: can Maciej find and switch variants without help; does "In development" / the lock line read; does Equip-then-Descend stay one click away.
- Rogue (≥ 2 runs): damage taken per room ≤ the base Blade's (~8.6, computed) **and** no room where vanish made foes harmless (look for rooms with 0 damage and
  > 3 vanishes); `hurtHidden` hits feel deserved (he can say why each happened); boss fights not shorter than the Blade's by more than ~20%.
- Maul (≥ 2 runs): Brute / Elite damage per room below the Blade's 2.44 (computed); staggers logged per room; no stun-lock (a Brute that never slams).
- Both: clear time per room within the Blade's 22-24 s (computed).

## FOR MACIEJ TO DECIDE

1. Class names: A Duelist / Ranger / Occultist, B Sellsword / Wayfinder / Ashcaller (weapons unchanged), or Warrior / Ranger / Occultist (Iga). And the
   variant names (Shade, Maul are working names).
2. Class stats: none (council 7/7), or a per-variant body rule later.
3. Unlock gates and prices: Pact 2 + 600 / Pact 3 + 1000 (guessed). HD-007: is 3600 Embers enough of a sink, or should talents carry the long sink?
4. Rogue vs bosses: "attacks started in the vanish aim at the decoy" (built) or "bosses never fooled".
5. Summoner rules (when it is built): do its kills count for Embers / on-kill boons (council: no for boons), can it hit boss parts, does it draw aggro.

## How to undo

- Hub / classes: `git revert` the 0.97.64 commit (the save fields stay harmless). Prices / gates: `CONFIG.variants.unlock` and `free`.
- A variant: `CONFIG.variants.hidden` (add its id) hides it from the hub, the Lab and the goals while its code stays.
- None of these builds changes the plain game (variant null): `PACT0_BASE` and the Weekly ruleset do not move.

## Maciej's answers (2026-10-31)

Points 1-2: working class names stay for now, no class stats (018). Points 4-5: Shade is too weak and the Binder demon does not carry Special boons; both go to redesign tasks (HD-020, HD-022). Point 3 (prices) open until the economy is seen with the talent tiers.
