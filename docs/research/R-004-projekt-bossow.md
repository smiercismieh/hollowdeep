# R-004: projekt bossów (czas walki, fazy, skalowanie z mocą gracza)

Status: **wynik otrzymany i sprawdzony** (2026-10-16); prompt wysłany. Typ: retrieval-only (wypowiedzi twórców i liczby), bez wniosków.
Tryb w Perplexity: Research, źródła Web; model nieznany (brak wyboru).
Oczekiwanie: **część wyników może być pusta**. R-001b już raz szukał publicznych celów czasu zabicia bossa i nic nie znalazł. Ten prompt pyta węziej: o wypowiedzi o strukturze faz i skalowaniu oraz o liczby bossów z wiki.

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a research assistant doing SOURCE RETRIEVAL ONLY. No design advice, no recommendations, no conclusions. Search in English; write the report in Polish, keep quotes in the original language.

CONTEXT (only for relevance)
I design boss fights for a real-time 2D action roguelite: each boss has about three phases, several attack patterns with telegraphs, and a fight of roughly two to three minutes. The player's power varies strongly between runs because of the build, so the same boss must work against weak and strong players.

Games to cover (max 6): Hades, Hades II, Hollow Knight, Dead Cells, Cuphead, Risk of Rain 2. If you cover fewer, say so.

QUESTIONS
1. Boss fight structure. Statements by developers (talks, interviews, postmortems, patch notes, devlogs) about the intended length of a boss fight, the number and design of phases, how long a boss is vulnerable between attacks (damage windows), and how phase transitions are built (invulnerability, HP thresholds, scripted pauses).
2. Scaling with player power. Statements by developers about how bosses cope with players of very different strength: health pools, damage scaling by difficulty or by run progress, protection against burst damage skipping a phase, enrage or time pressure, and any changes made after players found a boss too short or too long.
3. Numbers. For at most 3 bosses per game, if the numbers are published or datamined: boss HP, number of phases, HP thresholds of phase changes, and typical clear time. Table: Game | Boss | HP | Phases | Phase thresholds | Typical clear time | Source type [official | datamine | wiki | community measurement] | URL | Date.

RULES
- Questions 1 and 2: only statements by the developers or the studio. Journalists' paraphrases go to a separate list "Paraphrase only" with URL.
- One row per statement: Game | Question | Speaker (name, role) | Venue | Verbatim quote, max 25 words | URL | Date | Format [text page | video with timestamp | podcast with timestamp]. The quote must really appear at the URL. If you cannot read a transcript of a video or podcast, mark "[unverified, no transcript]". Prefer text sources.
- Question 3: wikis are allowed and must be tagged [Wiki]; community measurements tagged [Community]. Do not use pages that look AI-generated or auto-generated (no named human author, "trends" articles, content farms).
- Max 8 rows per question for 1 and 2, max 18 rows for 3. After each question list the sources you opened that contained nothing relevant.
- Write "not found" where nothing qualifies. Never fill from memory.
- No summary, no conclusions, no "implications". At the end: number of rows per game, number marked unverified, list of pages you could not open.
```

## Wyniki

Raport z 2026-10-16 (PDF, 20 s.). Tryb: wg zalecenia Research / Web; model nieznany (brak wyboru w interfejsie), Maciej nie potwierdził ustawień.

### Streszczenie raportu (skrócone, bez oceny)

- 21 wierszy: pytanie 1 = 5, pytanie 2 = 8, pytanie 3 = 8. Na grę: Hades 0, Hades II 1, Hollow Knight 2, Dead Cells 11, Cuphead 2, Risk of Rain 2 5. Cztery pozycje „Paraphrase only” (wszystkie Cuphead: Polygon, RPS, Digital Trends, GameCritics).
- Pytanie 1 (struktura walki): 2 wiersze Dead Cells (nietykalność elementów bossa), 2 Risk of Rain 2 (przejścia i czytelność ataków w False Son), 1 Cuphead (fragment z Xbox Wire).
- Pytanie 2 (skalowanie): 6 wierszy Dead Cells (historia skalowania HP bossów w patchnotes), 2 Risk of Rain 2 (skalowanie False Son, ochrona przed zabiciem jednym uderzeniem po zapętleniu).
- Pytanie 3 (liczby): Chronos, Hornet, Absolute Radiance, Death, Collector 5 BSC, Servants, Chef Saltbaker, Mithrix (głównie wiki). Hades: brak tabeli spełniającej kryteria. Czasu walki nie podano dla żadnego bossa.
- „Nie znaleziono”: deklarowanej przez twórców długości walki, liczbowej długości okien obrażeń, jakiejkolwiek kwalifikującej się wypowiedzi twórców dla Hades, Hades II i Hollow Knight, wypowiedzi o enrage timerze, wypowiedzi, że boss został zmieniony, bo średnia walka była za krótka lub za długa.
- Oznaczeń „[unverified, no transcript]”: 0 (żaden wiersz nie pochodzi z wideo).

### Wnioski sesji (weryfikacja, 2026-10-16)

Otworzyłem źródła dla 15 z 21 wierszy; dwa nie dały się otworzyć, cztery nie były sprawdzane.

| Wiersze | Wynik | Uwagi |
|---|---|---|
| Dead Cells, pytanie 2 (6): 12.5, 12.7, 19.2 (HP→obrażenia i limit obrażeń), 19.3, 32.0 | potwierdzone | Cytaty dosłowne na `dead-cells.com/patchnotes/12`, `/19`, `/32`, daty zgodne (2019-03-07, 2019-03-12, 2020-06-10, 2020-06-17, 2022-11-07). Linie 12.5 i 12.7 są na stronie oznaczone „Community suggestion”. Linia 32.0 ma na stronie dopisek, którego raport nie podał: redukcja ma limit −20% w BC5. Nazwy aktualizacji „Everyone is Here Vol. 2” nie sprawdzałem. |
| Dead Cells, pytanie 1 (2): 19.3 (Giant), 12.8 (Conjonctivius) | potwierdzone | To poprawki zachowania (nietykalność, amunicja), nie deklaracje zamysłu projektowego. 12.8 też „Community suggestion”. |
| Risk of Rain 2 (4): Dev Diary 8 | potwierdzone | Wpis na Steam z 2025-03-04, „Dev Diary 8: Seekers of the Storm Roadmap Phase 2 - False Son Boss Fight”. Mówca to „zespół”, bez nazwiska. Zdanie z prozy raportu, że False Son dostał Adaptive Armor jak Mithrix i Voidling, nie jest w sprawdzonych cytatach i go nie potwierdziłem. |
| Cuphead, Xbox Wire (1) | **nieweryfikowalne** | Strona dała błąd serwera przy pierwszej próbie, ponowna próba została zablokowana. Cytat ma 10 słów, bez kontekstu; nawet jeśli istnieje, o długości walki, fazach i oknach nic nie mówi. Rola „współreżyser” nie jest potwierdzona (artykuł Game Informer nazywa obu braci współzałożycielami). |
| Saltbaker (1) | potwierdzone | Regular 600 / 540 / 135 / 225, Expert 680 / 629 / 136 / 255; sumy 1500 / 1700 zgodne ze stroną. |
| Absolute Radiance (1) | potwierdzone | Zmiana fazy 3→4 przy 1850 HP, faza 6 startuje z 1000 HP, stan końcowy przy 719 HP lub mniej. |
| Death (1) | potwierdzone | 4 fazy; fazy 1–3 kończą się przy 80% / 60% / 40%. |
| Chronos (1) | niesprawdzone | Strona fandom nie otworzyła się. |
| Hornet, Collector 5 BSC, Servants, Mithrix (4) | niesprawdzone | Nie otwierałem; traktować jak dane z wiki bez weryfikacji. |

### Wnioski (z oznaczeniem pewności)

1. **Brak publicznych deklaracji o docelowej długości walki, oknach obrażeń i liczbie faz** w żadnej z 6 gier. To samo wyszło w R-001b. Pewność: średnia. To jest „nie znaleziono” w otwartych tekstach; wideo, podcasty, GDC i Reddit są poza zasięgiem i raportu, i sesji, więc nie wynika z tego, że takie wypowiedzi nie istnieją. Konsekwencja dla Hollowdeep: cel „3 fazy, ok. 2 min” (decyzja Maćka przy 0.97) nie ma zewnętrznego punktu odniesienia; kalibrować go trzeba na własnych danych (czasy faz z logów, TTK bota).
2. **Jedyne udokumentowane dane o skalowaniu HP bossów to historia Dead Cells** (źródło pierwotne, tekst patchnotes): 12.5 (2019-03-07) więcej życia bossów na wyższych poziomach; 12.7 (5 dni później) lekko mniej HP w BC4–5; 19.2 / 19.3 (czerwiec 2020) pierwszy boss ma mniej życia, ale zadaje więcej obrażeń (BC3+ / BC4+); 32.0 (2022-11-07) redukcja życia o 5% na BC od BC2, z limitem −20%. Powody podano tylko przy 19.2 (limit obrażeń „fairer when wielding slow weapons”); dwie z sześciu zmian to „Community suggestion”. Odczyt „studio kilka razy korygowało skalowanie HP bossów, w stronę mniej HP i więcej obrażeń” opiera się na tych datach i jest **moim wnioskowaniem**. Ograniczenia: jedna gra, a co znaczy „modified bosses” i względem jakiej bazy liczy się −5% na BC, strona nie mówi. W Hollowdeep Pakt nie skaluje HP bossów (Wrathful Lords = fazy przy 75% / 45% i szybszy odpoczynek, Hard Hits = obrażenia), więc kierunek jest zgodny, ale to nie dowód poprawności naszego wyboru.
3. **Risk of Rain 2:** deklaracja zespołu, że False Son „will no longer be one-shot-able after looping” i że skalowanie ma dawać „appropriate level of challenge”. Dotyczy ochrony przed zabiciem jednym uderzeniem przy dużej mocy gracza; mechanizm (Adaptive Armor) niepotwierdzony. Jedna gra, jeden boss.
4. **Liczby z wiki** są jedynymi konkretami i dają trzy wzorce przejść fazowych, wyłącznie jako ilustrację: (a) progi procentowe (Death 80 / 60 / 40%; Chronos 75 / 50% wg wiki, niesprawdzone), (b) osobna pula HP na każdą fazę (Saltbaker), (c) progi bezwzględne „stagger” (Radiance). Hollow Knight i Cuphead mają dużo węższy zakres mocy gracza niż run roguelite, więc ich HP bossów nie przekłada się wprost na run, w którym moc gracza zmienia się o rząd wielkości. Czasu walki nie ma ani jednego (typowy czas = „nie znaleziono” we wszystkich wierszach).
5. **Luka raportu:** artykuł Game Informer o budowie bossa Cuphead (poz. 45 na liście źródeł) nie wszedł do wierszy. Odczytałem go: są trzy cytaty o projekcie fazy, ale żaden o długości walki. Odczyt przez narzędzie pośredniczące, więc to kandydaci do sprawdzenia znak w znak, nie wiersze tabeli: J. Moldenhauer o fazie żołądka: „You have to learn to dodge and aim while reducing your play space.” J. Moldenhauer: „We had that pattern down first before we had any concrete idea or layout” (mechanika fazy przed oprawą). Ch. Moldenhauer o balansie ataków i motywu: „it's just a battle to get the theme to feel right without going so far away that it all feels disjointed.” Zdanie, że walka „can be finished in under two minutes”, to narracja autora, nie twórców (bossa nie ustaliłem), więc nie jest źródłem.
6. **Dalsze zlecenia o projekt bossów nie mają sensu:** trzy próby (R-001, R-001b, R-004) dały to samo „nie znaleziono” dla długości i okien obrażeń. Strojenie bossów powinno iść z własnych danych.

### Do decyzji Maćka

Brak. Wynik do wiadomości; nic z niego nie wymusza zmiany gry.
