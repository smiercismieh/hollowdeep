# 029 round 1: roguelite_fan (Kuba), raw answer

Agent: `council-persona` (Opus), around midnight UTC (2026-11-18/19). Kept as returned.

**1. Seeds**
- **Downpour c, Through the storm.** What it adds in play: you put the rain between you and the pack, then shoot through it. The RMB becomes a lens for the LMB, not a second damage button. Cost S-M: a test of each arrow against the live rain, and a flag on the arrow. Guessed: the storm bonus (pierce +1 or chain 1). Problem: the rain lasts 1.2 s per 6 s cooldown (code), so the window is open at most 20% of the time (computed). It needs a cloud that lingers (3 s, guessed), and that moves Downpour's DPS. Tier I (Pinning Draw / Quick Nock) survives. Heavy Hand / Gale stay near their Bow values (+19% / +15%, computed, P3 matrix). The bot must aim through the rain, or it under-reports. Undo: one CONFIG flag.
- **Downpour a / b: no.** Squall is the Bow's fan-of-3 RMB moved to the LMB. Sky arc would be a fifth ground area.
- **Binder a, Chain lash.** What it adds in play: a caster at mid range drags foes into the demon's reach, and the picked look already has the chain. Cost L: a melee arc, the drag, a new Charge source, and tier I redone because Marking / Spike Bolts die. Guessed: arc, range, drag distance, Charge per hit. Fewer hits will likely push Static Strike below its 1.2 procs/s (computed, matrix; the size of the drop is guessed). Undo: a variant hook, with the bolt code kept.
- **Binder b: no.** It turns a talent choice into the base.

**2. Q21.** Downpour needs an LMB of its own most. Its attack share is 77% (bot), so it plays as a Bow with weather. Glyphs needs none: its RMB is already the damage (22 uses/min, bot) and it is +16% over the Staff (bot). Binder: nobody has played it since 0.97.77, so it should be played before anything is cut.

**3. Q23.** Risky range first, in the Binder's LMB: six of nine variants are safe at range (computed). The guard goes to HD-028's buckler. Bastion: no, but reuse its perfect-guard code there.

**4. Measure.** A 3-minute Lab scene with Downpour and a lingering cloud, counting the share of arrows that cross the rain. I'm wrong if a player who tries for it gets under ~15% (guessed), or if Maciej's next Downpour run already feels unlike the Bow.

**5. Red flags.** Sigils would make Glyphs stronger still. A Binder rebuilt from bot data alone.

PICK: Downpour c (lingering cloud), Glyphs none, Binder a after one human run | risky range | Bastion no
