# 028 round 2 (challenge of the Shards door numbers): systems (Tomasz), raw answer

Agent: `council-persona` (Opus), night 2026-11-18b, after midnight UTC. Kept as returned.

**Tomasz, round 2.** I keep concept 1, but its numbers need fixing.

**Wrong: "~128 Shards, +32%".**
- The figure counts the biome-4 offers, and those must stay Ember doors: 97/391 = 25% of offers (computed).
- Biomes 1-3 get about 9.8 offers a run. At a 15% take rate (guessed) that is 1.5 doors.
- In biomes 1-3, c runs from 0 to 17, so the median is about 8 (guessed). 20 + 4×8 = 52 Shards a door, about 76 Shards a run.
- A bought-out player also owns Purse III, so the Shards to spend are 396 + 75 = 471 (code).
- Result: +16% Forge spending before subtracting the door it replaces, not +32% (computed).
- These parts check out (code): the 396, the 13 offers and the biome-4 hole (6 chambers, elites in chambers 3 and 6, `shardsForClear()` returns 0 in biome 4).

**Run power: too little, not too much.** Taking the Shards door means giving up another door.
- At Forge prices a boon door is worth 120 Shards. A +25 HP door is worth 133 (Whetstone: 80 Shards for 15 HP; code).
- 52 Shards is worth less than either, so the net power gain is close to 0 and the 15% gate is optimistic.
- "20 + 4c" is the Ember formula from before 0.97.40 (code comment), copied over: a price set by eye.
- The formula I would use: 4 × `shardsForClear()` without the elite bonus = 40 / 48 / 56 (computed). That is four chambers' worth of income. It is already 0 in biome 4, so the rule "0 → Ember door" closes the hole.

**Risk the section misses: the Weekly.** It offers Ember doors and promises the same run for everyone. A condition read from the save would give bought-out players Shards there. Guard it with `!G.week && !G.lab`.

**I'm wrong if:** the logs show Shards left unspent at the last Forge, or the take rate is above 30%.
