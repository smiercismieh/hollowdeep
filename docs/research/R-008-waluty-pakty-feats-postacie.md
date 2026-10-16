# R-008: waluty, Pakty (katalog modyfikatorów), osiągnięcia („feats”), postacie / klasy

Status: **prompt gotowy, nie wysłany** (2026-10-16). Typ: katalog i inspiracje (retrieval-only), nie ocena balansu.
Tryb w Perplexity: Research, źródła Web, model domyślny (zapisz, jaki użyto).

## Stan Hollowdeep w tych obszarach (wewnętrzne, NIE wklejać do Perplexity)

Z STATUS, LOOP_PLAN, KNOWN_ISSUES (stan na 0.97.47):

- **Waluty.** Embery: waluta meta, niesiona przez run i zagrożona do zabankowania w kapliczce w Threshold; każdy boss mnoży niesione, śmierć lub porzucenie zostawia połowę; mnożnik rośnie z poziomem Paktu (0.05 na punkt od 0.97.42). Odłamki: waluta tylko na jeden run, wydawana w Kuźni w każdym Threshold (3 oferty z 6), niewydane przepadają. W KNOWN_ISSUES: po wykupieniu huba Embery nie mają zlewu; późna śmierć daje ok. 80% wygranej (log 0.97.39, przed zmianami ekonomii 0.97.40–0.97.42).
- **Pakt.** 8 modyfikatorów z rangami i punktami, rekord osobno na broń i wariant; Wrathful Lords III to „echo” ataku innego bossa.
- **„Feats” (korekta 2026-10-16: istnieją od wersji po 0.97.47, patrz „Odpowiedzi Maćka”; ten opis stanu jest sprzed nich).** Najbliższe odpowiedniki w 0.97.47: siatka celów (0.97.34, decyzja 004: wiersze = bronie i warianty, kolumny = poziomy Paktu 0 / 4 / 8 / …, zapalona komórka = wygrana na tym poziomie; **nie daje nagród, świadomie bez mocy**, progi zgadnięte, KNOWN_ISSUES #97), linia „Next goal” w hubie (0.97.37), znacznik ✦ po pierwszej wygranej wariantem, oznaczenie bossa „untouched” na karcie wyniku (0.97.33). Trofeum lub znak za wygraną z Lords III jest oznaczone DO DECYZJI (#95).
- **Postacie / klasy: nie ma.** Pomysł Maćka (LOOP_PLAN, decyzja 3): klasa niezależna od broni, własny moveset, skille i statystyki bazowe, nie każda klasa z każdą bronią. Odłożone, bo mnoży balans i grafikę przy niezbalansowanych broniach; zamiast tego powstały warianty broni. W „Na później”: czwarta broń tylko z nowym „czasownikiem”.
- Ograniczenia: gra w przeglądarce, jedna osoba, tygodniowy wspólny run ze znajomymi, bez trybu łatwego; projektowana tak, jakby mogła kiedyś trafić do szerszej publiczności.

Uwaga: to jest research na inspiracje mechanik. Nazwy, postacie i rozwiązania nie są kopiowane (zasada oryginalnego IP z CLAUDE.md).

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a research assistant doing SOURCE RETRIEVAL AND CATALOGUING ONLY. Do not give design advice, recommendations or conclusions. I will draw conclusions myself. Search in English; write the report in Polish, but keep quotes and system names in their original language.

CONTEXT (only so you judge relevance)
I develop a real-time 2D action roguelite for a desktop browser (single player, plus a shared weekly seeded run for friends; no easy mode). Current state: one permanent currency earned during a run, at risk until banked at checkpoints, multiplied by boss kills and by the chosen difficulty level, spent on permanent upgrades that are all bought after a handful of wins (no sink afterwards); one run-only currency spent at a smith between biomes; optional modular difficulty modifiers with ranks and point costs, with a record per weapon; a grid of "goals" (weapon x difficulty level) that gives recognition but no rewards; three weapons with one rule-changing variant each; no playable characters or classes yet (an idea exists for a class independent of weapon, with its own skills and base stats).

QUESTIONS (max 8 games each; if you cover fewer, say so)
1. CURRENCIES. For Hades, Hades II, Dead Cells, Rogue Legacy 2, Slay the Spire, Risk of Rain 2, Vampire Survivors, Brotato: list every currency as a table row: Game | Currency | Persists across runs? | Main sources | Main sinks | At-risk / banking / loss-on-death rules | Source. Then: what remains to spend currency on after the main permanent upgrades are bought (cosmetics, prestige or reset, wagers, content unlocks, tiered costs)? Include developer statements explaining WHY the currency system is built that way (verbatim quote, max 25 words) and documented player complaints (inflation, grind, "nothing left to buy"), tagged [Community].
2. DIFFICULTY-MODIFIER CATALOGUE. For Hades (Heat / Pact of Punishment), Hades II (Vows / Fear), Dead Cells (Boss Stem Cells), Risk of Rain 2 (difficulty levels and artifacts), Slay the Spire (Ascension), Monster Train (Covenant), The Binding of Isaac (hard mode or equivalents): list every modifier as a row: Game | Modifier | What it changes (1 sentence) | Resource it taxes [HP/healing | time | rewards/economy | information/UI | build options | positioning/space | enemy behaviour (new attacks) | boss behaviour | other] | Ranks/cost | Source. Then list which modifiers players describe as the most interesting and the most annoying, tagged [Community].
3. ACHIEVEMENT AND CHALLENGE SYSTEMS ("feats"). How do roguelites use optional challenge objectives? Cover Hades (Prophecies, Bounties), Hades II (the equivalent systems), The Binding of Isaac (completion marks), Risk of Rain 2 (challenges that unlock items), Dead Cells, Slay the Spire (Ascension, Daily Climb, Custom Mode), Spelunky 2 (daily challenge), Vampire Survivors (achievements unlocking content). Table: Game | System name | What the player must do | Reward type [recognition only: title/trophy/cosmetic | content unlock | power] | Gating | Source. Then: documented problems (tedious, grindy, forced, spoils variety), tagged [Community], and any developer statement on why rewards are or are not power.
4. CHARACTER AND CLASS DESIGN. How do roguelites define playable characters? Cover Hades / Hades II (weapons and aspects, no classes), Dead Cells, Risk of Rain 2 (survivors with 4 skills and alternate skills), Enter the Gungeon, The Binding of Isaac, Rogue Legacy 2 (classes), Brotato (characters x weapons), Gunfire Reborn, Vampire Survivors. Table: Game | Character/class example | What makes it distinct (stats, skills, passives, starting kit) | Relation to weapon [fixed / chosen / restricted set] | Unlock method | Source. Then: developer statements about balancing asymmetric characters, about restricting which weapons a character can use, and about how many characters a game launched with.

RULES FOR EVERY ENTRY
- Allowed sources: official sources, developer talks, interviews, patch notes (preferred); wikis are allowed ONLY for factual catalogue rows and must be tagged [Wiki]. Design rationale and quotes must come from developers; if you only have a third party, tag [Third-party paraphrase]. Community opinions tagged [Community] with a link.
- Every quote must really be at the URL; if you cannot find the passage, leave the entry out. Add date to each entry.
- Max 12 entries per question. After each question list the sources you opened that contained nothing relevant. Write "not found" instead of filling gaps.
- No summary, no recommendations, no "implications for my game". At the end add only a count of entries by source tag and a list of sources you could not open.
```

## Wyniki

Otrzymane 2026-10-16. Tryb Research (Perplexity), źródła Web, **model nieznany** (w trybie Research nie ma wyboru modelu i raport go nie podaje). PDF 23 str., ok. 53 źródła cytowane w tekście, 203 pozycje w bibliografii. Sam PDF leży tylko w sesji, nie w repo ani w Projekcie; tu jest jego streszczenie i weryfikacja.

Raport sam zastrzega, że jest częściowy: mój prompt kazał wypisać „every currency / every modifier” przy limicie 12 wpisów (sprzeczność po mojej stronie), więc to **nie jest pełny katalog**. Dużo luk jest uczciwie oznaczonych „not found”, bez zgadywania.

### Zawartość (skrót)

**1. Waluty** (7 z 8 gier; Rogue Legacy 2: nie znaleziono). Twarde fakty z wiki:
- Dead Cells: Cells nie przechodzą po śmierci, wydaje się je w przejściach między biomami u Collectora; Blueprint przepada, jeśli nie został dostarczony; stroje to dodatkowy sink Cells.
- Slay the Spire: tylko Gold w runie, brak trwałej waluty (źródło słabe, patrz niżej).
- Brotato: Materials tylko na run. Vampire Survivors: Gold trwały, sink powtarzalny to Golden Eggs.
- Hades II: Bones, Ash, Psyche, Nightmare (źródła, sinki, brak udokumentowanych reguł utraty po śmierci).
- Wypowiedzi twórców o inflacji, sinkach końcowych, „nothing left to buy”: **nie znaleziono dla żadnej gry**. Jedyny cytat (Hades patch 032) dotyczy losowości nagród z bounty, nie ekonomii.
- Skargi [Community]: dwie, obie o Vampire Survivors (po 100% osiągnięć zostaje samonapędzający się grind Gold i Golden Eggs; kolejne paczki osiągnięć jako powtarzanie czynności).

**2. Modyfikatory trudności.** 12 wpisów: 8 z 15 warunków Pact of Punishment (Hades) **bez rang i kosztów** („wielorangowy, not found”), 2 Vowy Hades II (w raporcie pod złymi lub niejasnymi nazwami: „Vow of Blood” = w rzeczywistości Vow of Pain, 20% / 60% / 100% obrażeń; „vow zwiększający prędkość” = Vow of Frenzy, 20% / 40%), BSC 1–4 i BSC 5 / Malaise w Dead Cells. Risk of Rain 2, Slay the Spire, Isaac: nic. Monster Train tylko jako opinia ([Community]: Calcified Ember „most annoying”). Wniosek: pytanie o katalog nie zostało zrealizowane poza Hadesem i Dead Cells.

**3. Systemy wyzwań („feats”).** 12 systemów, pełne 8 gier. Typy nagród:
- Samo uznanie: Dead Cells flawless boss (strój kosmetyczny, wymaga wyłączonych Aspects), Slay the Spire Daily Climb (leaderboard), Spelunky Daily Challenge (leaderboard).
- Odblokowanie treści: Isaac Completion Marks, Risk of Rain 2 Challenges, Vampire Survivors Achievements, Dead Cells Blueprints.
- Moc lub zasoby mocy: Hades Prophecies / Bounties, Hades II Testaments (Nightmare do Aspectów).
- Skargi [Community] (4 wątki): grind Completion Marks na trudnych postaciach, Risk of Rain 2 unlocki zależne od seeda Prismatic Trial i „miesięcy czekania”, Vampire Survivors powtarzanie czynności konkretną postacią na konkretnej mapie.
- Twórcy: Vampire Survivors „achievements tied to unlocks” (kontekst niżej); wypowiedzi, dlaczego nagrody są lub nie są mocą: **nie znaleziono** dla pozostałych gier.

**4. Postacie / klasy.** 8 wierszy: Hades (Zagreus + Aspect), Risk of Rain 2 (Commando: 4 sloty, alternatywne zdolności), Enter the Gungeon, Isaac, Rogue Legacy 2 (Barbarian), Brotato (Knight: ograniczony zestaw broni), Gunfire Reborn, Vampire Survivors. Pominięte: Hades II i Dead Cells (limit 8 gier przy 10 na liście w prompcie). Twórcy: Rogue Legacy 2 mówi o wielokrotnych przebudowach klas i o tym, że doprowadzenie wszystkich 15 klas do dobrego stanu było bliskie niemożliwemu (**cytat niezweryfikowany**, YouTube). Liczba postaci na premierę: brak potwierdzonych danych.

### Wnioski sesji

**Weryfikacja próbki** (otwarto 6 źródeł cytowanych w tekście + 2 z bibliografii; Reddit, GameRant i Isaac na fandom zablokowane lub niedostępne):

| Twierdzenie | Wynik |
|---|---|
| Vampire Survivors: cytat „Achievement completion will not be prioritised…” | ✓ słowo w słowo, ale pochodzi z odpowiedzi w FAQ o tym, że DLC psuje 100% osiągnięć („In the meantime…”), data ogłoszenia 2023-04-13 (v1.4.0); raport podał 2026-03-03, czyli datę edycji wiki. To stanowisko tymczasowe, nie zasada designu. |
| Hades patch 032: „Bounty rewards are no longer random…” | ✓ dokładnie; strona podaje 3 grudnia 2019 (raport: 2 grudnia). Cytat nie dotyczy ekonomii ani sinków. |
| Spelunky Daily Challenge: „One chance... each day…” | ✓ tekst jest na spelunkyworld.com, strona mówi o jednej próbie dziennie (raport zapisał w tabeli „ograniczenie prób: not found”). To hasło marketingowe, nie uzasadnienie designu; **nie potwierdziłem, czy strona dotyczy Spelunky 2, czy pierwszej części**. |
| Brotato Knight: +3 Armor, ataki melee skalowane z Armor, brak ranged, tylko tier 2+, odblokowanie „Win a run in Danger 4” | ✓ zgodne z wiki (ostatnia edycja 2024-11-05, wartości mogły się zmienić). |
| Dead Cells BSC: wyższy tier, gęstość, różnorodność, mniej leczenia; BSC 5 po pokonaniu The Giant na 4 BSC; Malaise przy 5 | ✓ zgodne z wiki. Dodatkowa informacja z wiki: Malaise na 4 BSC zostało usunięte w patchu 2.3. |
| Hades II „Vow of Blood” (+20% rank 1, +100% rank 3) | **✗ nazwa nie istnieje.** Wartości 20% / 60% / 100% należą do **Vow of Pain** (5 Fear). Wartości 20% / 40% szybkości należą do **Vow of Frenzy**. Źródło [17] to artykuł trendowy z oreate.ai (stopka „Oreate AI”, autor „Social Media Trends Reporter”, data 2026-05-07, raport podał 05-06): treść AI, nie wiki ani twórca. |
| Isaac: D6 jako starting item po odblokowaniu | ~ samo odblokowanie się zgadza, ale wiki.gg podaje warunek „Defeat Isaac as ???”, a raport „??? nad Mom’s Heart / It Lives”. Mało istotne dla nas. |
| Gunfire Reborn (Crown Prince), Reddit (3 wątki o grindzie), YouTube (cytaty Rogue Legacy 2, Enforcer w Risk of Rain 2) | **niezweryfikowane** (zablokowane lub brak transkrypcji w narzędziu). Cytat o 15 klasach Rogue Legacy 2 jest najważniejszym cytatem raportu pod kątem designu i pozostaje nieprzeczytany. |

**Jakość raportu (pewność: średnia, próbka mała).**
- Przy sprawdzeniu 6 twierdzeń z konkretnym tekstem 5 się zgodziło, ale błąd w Hades II dotyczy akurat gry najbliższej naszej. Reguła z R-001b (cytaty wiernie oddają stronę) nadal działa; nowością jest to, że **tabele z wiki i poradników mogą mieć błędną nazwę lub datę** i trzeba je traktować jak wskazówki.
- Źródła słabej jakości w tabelach: oreate.ai (AI), officialgamerules.org (reguły Slay the Spire), playwanderer.online, gamewith.net, sirusgaming.com. Prompt chciał deklaracji twórców i oficjalnych źródeł; dostaliśmy ich dosłownie kilka, z czego żadna nie wyjaśnia „dlaczego” dla walut i sinków.
- Wiele wpisów bez daty („data strony: not found”), mimo że prompt kazał ją podać.
- Pokrycie podane w raporcie jest zawyżone: „4 z 7 gier” w pytaniu 2 to w tabeli 3 gry (Hades, Hades II, Dead Cells). Podsumowanie liczby wpisów na końcu ma utracone etykiety, a „not found: 24” nie zgadza się z faktyczną liczbą luk (ok. 50 w tekście).
- Błędy po mojej stronie: sprzeczność „every ... / max 12”, lista 10 gier przy limicie 8 w pytaniu 4 (przez to wypadły Hades II i Dead Cells), brak wymogu źródła pierwotnego przy wiki.
- Plus: raport nie wypełnia luk zgadywaniem („not found” 50 razy) i sam zaznacza, że katalog jest niepełny.

**Co z tego można wziąć jako dane (nie decyzje), z pewnością:**
1. **Wzorzec „wydaj albo strać”** w walucie runowej występuje w Dead Cells (Cells po śmierci przepadają, wydawane między biomami, wysoka pewność [Wiki]). Nasze Shards / Kuźnia (#86: niewydane przepadają) są więc zgodne z tym wzorcem; raport nie mówi nic o tym, jak gracze to odbierają (pewność, że to nie błąd designu: niska, bo to moje wnioskowanie).
2. **Brak trwałej waluty to też opcja**: Slay the Spire (źródło słabe) ma tylko Gold w runie i drabinkę Ascension. Nasze Embery to waluta meta; po wykupieniu huba nie mają sinku (KNOWN_ISSUES), a raport nie przynosi ani jednego udokumentowanego przypadku, który ten problem rozwiązał z uzasadnieniem twórców.
3. **Drabinki trudności z nagrodami**: Hades II Testaments (źródło AI, niskiej jakości) mają progi Fear 1, 2, 4, 8, 12, 16, 20, 24, a każdy daje 1 Nightmare. Nasza siatka ma kolumny 0 / 4 / 8 / 12 / 16 / 20 / 25 / 30 bez nagród. Podobna struktura, ale u nich nagrodą jest zasób do mocy. Wymaga potwierdzenia na wiki Hades II.
4. **„Feats” bez mocy**: najbliższy dowód to Dead Cells flawless (strój, wymaga wyłączonych Aspects) i leaderboardy dzienne. Systemy z odblokowaniami (Isaac, Risk of Rain 2, Vampire Survivors) mają w raporcie skargi na grind i zależność od seeda; nie ma skarg na systemy czysto uznaniowe, ale to prawdopodobnie brak danych, a nie brak problemu (3 z 5 gier bez skarg „not found”).
5. **Postacie asymetryczne**: Brotato Knight (ograniczony zestaw broni: melee tier 2+) jest bezpośrednim wzorem dla „klasa ogranicza dostęp do broni” (decyzja 3 w LOOP_PLAN). Wypowiedź Rogue Legacy 2 o trudności zbalansowania 15 klas wspiera odłożenie klas, o ile cytat się potwierdzi. To jedna gra i jedno źródło wideo, nie dowód dla naszego przypadku.
6. **Katalog Vowów Hades II (ze sprawdzenia, nie z raportu)**: jeden poradnik (ofzenandcomputing.com) wymienia 17 Vowów z kosztami w Fear 2–12 i rangami. Osie podatkowane: obrażenia (Pain), szybkość (Frenzy), zdrowie wrogów (Grit), liczba wrogów (Hordes), pancerz (Wards), perki elit (Fangs), leczenie (Scars), czas (Time), ceny (Debt), dostęp do mocy trwałej (Void), wrogowie z następnego regionu (Menace), bossowie (Rivals), odwrócenie boonów w Ashes (Forfeit). Poradnik nie jest źródłem pierwotnym; do decyzji należy to zweryfikować na wiki. Z mojej oceny (wymaga sprawdzenia w STATUS, bo opieram się na liście modyfikatorów z podsumowania): w naszym Pakcie nie widzę osi „ceny” (Debt), „moc trwała” (Void) i „wrogowie z kolejnego regionu” (Menace).

### Do decyzji Maćka

- **D5. Czym mają być „feats”?** (a) samo uznanie (tytuł, znak, trofeum, np. #95 dla Lords III), (b) odblokowanie treści (warianty, modyfikatory), (c) zasób do mocy. Raport pokazuje przykłady wszystkich trzech i skargi na grind głównie w (b); nie rozstrzyga, który jest lepszy dla gry z 3 broniami i jedną osobą. (a) pasuje do obecnej decyzji 004 (siatka celów świadomie bez nagród).
- **D6. Co zrobić z Emberami po wykupieniu huba?** Przykłady z raportu: powtarzalny sink (Vampire Survivors, ale z udokumentowaną skargą), kosmetyka (Dead Cells outfits, Hades House Contractor), brak waluty meta (Slay the Spire). Dowodów, że któryś zadziałał, nie ma.
- **D7. Czy zlecić węższe uzupełnienia?** Propozycje: (1) R-008b: tylko katalog Pact / Vows / Ascension / Difficulty z rangami i kosztami, wyłącznie wiki + oficjalne, bez opinii; (2) R-008c: tylko wypowiedzi twórców o sinkach walut i grze po wykupieniu ulepszeń, dla max 4 gier (Hades, Dead Cells, Vampire Survivors, Rogue Legacy 2). Szansa, że takie wypowiedzi istnieją publicznie, jest niewielka (pierwsze podejście nic nie znalazło), więc R-008c ma niski priorytet.

### Odpowiedzi Maćka (2026-10-16, wieczór)

- **D5. Częściowo rozstrzygnięte przez grę.** Maciej użył słowa „feats”, bo w grze jest ekran o takiej nazwie. Pierwsze sprawdzenie kodu (lokalny folder, `patchnotes` do v0.97.45, dokumenty w Projekcie do 0.97.47) go nie znalazło, **bo Maciej gra w buildzie 0.97.53, a ja widziałem starszy stan**; to był mój błąd w ocenie („ekranu nie ma”). Opis z zrzutu ekranu (0.97.53, ścieżka: Pact → Goals → Feats; z Feats wraca się przyciskami „‹ Pact grid” i „Back”):
  - Tytuł **FEATS**, podtytuł: „At Pact 8+: beat a boss taking little damage (Blade 45, Bow 10, Staff 15), or win in under 15:00. No power, just proof.”
  - Siatka 3 bronie × 5 kolumn (Hollow Warden, Kiln Colossus, Thornmother, Eclipsed King, „Win < 15:00”) = 15 feats; stopka „0 of 15 feats. Bosses beaten count in lost runs too.”; przy broni statystyki: runs, wins, bosses, best Pact.
  - Czyli feats **już są z założenia uznaniem bez mocy**, bliskie Dead Cells flawless boss (kosmetyka, uznanie) z R-008. Otwarte pytania są węższe niż w D5: progi obrażeń (Blade 45, Bow 10, Staff 15 wyglądają na różne skale, wymagają sprawdzenia w danych), próg Pactu 8+ (przy rekordach 2 nie do zobaczenia w praktyce) i ewentualny znak za wykonanie. Szczegółów implementacji nie znam, bo kodu 0.97.53 nie czytałem.
- **D6. Odłożone.** Wykupienie wszystkich ulepszeń huba nie jest teraz problemem, bo nie ma jeszcze wystarczająco danych z prawdziwych runów i czystego save'a. Uwaga krytyczna: jedyny dotychczasowy pomiar (log Michała, 0.97.39, przed zmianami ekonomii 0.97.40–0.97.42) to wykupienie huba w ok. 5 runach, więc „nie będzie problemem" jest założeniem, nie wynikiem. Kryterium do ponownej oceny: liczba runów do wykupienia huba na czystym save po 0.97.42 (punkt „Ty: ile runów do wykupienia huba" w TEST_BACKLOG).
- **D7. Tak, oba uzupełnienia.** Prompty: `R-008b-katalog-modyfikatorow.md` i `R-008c-wypowiedzi-tworcow-sinki-i-wyzwania.md`.

### Odpowiedzi Maćka (2026-10-16, 20:41)

- **D5.** Bez komentarza; Feats zostaną rozbudowane później.
- **D6.** Bez komentarza (odłożone do danych z runów).
- **D7.** Bez komentarza (wykonane).
- **D8. Tak, w rozważania.** Osie nieobecne w Pakcie (wytrzymałość wrogów, podatek na ekonomię, handicap na start, odjęcie mocy trwałej, pułapki i otoczenie) wchodzą do listy kandydatów. Uwaga sesji: nowa oś zmienia maksimum Paktu (dziś 30), progi siatki Goals i wagi pozostałych modyfikatorów, więc ocena osi ma sens dopiero z symulatorem (D3) albo z danymi z logów.
- **D9.** Wagi punktowe wszystkich modyfikatorów Paktu (w tym Anointed 6 z 30) zostały nadane na początku i nie były symulowane: są zgadnięte. To zmienia interpretację porównania z Hadesem: Heat i Fear też są wagami projektowymi, więc zbliżone udziały nie dowodzą trafności, tylko pokazują punkt odniesienia. Kalibrację wag zostawiamy do D3 (symulacja spadku win rate na punkt dla każdej persony).
