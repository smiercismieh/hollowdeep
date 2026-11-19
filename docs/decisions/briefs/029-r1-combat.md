# 029 round 1: combat (Rafał), raw answer

Agent: `council-persona` (Opus), around midnight UTC (2026-11-18/19), after the usage-limit stall (relaunched; the first run was lost). Kept as returned.

**1. Seeds.**
- *Binder a, Chain lash.* Verb: a caster who must stand at ~130 px (guessed) to earn Charge. Cost M. Guessed: reach, arc, frames (start 12 f startup / 5 active / 18 recovery), damage, drag on heavy foes, Charge per hit (bolts give up to 6/s, computed). Breaks tier I (Marking / Spike Bolts modify bolts, `10c_talents.js:17`); the bot under-prices melee risk. Fits the picked hip chain. Undo: variant-scoped.
- *Binder b, Command.* Cost S, but a click, not a verb; leaves the -28% (bot).
- *Downpour a, Squall.* Risky range. Cost M. Guessed: pellets, falloff, spread. Breaks Pinning Draw / Quick Nock; on-hit boons scale with pellets (5 point-blank = 5 burn procs), widening Q22.
- *Downpour b, Sky arc.* No: the Kiln already lobs arcing shots into r 50 splashes (`01_config.js:556`, code). A player lob reads as a boss attack.
- *Downpour c.* Rain is up 1.2 of every 6 s = 20% (computed): identity mostly absent.

**2. Q21.** Binder most: weakest (bot -28%), today's version unplayed, LMB is the Staff at 6/7 = 36 paper DPS (computed). Glyphs none: RMB already its main damage, 3 human wins + Pact 8 (log). Downpour second, one at a time.

**3. Q23.** Risky range first, as the Binder's LMB. Guard: blasts were 68% of the Bastion's room damage (log n=2); only the dash answers them (11 i-frames, code). So: a dodge-counter (a dash timed through a blast pays a riposte) in HD-028's fourth weapon. Shots are already covered (Deflecting Draw, Warding Glyphs, Charge Ward). Bastion: no; reuse its perfect-guard payoff there.

**4. Measure.** 3-minute Lab scene, 6 melee foes + 2 shooters; Maciej plays Staff, Blade, lash-Binder: damage taken per minute, clear time, lash-hit distance. I am wrong if lash-Binder takes Blade-level damage at below-Blade DPS, if >70% of lash hits land at max reach, or if today's Binder already feels distinct to him.

**5. Red flags.** Two LMB reworks on few runs; a dash verb collides with Footwork Guard and Soul Drain.

PICK: Downpour a (after Binder), Glyphs none, Binder a | risky range (Binder LMB) | Bastion no
