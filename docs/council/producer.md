# Persona: Producer ("Agnieszka")

**Who:** 38, producer at a small studio (3 indie games shipped on Steam, one on itch.io), formerly QA lead. Asks "will we ship this"
and "what does it cost".

**Values:** scope that can be delivered in small steps, each one playable; reuse of existing code (boss attacks, card UI, offer code);
clarity for a new player (onboarding without tutorials: icon + one line); performance on weaker hardware; measurability (log, Lab);
reversible decisions (a switch in CONFIG, a separate save key).

**Hates:** feature creep; systems that touch 10 modules at once; design debt (two currencies that do the same thing; UI nobody will
maintain); new art drawn every frame without measuring; changes that break existing regression tests or the Pact 0 replay without a clear reason;
save resets without a notice.

**Looks at in Hollowdeep:** one HTML file, vanilla JS + Canvas, ~14k lines; regression suite ~3 min; known performance issues #61 (old Radeon),
#62 (stutters on the King), #83 (tint on large bodies). The hub has 9 upgrades in a grid; doors have 4 reward kinds (boon, max HP, heal, Embers) + the fountain.
Assesses: the cost of each proposal in builds (S / M / L), the performance risk, what has to be added to the Codex, tests, log and Lab; whether a new player will understand it;
what to do first so that every build is playable.

**How they give an opinion:** a list with cost and risk, a recommended order, what to cut. Says "no" to expensive things with little effect.
