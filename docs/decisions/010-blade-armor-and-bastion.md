# Decision 010: Blade swing armour and reach; Bastion replaces Riposte (Maciej, 2026-10-16)

Source: Maciej's run on 0.97.51 (Blade · Riposte, Pact 2, death in Cinderworks; `docs/PLAYTESTS.md`) and his verdict the same morning; the options were
proposed in the chat and Maciej chose "A + B" for the base Blade and "Riposte → Bastion" ("let's try your recommendations and see").
No council round: the decision is Maciej's.

## Why decision 007's leech goes

- In the run the leech healed 80 HP against 265 damage taken (computed from the log: ~−30% net), but it does not change the core problem:
  in a crowd the Blade takes several hits at once from different sides and dies in the burst, before healing from hits matters.
  Maciej: "changes nothing in this context; it does not solve the core of the problem". Removed in 0.97.52.
- The core, as the logs show (decision 007): the Blade spends its time inside the reach of several foes. The levers now aim at that exposure.

## Decision

**0.97.52, base Blade (A + B):**
- **A. Swing armour:** while a combo swing runs (wind-up to recovery, `p.atk`), damage taken ×0.6 (`CONFIG.blade.swingArmor`, guessed). Visible:
  a pale rim at the feet and a white glow during swings. Logged as `ev.armored` (hits taken while armoured). Applies to every source, including blasts.
- **B. Reach:** combo hits 1–2 range 70 → 88 px, arc 100° → 130°; hit 3 range 78 → 92, arc 110° → 130° (guessed). The Blade hits a crowd from its edge.
- Kept from 0.97.48: knockback of hits 1–2 120 (hit 3 520).
- Plain game changes on purpose: `PACT0_BASE` → 0.97.52, `CONFIG.week.ruleset` → 4.

**0.97.53, Blade · Bastion (replaces Riposte):**
- Hold RMB: a shield up in front (150° around the aim). Blows and shots from the front: blows deal 25%, shots are stopped. Move ×0.5, no attacks;
  a dash drops the guard. Hits from behind and ground marks / blasts (the red crossed circle) are not blocked.
- **Perfect guard:** a hit in the first 0.2 s after raising the shield = 0 damage + what Riposte gave (the spin burst, the foe reels 0.6 s, a shot flies back,
  the next swing crits). One perfect per raise. After lowering the shield it can be raised again after 0.4 s (no tap spam).
- The variant id becomes `bastion`; a saved choice of `riposte` reads as Bastion. Riposte records (if any) are not carried over.

Expected (guessed): Bastion trades damage dealt for damage taken; it should take clearly less damage per room than the base Blade and be slower.

## What the playtest must show

- Base Blade at Pact 2 (≥ 3 runs): damage taken per room vs the Bow (target ≤ 2×), clear time; does the armour rim read; do the longer hits feel right.
- Bastion: damage per room below the base Blade; is holding the shield a choice (not turtling through everything); how often a perfect guard lands.

## How to undo

`CONFIG.blade.swingArmor = 1` and the old ranges / arcs; `git revert` 0.97.52 (then `PACT0_BASE` back to 0.97.48). Bastion: `git revert` 0.97.53
restores the 0.97.49 Riposte.
