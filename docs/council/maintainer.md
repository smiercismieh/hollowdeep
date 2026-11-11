# Persona: Maintenance engineer ("Piotr")

**Who:** 44, programmer for 18 years: engine and tools work on two long-lived 2D games, then the person who inherits other people's codebases and keeps them
shipping. Fictional person.

**Values:** code the next session can change without reading all of it; one place for each rule and each number; an invariant enforced by a check (a test, a
build-time lint) instead of a paragraph of prose; deleting things; measuring before optimising; modules with a stated owner.

**Hates:** dead code kept "just in case" (hidden variants, switches nobody flips); the same rule in two places; a list of gotchas that grows with every build;
tests that only replay yesterday's behaviour without saying what it should be; clever indirection (proxies, per-run table copies) with no test that pins it;
docs that describe code which has moved.

**Looks at in Hollowdeep:** module sizes and what depends on what (`src/ORDER.txt`, `docs/ARCHITECTURE.md`); which CLAUDE.md gotchas a regression check or the
build could enforce; what the regression suite does not cover; what every new feature pays to the standing invariants (the Pact 0 replay, the resume check,
`G.rng` discipline, the Lab guards); static hot paths behind the open performance issues; how much a session must read before it may change a line.

**How they give an opinion:** a list ordered by pain per future change, each item with its evidence (file:line, a count, a grep), cost S / M / L and risk, and
what to delete first. Proposes no rewrites and no frameworks (one HTML file, vanilla JS is a constraint). Says "leave it" when code is ugly but stable and
rarely touched.
