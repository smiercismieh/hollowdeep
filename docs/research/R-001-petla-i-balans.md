# R-001: pętla rozgrywki i balans (trudność vs siła buildów), warianty broni

Status: **wynik otrzymany i częściowo zweryfikowany (2026-10-16)**; decyzje Maćka otwarte (sekcja na końcu).
Tryb w Perplexity: Research (głęboki), źródła: Web. Wyniki wklejamy niżej, w sekcji „Wyniki”.

## Zanim wyślesz (lista kontrolna poufności)

- Nic z repo 1:1: bez kodu, bez nazw plików, bez nazw bossów / wrogów / boonów, bez nazwy gry.
- Bez ścieżek, nazwy konta GitHub, e-maila, imion graczy, logów z `playtests/` (zawierają GPU / przeglądarkę).
- Liczby są zaokrąglone i opisowe; to opis problemu, nie eksport danych.
- Nie dołączaj plików, nie łącz konektorów. Zostaw wyłączone: AI data retention (Settings > Preferences) i pamięć (Settings > Memory). Najlepiej w trybie Incognito (wątek wygasa po 24 h: skopiuj wynik od razu).

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a game-design research analyst. I am a hobbyist developer of a real-time 2D action roguelite (run-based, "boon" upgrade picks in the vein of Hades). I need a deeply researched, source-backed report on difficulty tuning and power-curve control. Search mainly in English sources; write the final report in Polish, keeping established game-design terms in English.

MY GAME (abstract description, no further details available)
- Run: 4 biomes x 6 combat rooms, each biome ends with a 3-phase boss. A full run takes about 12-25 minutes for experienced players. Between rooms the player picks a door; the reward type behind each door is visible.
- Three weapons (melee blade, bow, staff), each with a primary attack, a special and a dash. Each weapon has an optional unlockable "variant" that changes rules rather than numbers (a parry/counter variant for the blade; a rapid-fire variant with stuck arrows that can be recalled for the bow; a trap-glyph variant for the staff).
- Upgrades ("boons"): about 25 boons in 5 families, about 7 combo boons that need prerequisites, and about 50 "augments" that modify an owned boon. Rarities Common / Rare / Epic. Attack, special and dash slots hold one boon each (a new boon can replace the owned one, carrying over augments); passives and combos are unlimited. A run typically ends with 12-20 boons. Offers are 3 cards and can include: new boon, upgrade of an owned boon, augment, replacement; rerolls exist.
- Meta-progression: a hub with permanent upgrades bought with currency earned across runs. Carried currency is at risk until banked at shrines; each boss kill multiplies the carried amount.
- Optional difficulty modifiers ("pact", similar to Hades' Heat), unlocked after the first win: independent modifiers with ranks and point costs (more enemy damage, shorter enemy recovery after attacks, bigger waves, elite affixes, reduced healing, scarcer rewards, per-biome time limit, harder boss behaviour). The currency multiplier grows with total points.
- Constraints: no easy mode or hand-holding; players are experienced gamers; ranged threats must be readable and fair; the game might later reach a wider audience; difficulty should come from systems and enemy behaviour, not only from inflating numbers.

OBSERVED PROBLEMS (a few dozen logged runs, mostly one experienced player plus three others; treat as weak evidence)
1. Too easy at base difficulty: the large majority of runs that get past the first boss are won. Total damage taken per run is roughly 80-900 HP (melee highest) against 125-300 max HP plus healing; later biomes and several bosses often deal zero damage. Deaths cluster on the first boss and the final boss; a first-time roguelike player died on the first boss, then won on the second attempt.
2. Snowballing: by the end of a run 12-20 boons are owned and most are upgraded to top rarity, so nearly everything feels overpowered and builds do not form a distinct "loop". Combo boons are taken about 100% of the time (no real choice). Defensive/survivability boons are almost never taken (<5% pick rate). Small-percentage permanent upgrades do not matter.
3. Difficulty modifiers do not bite for a skilled player: modifiers that only change regular rooms (bigger waves, shorter enemy recovery) barely matter because the player takes ~0 damage there; bigger waves even raise currency income (net negative cost). Modifiers that touch bosses (+20% damage, -25% healing) still leave slack. One player won on his first attempt at a high modifier level, faster than at base difficulty.
4. Bosses die too fast (typically 30-60 s, intended 80-120 s), so late-phase mechanics rarely matter; boss difficulty comes almost entirely from learning patterns (early attempts die, later runs take ~0 damage).
5. Meta economy is too fast: all permanent upgrades are bought after about 5 runs, and dying late in a run keeps about 80% of the currency a win would give, so there is little tension.
6. Boon "replace" cards are mostly ignored; players postpone picking a boon for a slot while waiting for the one they want (artificial pacing).
7. Balance simulations use a bot with near-perfect dodging, so its results are optimistic; skill spread between players is large.

RESEARCH QUESTIONS (answer each in its own section)
A. Target difficulty and curves: what clear/win-rate targets, run lengths and difficulty curves (early / mid / late, where deaths concentrate) do successful roguelites use at base difficulty and at higher tiers? Cover at least Hades, Hades II, Dead Cells, Slay the Spire, Monster Train, Risk of Rain 2, Enter the Gungeon, The Binding of Isaac, Vampire Survivors, Returnal, Rogue Legacy 2, Spelunky. Prefer published statistics, developer talks and postmortems.
B. Power budget and snowball control: how do these games bound total player power (slot limits, diminishing returns, caps, rarity inflation control, enemy scaling with build power, scaling per loop)? Which approaches have known failure modes?
C. Meaningful choices: why do defensive options and "automatic-pick" combos die in pick-rate data, and how do games fix it? Cover rarity systems, offer generation (weighting, pity / bad-luck protection), slot/replace mechanics, trade-off cards (cost + benefit), synergy design. Which pick-rate / win-rate / offered-vs-taken metrics reliably detect dead options?
D. Difficulty modifier systems (Heat, Ascension, Hell tiers, Monsoon, Boss Stem Cells, hard modes): what makes a modifier cost the player something real versus cosmetic? How do designers keep modifiers relevant for experts, avoid modifiers that increase rewards faster than risk, and tune modifiers that affect only rooms versus bosses? Known community complaints and later patches.
E. Boss tuning: target time-to-kill, damage-window design, "learn the pattern" difficulty vs DPS-race difficulty, HP scaling with build power, enrage / phase pacing, how fast should a boss die relative to a strong build? Evidence from developer talks and community balance discussions.
F. Meta-progression and death cost: how fast should permanent upgrades be bought, how is payout shaped between early death, late death and win, how do games keep tension when currency is mostly safe, and what are known pitfalls (power creep from meta, trivialising early content)?
G. Skill spread: how do roguelites serve both very experienced and first-time players without an easy mode (tiered modifiers, optional assists, adaptive difficulty)? Summarise academic work on dynamic difficulty adjustment and flow in action games, and how roguelite developers actually handle it. Note what players dislike (rubber-banding).
H. Weapon / class variants: design principles for variants that change rules, not numbers (examples: Hades weapon aspects, Dead Cells weapons, Risk of Rain 2 alternate skills, Gungeon, Hades II). How do designers balance asymmetric variants with different skill ceilings, avoid one dominant pick, unlock/gate them, and communicate them? Specific archetype analysis for: counter-attack/parry melee, rapid-fire projectile with recallable stuck projectiles, trap/area-denial caster.
I. Methodology: how do small teams balance with very small playtest samples and bot simulations (bot-bias correction, minimal sample sizes, telemetry metrics, statistical pitfalls, human-skill modelling for bots, how to estimate difficulty for a skill distribution rather than one player)? Include any published tooling or approaches (e.g. public run datasets for Slay the Spire).
J. Premise check: where might my own diagnosis be wrong or biased (small sample, one expert player, bot optimism, survivorship, confusing "too easy" with "learned"), and what alternative explanations should I test before changing anything?

EVIDENCE REQUIREMENTS
- Tag every substantive claim: [Hard data] / [Developer statement] / [Community consensus] / [Single opinion] / [Your inference]. Give URL and date for each source.
- Prefer primary sources: GDC and other developer talks, dev blogs, postmortems, patch notes, interviews, published datasets, academic papers. Say when you only found forum or blog-level material.
- Do not invent numbers. If a figure is not publicly available, write "not found". Flag conflicting sources instead of averaging them.
- No generic advice that is not tied to a source or clearly marked as your inference.

OUTPUT FORMAT
1. Executive summary (max 200 words): the 5-7 most decision-relevant findings, each with a confidence level.
2. One section per question A-J: what is established, what is contested, an evidence table (source | claim | evidence type | date), and the implication for my game stated as options with trade-offs, not a single verdict.
3. Comparison table of the games in A (run length, target clear rate, power-control mechanism, modifier system, meta pacing).
4. Decision menu: 6-10 concrete candidate interventions. For each: what it changes, which observed problem(s) 1-7 it addresses, examples from other games, known failure modes, implementation cost (S/M/L), reversibility.
5. Open questions the research could not answer, and what playtest data I would need to answer them.
6. Source list.
No code. No flattery. Be dense; up to about 5000 words, and mark clearly where you cut anything.
```

## Wyniki

Źródło: PDF od Maćka („Strojenie trudności i power curve w 2D action roguelite”, 33 s., ok. 5 200 słów), Perplexity Research, 2026-10-16; model nie podany (Maciej: możliwe, że wybrano inny model niż domyślny; niepewne). PDF nie jest w Projekcie ani w repo. Bibliografia ma 613 pozycji, ale w treści użyto ok. 33.

### Streszczenie raportu (skrócone, bez oceny)

- **A (cele trudności):** brak publicznych celów win rate, długości runu i TTK bossa dla 12 gier; Supergiant nie publikuje liczb. Zalecenie: własne cele osobno dla kohort (nowy / po 1. wygranej / ekspert). Opcje: A1 base jako nauka, A2 base dla doświadczonych, A3 umiarkowany base + agresywny Pakt.
- **B (budżet mocy):** sloty, prerequisites, opportunity cost, malejące zwroty, „power bands” na biom. Ostrzeżenia: rarity inflation, additive abundance, lock-in (pierwszy Forge w Dead Cells), time scaling (Risk of Rain 2).
- **C (wybory):** defensywa przegrywa, bo ofensywa poprawia też safety, TTK i ekonomię; combo to auto-pick, bo koszt alternatywny ≈ 0. Metryki: offered, take rate when offered, take-vs-skip, conditional take rate, replacement acceptance.
- **D (modyfikatory):** realny koszt = zabiera zasób ograniczający wygraną (HP / leczenie, bezpieczne okna DPS, pozycja, margines błędu). Pomysły: rozdział Room / Guardian threat, empiryczna wycena punktów, reward-neutral extra waves, rangi oparte na zachowaniu wrogów.
- **E (bossowie):** brak publicznych TTK. Pomysły: budżet okien obrażeń, soft enrage przestrzenny, HP floor na fazę, cel „mocny build skraca bossa, ale nie pomija ostatniej fazy”.
- **F (meta):** trzy opcje (głównie horizontal / ograniczona vertical / vertical skontrowana tiers); modele kosztu śmierci (bank principal, 50–70% wartości wygranej, koszt bankowania).
- **G (rozrzut umiejętności):** jawna drabina presetów zamiast ukrytego DDA; rekomendacja presetu po runie.
- **H (warianty):** zasady (outcome envelope, nowy stan porażki, mastery gate) i tabela kosztów / telemetrii dla parry, łuku z przywołaniem i kostura z pułapkami.
- **I (metodologia):** macierz person bota, kalibracja na śladach człowieka, paired seeds, sequential testing, schemat zdarzeń. Marginesy błędu: ±18 / ±10 / ±5 pp dla 30 / 100 / 400 runów.
- **J (kontrola założeń):** expert anchoring, survivorship (boss 1 jako filtr), „nauczone ≠ łatwe”, przyczynowość defensywy; 8 testów rozstrzygających.
- **Menu:** 10 interwencji (limit passives / combo, budżet rarity, combo jako transformacja, podłoga zagrożenia w pokojach, podział Pactu na pokoje i bossów, extra waves bez waluty, budżet faz bossa, spowolnienie vertical meta, premia za wymianę, zestaw person bota) oraz 10 pytań otwartych.

### Wnioski sesji (weryfikacja, 2026-10-16)

**Jakość dowodów.** Z 51 tagów dowodowych 24 to „Your inference” (47%), 15 „Hard data” (w tym 2 to stwierdzenia braku danych, a kilka to strony wiki o mechanikach gier: fakt o grze, nie o intencji balansu), 6 „Developer statement”, 4 „Academic”, 2 „Community consensus”. Pytania A (cele), E (TTK bossa) i H (warianty) nie mają źródeł dla sedna: albo „not found”, albo wnioskowanie. „Wysoka pewność” diagnozy „brak presji w pokojach, kumulacja mocy” to odbicie tego, co zawierał prompt (0 obrażeń w późnych biomach, 12–20 boonów), nie niezależne potwierdzenie.

**Sprawdzone źródła.**

| Twierdzenie raportu | Wynik | Uwagi |
|---|---|---|
| Slay the Spire: 77 mln runów, próbka 20 tys. (FDG 2025) | potwierdzone | Praca o entropii ścieżek (Bazzaz, Cooper); 20 tys. to losowa próbka runów Ironclad z Ascension; nie ustala celu trudności. Dat 2018–2020 nie potwierdziłem. |
| Rovio / CHI PLAY 2021: 95 266 graczy, 168 poziomów | potwierdzone | To match-3 mobilny; średnia z runów AI najlepiej przewiduje pass rate. Przeniesienie na action roguelite niepewne. |
| Deep Player Behavior Modeling: 213 graczy, 6 miesięcy | potwierdzone | To Aion (MMORPG), walka 1 na 1; trafność top-1 61.3%. Teza „superhuman bot nie reprezentuje populacji” jest w pracy. |
| DDA, 5 metod, brak różnic w motywacji i flow | potwierdzone, ale słabe | Pong exergame, 50 osób, **10 na grupę**. Brak istotnych różnic przy takim n to brak dowodu, nie dowód równości. Raport nie podaje n. |
| Hades II: priorytet brakujących Core Boonów w ofercie; Sacrifice daje +1 rarity | potwierdzone | Źródło to fanowska wiki (game-vault), nie Supergiant. Rdzeń: Attack, Special, Cast, Sprint, Mana Recovery. Sacrifice zastępuje boon w slocie, nowy dostaje +1 rarity (max Heroic). |
| Wywiad Supergiant 2026, Forge w Dead Cells (PC Gamer 2018), „community consensus” z Reddita i Spire Codex | niesprawdzone | Spire Codex to strona metodologii, nie dowód na tezę o „łatwym base dla ekspertów”. |
| Marginesy ±18 / ±10 / ±5 pp | arytmetyka zgodna | Zakładają niezależne próby. Nasze runy to głównie jeden gracz, więc efektywne n to liczba graczy (ok. 4). |

**Co raport proponuje, a w grze już jest lub zostało odrzucone** (raport nie znał stanu gry):
- extra waves bez waluty: zrobione w 0.97.40 (dodatkowi wrogowie Horde nic nie dają, wrogowie ×0.6 Emberów); mnożnik Paktu 0.10 → 0.05 w 0.97.42;
- budżet rarity: 0.97.22 / 0.97.24 (ulepszenie tylko Common → Rare, Epic 15% i nigdy z uzupełnienia);
- wymiana przenosi augmenty i rarity: 0.97.16;
- HP floor na fazę: próbowane w 0.97.02 i odrzucone przez Maćka (nadmiar rzędu kilku %); realnym problemem jest czas fazy (ok. 15 s), nie overflow;
- Pakt już ma osobne modyfikatory bossów (Wrathful Lords, Hard Hits); wniosek „modyfikatory pokojów nie kosztują” był już w analizie logu 0.97.39 (PLAYTESTS).

**Mój błąd w prompcie.** Opisałem Horde i ekonomię według logu 0.97.39 jako stan bieżący, a 0.97.40 i 0.97.42 już to zmieniły. Raport oparł się więc na nieaktualnym opisie (problem 3 częściowo, problem 5 częściowo). Prompt był też za szeroki: 10 pytań w jednym zleceniu dało płytkie źródła per pytanie.

**Co z raportu jest użyteczne dla Hollowdeep** (kolejność wg wartości):
1. Brak zewnętrznych liczb docelowych: cel win rate per kohorta musi zdefiniować Maciej; research tego nie rozstrzygnie.
2. Kształt krzywej, nie poziom: STATUS już mówi, że trudność spada z biomem, a wszystkie śmierci są w krypcie; pasuje do „survivorship / boss 1 jako filtr”. Kierunek: podłoga zagrożenia w biomach 2–4 i budżet mocy na biom, a nie „podnieść trudność wszędzie”.
3. Test combo A/B (combo zajmuje pojemność vs unlimited, te same seedy ofert): tani, offline w `tools/offersim.js`, nie zmienia gry.
4. Bot: raport zakłada „perfekcyjny bot = górna granica DPS”. Nasz bot gra 1.5–2× wolniej niż Maciej (STATUS), więc nie jest ani górną granicą, ani proxy człowieka. Persony powinny osobno zmieniać błąd uników i skuteczność ofensywy.
5. Premia +1 rarity za wymianę (Hades II) jest sprzeczna z walką z inflacją rarity; jeśli w ogóle, to raczej unikalny augment.

### Do decyzji Maćka

- D1: docelowy odsetek wygranych na poziomie bazowym dla kohort (nowy / po 1. wygranej / ekspert). Bez tego „za łatwo” jest nieostre.
- D2: czy robimy offline test combo A/B w `offersim.js` (bez zmiany gry).
- D3: czy budujemy zestaw person bota (koszt L) przed dalszym strojeniem liczb.
- D4: następne zlecenia, każde z 3–4 pytaniami i stanem gry na wersję X (patrz RESEARCH.md): R-004 (bossowie: TTK, okna obrażeń), osobno pytania G + I (DDA, metodologia, tryb Academic).


### Odpowiedzi Maćka (2026-10-16, wieczór)

- **D1 (WYCOFANE o 21:28, patrz niżej). Cel: progresja, nie jedna liczba.** Nowy gracz ok. **10%**, po 1. wygranej ok. **25%**, ekspert ok. **50–60%**. Zapisane jako projekt celu; poniżej niedoprecyzowane punkty (patrz „Uwagi sesji do D1”).
- **D2. Tak.** Offline test combo A/B w `tools/offersim.js` bez zmiany gry; Maciej chce lepszego narzędzia do symulacji do balansowania całej gry.
- **D3. Pytanie Maćka:** czy wyklucza się z D2, czy jest komplementarne? Odpowiedź sesji: **komplementarne** (patrz niżej).
- **D4. Tak.** Kolejne zlecenia: R-004 (projekt bossów) i R-009 (boty o zmiennej umiejętności, estymacja przy małej próbie, cele per kohorta, DDA). Prompty gotowe, wyniki zapisujemy po otrzymaniu.

### Uwagi sesji do D1 (do doprecyzowania przez Maćka)

1. **Na jakim poziomie Paktu i w jakim stanie huba mają obowiązywać te liczby?** Dziś: kolega (pierwszy roguelike) wygrywa za drugim podejściem na świeżym save (0.97.20, przed zaostrzeniem w 0.97.22), a Maciej wygrywa każdą bronią bez ulepszeń (LOOP_PLAN, 0.97.23: „znacznie trudniej, ale da się przejść”); Michał wygrał Pakt 8 w pierwszym podejściu (#104). Obserwowane wartości są więc dużo wyższe niż cele 10% / 25% / 50–60% (jeśli dotyczą Pactu 0), albo cele dotyczą innych poziomów Paktu niż 0. To zmienia skalę strojenia o rząd wielkości, więc to punkt nr 1.
2. **Kohorta po liczbie wygranych:** gdzie jest granica „po 1 wygranej” i „ekspert” (np. 1–4 wygrane i 5 lub więcej)? Win rate kohorty liczony po liczbie wygranych jest obciążony selekcją (gracze, którzy dużo przegrywają, odpadają z próby), jak w StS.
3. **Co jest mierzone:** odsetek wygranych w pierwszych N runach kohorty, odsetek wszystkich runów kohorty, czy odsetek graczy, którzy wygrali w K runach? Dla „nowy gracz 10%” przy runach ok. 15–20 min oznacza to ok. 10 runów (ok. 2,5–3 godz.) do pierwszej wygranej; to decyzja produktowa, nie błąd.
4. **Moc meta (hub):** nowy gracz ma 0 ulepszeń, ekspert ma wykupiony hub, więc „umiejętność” i „moc meta” są pomieszane. Trzeba ustalić, czy cel to ten sam hub dla wszystkich kohort, czy realny stan każdej.
5. **Mierzalność:** przy ok. 4 graczach różnica między 10% a 25% jest nierozróżnialna bez wielu runów (efektywne n = liczba graczy, nie runów). Boty są jedyną drogą do estymacji; stąd wniosek o D3.

### D3 a D2: komplementarne, nie wykluczające się

- **D2** to wąski, tani test na symulatorze ofert (`offersim.js`: sam wybór boonów i rzadkość, bez walki). Nie potrzebuje person ani celów z D1.
- **D3** (persony bota, koszt L) to to, co daje „lepsze narzędzie do symulacji” w sensie walki: bot o parametrach umiejętności (błąd uników, skuteczność ofensywy, jakość wyborów kart) przybliżający kohorty z D1. Bot dziś gra 1,5–2x wolniej niż Maciej i unika niemal idealnie (STATUS), nie paruje, w Kuźni kupuje w stałej kolejności (#100), więc jego wyniki z wariantami i Kuźnią są orientacyjne.
- **Kolejność:** D2 teraz (niezależne, tanie), D1 doprecyzować (punkty 1–4), potem D3 w wersji etapowej: najpierw dwa parametry (błąd uników, uptime obrażeń) skalibrowane do logów Maćka (ekspert) i kolegi (nowy), a dopiero potem reszta. Granica: kalibracja persony „nowy gracz” opiera się na n rzędu 1–2 osób, więc wynik będzie przybliżeniem, nie pomiarem.
- **Zysk uboczny (D9):** gdy persony działają, wagę każdego modyfikatora Paktu można oszacować jako spadek win rate na punkt dla każdej persony, zamiast zgadywać.


### Odpowiedzi Maćka (2026-10-16, 21:28): D1 przeformułowane

- **D1: liczby 10% / 25% / 50–60% wycofane.** Maciej: „rzuciłem losowe liczby, nie wiem jaki chciałbym mieć winrate”. Nie są celem i nie wolno ich cytować jako decyzji. Wcześniejszy wpis D1 (wieczór) zostaje tylko jako historia.
- **Zasady jakościowe (decyzja Maćka):**
  1. Odsetek wygranych ma rosnąć z poziomem wtajemniczenia w grę.
  2. Gra nie ma być niegrywalnie trudna.
  3. Na początku mechaniki, nawet unikanie dashem, mają być wyzwaniem, ale z w miarę przyjaznym learning curve.
  4. Później trudność mają dawać Pakty, które mają też wnosić różnorodność rozgrywki.
- **D2: tak, jeśli tani, w osobnym czacie.** Koszt oceniamy na początku tamtego czatu, po przeczytaniu `tools/offersim.js` i stanu gry 0.97.53. Brief niżej.
- **D3: do roadmapy jako rzecz do zrobienia, bez terminu** („prędzej czy później”, bo to bardzo przydatne narzędzie). Wpis niżej.

### Uwagi sesji do nowego D1 (krytycznie, z oznaczeniem pewności)

1. **Zasada 3 nie zgadza się z obserwacjami.** Kolega (pierwszy roguelike) wygrał za drugim podejściem na świeżym save (0.97.20, przed zaostrzeniem w 0.97.22), Maciej wygrywa każdą bronią bez ulepszeń, Michał wygrał Pakt 8 w pierwszym podejściu (#104). Czyli „początek ma być wyzwaniem” w żadnej z tych prób nie zadziałał. Pewność: niska. To 3–4 osoby, pojedyncze próby, część sprzed zmian w 0.97.22. Nie jest to dowód, że dziś jest za łatwo, tylko że nie mamy żadnych danych, które potwierdzałyby zasadę 3.
2. **Zasada 4 opiera się na wagach, których nikt nie sprawdził.** Pakt ma być głównym źródłem trudności i różnorodności, a wagi modyfikatorów są zgadnięte (D9). Pakt jest też opcjonalny: o tym, jak trudno jest ekspertowi, decyduje poziom Paktu, który sam wybierze. „Win rate rośnie z doświadczeniem” ma więc sens tylko przy ustalonym poziomie Paktu.
3. **Propozycja sesji (nie decyzja):** zamiast jednej liczby na kohortę opisać docelowy **kształt krzywej**: win rate jako funkcja poziomu Paktu, osobno dla kohort. Przykładowe pytania, na które taka krzywa odpowiada: na jakim poziomie Paktu ekspert zaczyna przegrywać co drugi run, czy nowy gracz bez Paktu wygrywa w rozsądnej liczbie prób, czy różne kombinacje Paktu dają różne style gry (różnorodność da się wtedy mierzyć jako rozrzut win rate między kombinacjami przy tej samej łącznej liczbie punktów). Liczby wpisujemy dopiero z symulacji (D3) i własnych logów.
4. **Brak zewnętrznych punktów odniesienia:** R-001b i R-009 dwukrotnie nie znalazły publicznych celów win rate per kohorta. Pewność: średnia (brak w otwartych źródłach, nie dowód, że nie istnieją).
5. **Pomiar:** przy ok. 4 graczach (efektywne n = liczba graczy) i minimach z literatury (10+ klastrów, R-009) win rate per kohorta nie jest dziś mierzalny na ludziach. Patrz D10 w R-009.

### Wpis do roadmapy (do wklejenia do `docs/STATUS.md`, sekcja Backlog)

Dokumenty w Projekcie kończą się na 0.97.47, Maciej gra w 0.97.53, a źródłem prawdy jest repo `main`. Dlatego tej sesji nie nadpisuję STATUS.md w Projekcie; wpis ma dopisać sesja, która pracuje na repo (np. czat D2, razem ze swoim buildem):

```
### Narzędzia symulacji i cele trudności (decyzje Maćka, 2026-10-16)

- D1 (zasady, bez liczb): odsetek wygranych ma rosnąć z wtajemniczeniem gracza; gra nie ma być niegrywalnie trudna; na początku mechaniki i unikanie dashem mają być wyzwaniem przy przyjaznym learning curve; później trudność i różnorodność mają dawać Pakty. Liczbowych celów win rate nie ma (wcześniejsze 10 / 25 / 50–60% wycofane). Szczegóły: research/R-001.
- D2 (do zrobienia, osobny czat, jeśli tani): offline test combo A/B w tools/offersim.js (te same seedy ofert), bez zmiany gry.
- D3 (do zrobienia, bez terminu, koszt L): persony bota o parametrach umiejętności. Etapy: (1) dwa parametry, błąd uników i uptime obrażeń, kandydat na trzeci: opóźnienie reakcji na telegraf; (2) kalibracja do logów (ekspert = Maciej, nowy gracz = kolega, n = 1–2, wynik orientacyjny); (3) waga każdego modyfikatora Paktu jako spadek win rate na punkt per persona (dziś wagi są zgadnięte); (4) krzywe win rate względem poziomu Paktu per persona jako podstawa przyszłych celów. Ograniczenia: bot gra 1,5–2× wolniej niż Maciej, unika niemal idealnie, nie paruje, w Kuźni kupuje w stałej kolejności (#100).
```

### Brief dla czatu D2 (do wklejenia jako pierwsza wiadomość)

```
Zadanie (decyzja Maćka 2026-10-16, D2 z research/R-001): offline test combo A/B w tools/offersim.js. Porównujemy dwa warianty zasad dla boonów łączonych (combo): combo zajmuje pojemność vs unlimited, na tych samych seedach ofert. Bez zmiany rozgrywki.
Najpierw: CLAUDE.md, docs/STATUS.md, git fetch (gra jest w 0.97.53 lub nowszej). Przeczytaj tools/offersim.js i docs/research/R-001 (sekcja „Wnioski sesji”, pkt 3).
Na początku napisz mi: (1) co dokładnie w kodzie oznacza „combo zajmuje pojemność” i „unlimited”, (2) jakie metryki wyjściowe proponujesz, (3) ile seedów i jak oszacujesz niepewność, (4) szacunek kosztu. Jeśli to więcej niż jedna sesja, zatrzymaj się i zapytaj, bo zgoda była warunkowa („jeśli tani”).
Wynik to raport z liczbami i ograniczeniami (offersim nie ma walki, więc nie mierzy siły buildu w walce). Decyzje o balansie zostają przy mnie.
Przy okazji dopisz do docs/STATUS.md (Backlog) wpis „Narzędzia symulacji i cele trudności” z R-001 (sekcja „Wpis do roadmapy”).
```

### D2 result (2026-10-17, English)

Done offline in `tools/offersim.js`: `research/R-001-D2-combo-capacity.md`. Combos are taken 62% of the time when shown (logs, 84 of 135), not ~100%; counting combos against a shared limit K = 8 cuts combo picks only if the player values the cost (58% → 37%) and mostly lowers build power (−12%) and variety. The roadmap entry above was added to `docs/STATUS.md` (Backlog) in English.
