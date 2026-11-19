# 029 round 1: producer (Agnieszka), raw answer

Agent: `council-persona` (Opus), around midnight UTC (2026-11-18/19). Kept as returned.

**1. Seeds**
- Downpour c: the verb is "place the rain, shoot through it". Cost S: each arrow checks against at most one live rain, since the 6 s cooldown is longer than the 1.8 s of delay plus rain (computed). Guessed: the bonus (pierce +1 or one chain hop). Keeps tier I, the Sky bow and the bot. Undo: CONFIG switch. Risk: the rain is up 1.2 s of every 6 (20%, computed), so players may not notice it.
- Downpour a: M-L. Replaces both tier I talents, which rest on the draw. Needs a new bot range rule. Falloff guessed. Cut.
- Binder a: M, because it reuses the Blade arc hit, the Drawing Bolts pull (`10c_talents.js:66`) and Charge on hit. Guessed: arc, reach, damage, Charge per hit, drag, boss immunity. Breaks both tier I talents, the bolt boons (the Q22 spread widens), the bot (`14_bot.js:120` holds the Staff at d < 430) and needs a rig pose. The chain at the hip fits. Undo: CONFIG switch, same id, no saveVersion bump.
- Binder b: S, but it only helps while the demon is out.
- Glyphs: none. a is L (line collision every frame, cost unmeasured); b adds a fourth delayed mechanic; c hits the Bastion's 55% ceiling.

**2. Q21:** Binder needs its own LMB most: today it fires the Staff's bolts x6/7 (code) at -28% DPS (bot). Glyphs needs none: its RMB is already the main damage, with 3 human wins plus a Pact 8 win (log). Downpour gets interplay instead.

**3. Q23:** Risky range first, as Binder's LMB, so one build answers both Q21 and Q23. Guard: leave to HD-028. Mobility: later (bot data is useless there). Bastion: no.

**4. Measure first:** one human run of today's Binder (nobody has played it). Then a 3-minute Lab scene (melee pack, one shooter, Pact 0), lash vs bolts: damage taken/min, DPS, Charge/min, plus a screenshot showing no telegraph hidden. For Downpour c: log storm arrows per room.
Proves me wrong: Maciej finds today's Binder already distinct; storm arrows stay under 10% of Downpour's arrows (guessed bar); the lash doubles damage taken with no DPS gain.

**5. Red flags:** three new LMBs at once (Binder appears in 8 src files, Downpour in 7: code); building on a variant nobody has played; three melee packages failed on their first human run (TRACK).

PICK: Downpour c, Glyphs none, Binder a (after one run of today's Binder) | risky range (Binder LMB) | Bastion no
