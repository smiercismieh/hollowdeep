# Brief 029: variant identity (night 2026-11-18b, topic 3)

Board: HD-094 (new, this topic), related HD-028 (a fourth weapon with a new verb), HD-023 (boons by variant). Decision 027 Q21 (is "the base weapon
plus a new RMB" enough for Downpour, Glyphs and Binder, or should each get an LMB of its own?) and Q23 (should a future variant fill the missing guard /
mobility / risky-ranged verb, and is the Bastion's return on the table?). Mode: **brainstorm, no build, no mockup unless a concept cannot be read
without a picture**. Everything is FOR MACIEJ TO DECIDE.

Evidence tags: `code`, `log n=`, `bot` (20 runs per variant, expert persona, Pact 0, about two biomes: audit P3 3.4), `computed`, `guessed`.

## 1. Facts

**The nine variants** (audit P3 3.1, `code`): Duelist: Blade (3-hit combo, lunge + spin), Shade (two daggers, vanish + decoy, crit window), Maul (tap jab /
hold slam, Quake line). Ranger: Bow (shot, full draw x2 pierce; fan of 3), Volley (quick planted arrows, recall through foes), Downpour (**as the Bow**;
RMB rain on a spot: r 85, 0.6 s delay, 1.2 s, 8 ticks x 8, cooldown 6). Occultist: Staff (bursts of 3 x 7 dmg every 0.5 s building Charge; rune at a
spot), Glyphs (**the Staff's bolts**; RMB trap runes, max 3, arm 0.6 s, life 10 s, cooldown 2.5), Binder (**the Staff's bolts x6/7**; RMB spends all
Charge on a demon: 5 s + 0.4 s per Charge, 14 + 0.5 per Charge per blow, draws nine melee foe types).

**Overlap** (P3 3.2): three variants differ from their base only by the RMB (Downpour, Glyphs, Binder); four of nine RMBs are a delayed ground area at a
spot (Staff rune, Downpour rain, Glyphs traps; the Maul's Quake is a line of the same idea); "foes go for something else" twice (Shade's decoy, Binder's
demon share a code path). All Rangers and Occultists are safe at range; only the Duelists stand in melee.

**Empty spots** (P3 3.3, a reading): no defensive verb since the Bastion (a guard / parry); no mobility verb (a variant built on the dash or movement);
no ranged or magic variant with a melee-range risk; the RMB is the main damage only for Glyphs.

**Damage mix and strength** (`bot`, P3 3.4): attack share Downpour 77%, Glyphs 43%, Binder 65% (the demon 30%); combat-room DPS Downpour 48.9 vs Bow
46.0; Glyphs 68.8 and Binder 43.1 vs Staff 59.5 (Glyphs +16%, Binder -28%, above the 20-seed bar). Special uses per minute: Glyphs 22, Downpour 11,
Binder 8. These are the bot's habits, not a player's.

**Human runs** (`log`, P1 / P3): Downpour 2 wins, Glyphs 3 wins (+ Michał's first-try Pact 8 win, 0.97.39), Binder 1 win before the demon rework
(0.97.77); nobody has played today's Binder.

**Talents already bend the LMB** (`code`, `src/10c_talents.js:15-18`, decision 017; tier I = the Attack axis): Downpour Pinning Draw (a full draw pins,
no pierce) / Quick Nock (no draw, faster taps); Glyphs Repelling Bolts / Drawing Bolts (push or pull, dmg 7 -> 6); Binder Marking Bolts (the demon
goes for your mark) / Spike Bolts (pierce one). An LMB of its own replaces what these tier I talents modify, so the variant's tier I is redesigned
with it (decision 017: every talent rests on how the mechanic works in the code).

**The Bastion** (decision 010, 011; `code` hidden since 0.97.54, code and CONFIG kept): hold RMB for a shield in front, a perfect guard bursts, staggers,
reflects. Withdrawn 7 of 7: a shield meets at best the 55% of damage that can be guarded; in its two runs 68% of its room damage came from body
blasts (slams, rings). Maciej on it (PLAYTESTS 0.97.53): "unplayable in this form"; on the older Riposte variant: in a crowd every foe attacks at its
own moment, so one-target timing cannot cover them; he proposed a sword-and-shield variant (less damage while guarding, a perfect parry gives the
riposte). HD-028: a fourth weapon only with a new verb; candidate: a parrying weapon (buckler + short blade), fitting the court's guard.

**Looks already picked** (decisions 019, 021, 025, HD-086): Downpour = Sky bow; Glyphs = wand + a floating scroll, rune-stone cap; Binder = skull staff,
horns, a heavy chain at the back hip. A new LMB should fit the object in hand, or the look has to move too.

## 2. Constraints

Pact 0 and the base variants stay the plain game (variant hooks return early for `G.variant` null); ranged threats fair and readable (this is about
the player's attacks, but a new player attack must not hide foe telegraphs: decision 026's floor order); side view only; no easy modes; original IP;
one HTML file. A new LMB needs numbers that are guessed until played; Maciej plays few runs.

## 3. Starting concepts (seeds; none preferred; change, merge, replace)

**Downpour** — a. *Squall*: LMB a short fan of arrows, full damage close, falling off with range (the missing risky-ranged verb inside the Ranger).
b. *Sky arc*: LMB arrows lob on an arc to the cursor and land with a small splash (ground-targeted; one more ground area). c. *Through the storm*:
LMB as the Bow, but arrows shot through your own rain become storm arrows (pierce or chain); identity by interplay, not a new LMB.

**Glyphs** — a. *Scribed line*: hold LMB to draw a short glowing line along the cursor's path that hurts foes crossing it; replaces the bolts.
b. *Sigil bolts*: bolts leave sigils on a foe; three erupt; traps erupt harder on sigiled foes (delayed damage as the identity). c. *Seal*: tap = bolts,
hold = a rune arc in front that stops shots and turns them into Charge (a guard verb for the Occultist).

**Binder** — a. *Chain lash*: LMB a chain whip (mid range, an arc) that hits and drags the first foe in; Charge from lash hits (a caster in melee: risk).
b. *Command*: bolts weaker; clicking a foe while the demon is out sends the demon at it (today's Marking Bolts talent, made the base). c. *Blood
price*: bursts cost HP and hit harder; the demon's kills give it back.

**Missing verbs** — guard: a new form that answers blasts (e.g. a parry step: a short step with a deflect window, so a blast is left rather than
blocked), or leave the guard to HD-028's fourth weapon; mobility: a variant built on the dash (attacks out of a dash, more charges); risky range:
Squall or Chain lash above. **Bastion:** back as it was, back changed, or stays withdrawn.

## 4. What each persona answers (round 1, at most 350 words)

1. For the seeds of the variant(s) your lens cares most about (at least two variants): the verb it adds in play, build cost (S / M / L) and which
   numbers must be guessed, what it breaks (tier I talents, the boon value spread of Q22, readability next to foe telegraphs, the bot, the look), how
   to undo it.
2. Q21: which of the three most needs an LMB of its own, which needs none, and why.
3. Q23: which missing verb first, in which class and slot; the Bastion: yes / changed / no.
4. What should be played or measured before a build (a Lab scene of a few minutes? which numbers?) and what observation would prove you wrong.
5. Red flags. One line at the end: `PICK: <per variant: seed or none> | <verb first> | <Bastion>`.
