# R-009: boty o zmiennej umiejętności, estymacja win rate przy małej próbie, cele per kohorta, DDA

Status: **wynik otrzymany i sprawdzony** (2026-10-16); prompt wysłany. Typ: retrieval-only (publikacje i wypowiedzi), bez wniosków.
Tryb w Perplexity: **Research, źródła Academic** (opcjonalnie drugi przebieg z Web dla pytań 3 i 4); model nieznany.
Powód: D1 (cele win rate per kohorta) i D3 (persony bota) wymagają metod, nie przykładów z gier. To zlecenie zbiera literaturę; wnioski i dopasowanie do naszego bota robi sesja.

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a research assistant doing SOURCE RETRIEVAL ONLY. No design advice, no recommendations, no conclusions of your own. Search in English; write the report in Polish, keep titles, quotes and terms in the original language.

CONTEXT (only for relevance)
I balance a real-time 2D action roguelite with a small team of testers (about 3 to 10 people). I want to define target win rates for three player cohorts (new player, player after the first win, expert), and I use an automated bot to estimate difficulty. I need methods and published evidence, not game examples.

QUESTIONS
1. Skill-parameterised playtesting agents. Papers, theses and conference talks on automated playtesting or difficulty estimation with agents whose skill is explicitly parameterised (reaction time, aiming or dodging error, decision noise, imperfect information) in action, platformer, shooter or roguelike games. For each: Title | Authors | Year | Venue | URL or DOI | What skill parameters were varied | Whether the agent was calibrated against human data [yes, how | no | not stated] | One quote from the abstract, max 25 words.
2. Estimating win rate or difficulty with very few human testers. Methods that are published for small samples where many runs come from few players: confidence intervals for clustered or repeated-measures data, hierarchical or Bayesian models of player skill and level difficulty, item-response-theory style approaches, sequential testing. For each: Title | Authors | Year | Venue | URL or DOI | Method named | Minimum sample or data requirement if stated | One quote, max 25 words.
3. Cohort-based targets and measured completion rates. Developer talks, postmortems or telemetry reports that state a target or an observed win, completion or death rate separately for novice, intermediate and expert players (any action, roguelike, platformer or deckbuilder game). For each: Game | Statement (verbatim, max 25 words) | Speaker | Venue | URL | Date | Whether it is a design target or an observation after release.
4. Dynamic difficulty adjustment. Peer-reviewed or developer-reported implementations of DDA in action games and their measured effect on retention, win rate or player experience. For each: Title or game | Year | Venue | URL | Effect reported (with number if given) | Study design [controlled experiment | telemetry | anecdotal].

RULES
- Prefer peer-reviewed papers, theses, official talks and postmortems. Preprints (arXiv) allowed and tagged [Preprint]. Do not use pages that look AI-generated or auto-generated (no named human author, content farms).
- Every quote must really appear at the URL. If you cannot open the full text or abstract, write "abstract not opened" and keep only title, authors, year, venue. Do not invent DOIs.
- Max 10 entries per question. After each question list the sources you opened that contained nothing relevant.
- Write "not found" where nothing qualifies. Never fill from memory.
- No summary, no ranking of methods, no recommendation, no "implications for my game". At the end: number of entries per question, number with "abstract not opened", list of pages you could not open.
```

## Wyniki

Raport z 2026-10-16 (PDF, 11 s.). Tryb: wg zalecenia Research / Academic; potwierdzenia ustawień od Maćka brak; model nieznany.

### Streszczenie raportu (skrócone, bez oceny)

- 8 wpisów: pytanie 1 = 2, pytanie 2 = 4, pytanie 3 = 0 („not found”), pytanie 4 = 2. Jeden wpis z „abstract not opened”.
- Pytanie 1: Firoiu i in. 2018 (opóźnienie reakcji w Atari i Super Smash Bros. Melee, [Preprint]); Glavin i Madden (strzelanie botów FPS, skryptowe poziomy Novice / Experienced / Adept).
- Pytanie 2: McNeish i Harring 2017 (dane klastrowe, mała liczba klastrów), Li i Redden 2015 (przybliżenia stopni swobody w GLMM, 10+ klastrów), Saha, Miller i Wang (przedziały ufności dla proporcji z danych klastrowych), Fox 2025 (modele IRT dla małych prób).
- Pytanie 3: nie znaleziono żadnej wypowiedzi ani raportu z osobnym celem lub odsetkiem wygranych dla novice / intermediate / expert.
- Pytanie 4: Fisher i Kulshreshth 2024 (pięć metod DDA w custom FPS), „Dynamic difficulty adjustment on MOBA games” 2017.
- Osobno „otwarte, lecz niezakwalifikowane”: m.in. Roohi i in. (przewidywanie trudności agentami AI), „Human-Like Playtesting”, „Automated Video Game Testing Using Synthetic and Humanlike Agents”, „Dungeons & Replicants II”.
- Lista źródeł na końcu ma 247 pozycji; w tabelach użyto 8 wpisów. Lista zawiera pozycje spoza tematu (np. nr 72 CDC, 144 blokady nerwów, 150 rozpoznawanie aktywności), więc nie jest listą źródeł użytych. Liczą się numery przy wierszach.

### Wnioski sesji (weryfikacja, 2026-10-16)

| Wpis | Wynik | Uwagi |
|---|---|---|
| Firoiu i in. 2018, arXiv:1810.07286 [Preprint] | potwierdzone | Tytuł, autorzy i cytat z abstraktu zgodne. W treści pracy: opóźnienie 0–5 kroków agenta w Atari (0–333 ms), w SSBM 0, 1, 2, 4, 5 kroków po 50 ms, czas reakcji wzrokowej człowieka ok. 250 ms (za Jain i in. 2015). „Kalibracja częściowa” = wartość z literatury, nie z danych graczy. Wzmianka o teście przeciw profesjonalnemu graczowi niesprawdzona. |
| Glavin i Madden (arXiv:1806.05554; IEEE TCIAIG) | potwierdzone z zastrzeżeniem | Autorzy, tytuł, cytat „Traditionally, the bot is handicapped…” i DOI 10.1109/TCIAIG.2014.2363042 zgodne; skryptowe poziomy Novice (1), Experienced (3), Adept (5) potwierdzone. Rok: online 2014; raport podaje 2015, 7(2), numeru nie sprawdzałem. Opis „decision noise” jest naciągnięty: w pracy ε-greedy to harmonogram eksploracji przy uczeniu (spadek o 10% co 10 tys. żyć do 5%); to, że zapisane migawki Q-table pełniły rolę poziomów umiejętności, nie zostało przeze mnie potwierdzone. |
| McNeish i Harring 2017 | **niesprawdzone** | Strona Taylor & Francis zablokowana. DOI w raporcie zgadza się z adresem na liście źródeł. Liczby klastrów (10–50, „30–40 / ok. 50 / 20–30”) i cytat bez weryfikacji. |
| Li i Redden 2015 | potwierdzone | BMC Med Res Methodol 15:38, autorzy, tytuł, cytat o 10 klastrach zgodne. Satterthwaite i Kenward–Roger konserwatywne poniżej 30 klastrów zgodne z abstraktem. |
| Saha, Miller i Wang | potwierdzone, wiersz niekompletny | Raport nie podał autorów ani roku. Ze strony: Krishna K. Saha, Daniel Miller, Suojin Wang, online 2015-11-17. Cytat zgodny. Nazwy czasopisma strona nie potwierdziła (DOI 10.1515/ijb-2015-0024 wskazuje Int J Biostat). Porównuje 15 metod (profile likelihood, Wilson, GEE, Rao–Scott i inne). |
| Fox 2025 | potwierdzone; raport „abstract not opened” niepotrzebnie | J Educ Behav Stat 50(2), 272–295, online 2024-09-14. Abstrakt otwiera się: symulacje z 50–100 osobami i 5–10 pozycjami. |
| Fisher i Kulshreshth 2024 | potwierdzone | Virtual Worlds 3(2), 230–255, DOI 10.3390/virtualworlds3020012. Średnie 5.93 / 3.92 / 4.71, Latin square, 5 warunków, 31 uczestników zgodne (część mogła wypaść przez słaby kontakt zestawu EEG); praca ma drobne niespójności zaokrągleń (5.916 vs 5.93). Wniosek autorów: brak jednej najskuteczniejszej strategii DDA. „Dwa przejścia pięciu warunków” niesprawdzone. |
| MOBA DDA 2017 | niesprawdzone | Strona Elsevier nie zwróciła treści. MOBA jako „action game” wątpliwe; raport sam zaznacza brak liczbowego efektu. |

### Wnioski (z oznaczeniem pewności)

1. **Cele win rate per kohorta: po raz drugi „nie znaleziono”** (R-001b, R-009). Pewność: średnia, bo to brak w otwartych źródłach, a studia trzymają dane telemetryczne dla siebie. Wniosek: zewnętrznego punktu odniesienia dla D1 nie ma, a liczby (jeśli w ogóle) musi ustalić Maciej na własnych danych.
2. **Metody dla małej próby nie pokrywają naszego przypadku.** Znalezione prace to symulacje z badań klinicznych (klastrowe, wynik binarny, powtórzenia w obrębie klastra), z minimami: 10 klastrów (Li i Redden), 20–50 (McNeish i Harring, niesprawdzone), 50–100 osób (Fox). U nas klastrem jest gracz, a graczy jest ok. 4. To **moje wnioskowanie** z podanych minimów: struktura danych (win/loss, wiele runów jednego gracza) jest zbieżna, więc kierunek jest solidny, ale nie sprawdzałem, co te prace mówią poniżej 10 klastrów. Praktyczny sens: przy ok. 4 graczach liczba runów nie rekompensuje liczby osób; wiarygodne przedziały ufności wymagają więcej graczy albo traktowania wyników jako jakościowych albo symulacji botem z jawnie zadeklarowaną niepewnością kalibracji.
3. **Parametry person bota (D3).** Obie prace z pytania 1 pokazują ten sam wzorzec: handicap botów to opóźnienie reakcji i zaburzenie celowania (Glavin i Madden: „Traditionally…”), a opóźnienie reakcji ma opublikowaną kotwicę ok. 250 ms. Kandydat na trzeci parametr obok błędu uników i uptime obrażeń: **opóźnienie reakcji na telegraf (ms)**. Zastrzeżenie (moje): 250 ms to prosty czas reakcji na bodziec; w grze z telegrafami zależy od przewidywalności ataku, więc to kotwica rzędu wielkości, nie wartość do wpisania. Żadna z dwóch prac nie dopasowała parametrów do danych wielu graczy (Firoiu: częściowo; Glavin i Madden: nie). Prace „niezakwalifikowane” modelują zachowanie z danych ludzi (213 graczy w Dungeons & Replicants II, 427 trajektorii testerów), czyli potrzebują ilości danych, której nie mamy; dla nas realna jest droga ręcznie parametryzowanego handicapu. To wnioskowanie.
4. **DDA:** jedyna kontrolowana próba (31 osób, custom FPS) nie wykazała przewagi żadnej z 5 metod nad stałą trudnością pod względem zaangażowania. To brak dowodu efektu przy małej próbie, nie dowód braku efektu (jak w R-001). Podstaw do dodawania DDA z tego raportu nie ma; Pakt jest wyborem gracza, czyli rozwiązaniem statycznym.
5. **Jakość raportu:** uczciwy (jawne „not found”, jawna lista wykluczonych), ale wąski (8 wpisów przy limicie 40), wiersze bywają niekompletne (brak autorów i roku), a opis cech prac bywa naciągany (decision noise). Cytaty i dane bibliograficzne, które sprawdziłem, są prawdziwe; nie znalazłem zmyślonych DOI.

### Do decyzji Maćka

- **D10: ilu graczy realnie możesz zebrać do pomiarów?** Od tego zależy, czy liczby win rate per kohorta da się w ogóle mierzyć na ludziach (ok. 4: nie; 10 i więcej: trudno, ale możliwe), czy zostaje symulacja (D3) z deklarowaną niepewnością.
