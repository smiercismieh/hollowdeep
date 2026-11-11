# P2 round 1: combat persona ("Rafał")

Run as a general-purpose subagent on Opus with the `council-persona` rules in the prompt; brief `p2-brief.md`. Saved as returned.

1. The bar measures the wrong thing. Cue-to-damage leaves out what the answer costs and what the player already knows. I would use a budget instead: tell − latency (30-80 ms, guessed) − time to safety. Time to safety is 0 s for a dash, assuming i-frames start on the press (brief), and distance / 260 for a walk (code). A threat is fair when its budget is at least:
- 0.35 s if nothing warned of it and it has one answer (browser simple RT 325-350 ms, research);
- 0.5 s if two answers compete (+50%, research);
- about 0.2 s only for a follow-up that is certain and has one fixed answer.
The bar also has to count dash charges: 2 charges, 1.2 s recharge (code).

2. Attacks below the bar:
- King riposte in phase 3, 0.25 s (code). After the parry spark only a dash saves you. Walking covers 65 px while his dash-in covers 170 px (computed). That leaves a budget of 0.17-0.22 s (computed), so the player is guessing. The real flaw comes before the riposte: the guard parries 0.2 s after it starts (code), while a click buffers for 0.2 s and a held LMB chains swings (code). The player can be committed to a blow before the guard is readable. Human data: 9/30 hit, the highest share of any boss attack, 351 damage (log, 19 runs).
- King riposte at 0.30 s and the Champion riposte: borderline, same mechanism. Champion 1/6 (log; n too small to judge).
- King combo cuts 2 and 4 (0.28 s; 0.23 s in phase 3): fair if the cut count per phase is fixed ([3,4,5], code), because it becomes a rhythm you learn. After cut 1, walking out fails (82 px needed, 78 px walkable; computed); a dash works.
- King lunge spin and the Oathknight riposte (0.34 s): fair. The spin always follows the lunge from phase 2 (code), so the lunge is its tell.

3. Fair threats that become unfair together:
- Court rooms: the riposte skips the attack cap. `courtGuardBlocks` starts `riposte_w` without calling `courtTurnFree` (code, 11e:56). So a third melee attack can come on top of the 2 capped attackers and 2-3 ranged foes. A riposte plus a second knight's cut is a two-choice reaction, about 0.49-0.52 s (computed), against 0.34 s.
- #94: the riposte can come while the echo's root lines (26 px wide) are live. The dash then has to aim into a gap between lines, which is a choice reaction inside 0.25-0.30 s.
- #93: combo cut 2, a riposte and an echo each need a dash: 3 dashes in under 1.2 s with 2 charges (computed).
- #37: thralls have no attack cap and lunge after 0.30 s, but 9/126 hit (log) shows no problem yet.

4. What to measure:
- A log field per hit: dash charges left, and how many telegraphs land damage within 0.5 s of it.
- For each riposte: the time from guard start to the click of the blow that triggered it.
- A Lab drill: the guard rises at a random moment inside a held-LMB string, n ≥ 30 per condition (riposte 0.30 / 0.25 s, guard raise 0.2 / 0.35 s), played by both Maciej and Michał.
- Input-to-screen latency on his PC, filmed with a 240 fps phone, n = 20.

Possible levers (Maciej decides): the riposte answers only blows clicked after the guard was visible; the riposte wind-up is not sped up in phase 3.

5. I am wrong if any of these hold:
- at least 80% of riposte hits come from blows clicked 0.35 s or more after guard start (that is greed, not unfairness);
- humans in the drill escape at least 80% of 0.25 s ripostes;
- hits taken with 0 dash charges and 2 or more overlapping telegraphs are under 10% of damage.

# complete
