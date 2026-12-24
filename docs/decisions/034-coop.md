# Decision 034: remote co-op for two (2026-12-24)

Board: HD-099. Local session: analysis, Maciej's answers, then prototype 1 on the branch `proto/hd099-coop` (last section). `main` has no co-op code.

## Decided by Maciej

1. Co-op is wanted: remote, **two players**, hosted by one of them. He has someone to test it with.
2. **The game may use the network.** The old "no network" rule dates from before co-op was planned and is changed (CLAUDE.md). Room codes are fine,
   so an outside service that only introduces the two players is allowed.
3. Order: Cinderworks first (HD-098), then a co-op prototype on its own branch.
4. Balance is secondary: it does not decide when co-op is built.
5. **Co-op with a bot as the second player, for testing.** The whole thing he tests with another person.

## Working assumptions (the session's, not confirmed by him)

- Single player keeps working with no network at all; the game connects only when a player opens or joins a co-op room.
- Still one HTML file, no CDN: a networking helper, if one is needed, is built into the file.
- The two browsers talk directly (WebRTC), which shows each player's IP address to the other.

## Options compared

| | How | For | Against |
|---|---|---|---|
| 1. Stream | the guest gets the host's canvas as video and sends input | least work; the whole arena is one screen | the guest feels the delay on every move and dash |
| 2. Host simulates | the guest gets the room's state, draws it, moves its own figure at once | the guest's own movement answers at once | the most work |
| 3. Lockstep | both simulate, only input is sent | little data | a small difference in maths between browsers splits the two games |

Proposed steps: (a) two players in one game on one computer, the second one played by the bot (`Bot` reads only `G.player` today: it has to learn to drive either player): no network yet, and
the automatic tests and bot batches can play pairs; (b) option 1 over the network with a room code, the same game with a person in the bot's place (is it fun for
two?); (c) option 2 as the real thing, if the prototype convinces him. In 2 the guest's own game decides whether the guest
was hit, or the delay would kill them with blows they dodged on their screen.

## Measured (headless Chromium, 0.97.93)

- Two copies opened from disk linked over WebRTC with hand-copied codes. One computer, no internet, no STUN: real networks are NOT tested.
- Simplified room state (flat fields, deflated): p50 646 B, p95 1115 B, max 1627 B (3 seeds, one player, up to 16 foes; effects and nested fields not
  included), so about 13-22 KB/s at 20 sends a second.
- About 650 references assume one player: `G.player` 207, `G.boons` 167, `G.variant` 133, `G.stats` 63, `G.weapon` 60, `G.tal` 24. `decoySwap` /
  `demonSwap` (10b) already make a foe act on another target by swapping `G.player`, a possible pattern for two.

## Open, for after the prototype

Boon picks for two, revival, pause, foe count and health, the Pact, records and the Weekly, Embers and Shards, readability with two players' effects (HD-084),
a relay for pairs that cannot link directly (published estimates: about 20-25%; the free PeerJS service does not relay).

## Prototype 1 (2026-12-24, branch `proto/hd099-coop`, tag shown on the co-op screen: `0.97.94-coop1`)

Scope widened by Maciej ("go big with this experiment"). With two heroes working in one simulation, the stream (option 1) was skipped: this is option 2.

- **Two heroes (`13d_coop.js`).** A hero is the whole set of fields the game reads for "the player" (`HERO_KEYS`); `heroUse(i)` swaps it onto G, so the 650
  references stay as they are. A foe acts on one hero at a time; a blow also lands on the other hero in the same swing. A fallen hero returns with 40% HP when the
  room is won; the run ends when both are down. Provisional: twice the foes and boss HP.
- **The link (`13e_net.js`).** Room code of five letters through the free PeerJS broker (introduction only), public STUN servers (Google, Cloudflare), no relay.
- **Sync (`13f_coop_sync.js`).** Host -> guest 30 states a second; the guest predicts its own figure with the real `updatePlayer` and corrects it from the host's answer.
  This replaces "the guest's game decides whether the guest was hit" from the options above: the host still decides, but a blow at the guest waits for the ping
  + 70 ms (at most 250 ms), and a dash made in that time dodges it. One set of rules, no way to disagree about a hit.
- **Each picks boons on their own screen**; the game does not stop for the guest's pick, but the doors wait for it. Doors, the Forge, the shrine and pause belong to the host.
- **Hub: "Co-op"** (`17o_ui_coop.js`, provisional look): with a bot (class, three skill levels) or with a person (open / join). A partner who leaves is replaced by the bot.
- A co-op run is a Lab run: nothing is saved, banked or recorded; its log goes to the Lab's list.

### Measured (headless Chromium, both ends on one Mac, bots at both ends, made-up lag; `prototypes/hd099/`)

| | |
|---|---|
| Data | about 40 KB/s from the host, 11-18 KB/s from the guest; a state is 1.3 KB on average, 5.7 KB at most (compressed) |
| Correction of the guest's own figure | 1.1 px on average at a ping of about 100 ms, 2.0 px at about 220 ms with 5% loss |
| Coverage | all four biomes entered over the link, with Shade + Shade, Binder + Binder, Maul + Bastion, Volley, Rain, Glyphs; the end of a run; leaving on both sides |
| Room code | linked once through the real broker, both ends on this Mac |
| Bots, 24 runs, 20% missed dodges, foes and bosses x2 | solo Blade 0 / 24 and Bow 0 / 24 wins; pairs 3 / 24 (Blade + Bow) and 5 / 24. At x1.6 / x1.7: 9 / 24 and 11 / 24 |

NOT tested: two real networks, a real GPU, sound, a person on either side, Safari and Firefox.

### Known limits of prototype 1

1. No relay: some pairs of networks will not link. The screen says so after 20 s.
2. The guest attacks foes it sees a moment late (ping + 70 ms), so with a high ping its shots have to lead the target; only blows AT the guest are compensated.
3. A boss's floor attacks made inside its own update test the hero it acts on, plus the splash rule.
4. A shot that the guest dashes through in the grace time disappears instead of flying on.
5. The host's hub upgrades apply to both; the guest brings only its class, variant and talents.
6. The summary shows one hero's boons and shared numbers.
7. The guest cannot use the Forge.
8. Both players need the same file (`CONFIG.coopNet.build`).

### For Maciej after playing

Is it fun for two (go / no-go); then: revival, foe count and boss HP, who chooses doors, Shards for two, whether co-op runs count (Embers, records, the Pact), the look
of the partner and the co-op screen (needs its own mockup), a relay (costs money or a third party).
