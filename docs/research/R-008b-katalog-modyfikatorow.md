# R-008b: katalog modyfikatorów trudności z rangami i kosztami

Status: **prompt gotowy, nie wysłany** (2026-10-16). Typ: katalog, retrieval-only. Uzupełnia lukę z R-008 (pytanie 2: Hades bez rang i kosztów, brak Risk of Rain 2 / Slay the Spire / Monster Train).
Tryb w Perplexity: Research, źródła Web; model nieznany (brak wyboru).
Co różni to zlecenie od R-008: mniej gier (6), brak „every", wymóg potwierdzenia wiersza w dwóch niezależnych miejscach, zakaz stron generowanych przez AI.

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a research assistant doing SOURCE RETRIEVAL AND CATALOGUING ONLY. No design advice, no recommendations, no opinions. Search in English; write the report in Polish, keep system names and quotes in the original language.

CONTEXT
I am building a catalogue of optional difficulty modifiers in roguelikes/roguelites: the rules that let a player voluntarily make a run harder, usually with a rank or point cost. I need exact names, ranks and numbers, not general descriptions.

TASK
For each of these 6 games, list the modifiers as table rows:
1. Hades (Pact of Punishment: all conditions)
2. Hades II (Vows / Fear: all vows)
3. Slay the Spire (Ascension levels 1 to 20)
4. Monster Train (Covenant ranks)
5. Risk of Rain 2 (difficulty levels, plus the list of Artifacts)
6. Dead Cells (Boss Stem Cells 1 to 5)

Columns: Game | Name | Rank or level | Exact effect with numbers | Cost per rank (Heat / Fear points or unlock requirement) | Resource taxed [HP/healing | time | rewards/economy | information/UI | build options | positioning/space | enemy stats | enemy behaviour/new attacks | boss behaviour | meta-progression power | other] | Game version or patch the source describes | Source URL | Page last-edit or publication date | Confirmed by a second independent source? [yes + URL / no].

RULES
- Preferred sources: official pages, patch notes, developer posts. Fan wikis (wiki.gg, Fandom, game-specific wikis) are allowed for catalogue rows and must be tagged [Wiki]. Guides from gaming news sites are allowed but tagged [Guide].
- Do NOT use pages that look AI-generated or auto-generated (no named human author, "trends" articles, content farms). If the only source for a row is such a page, write "unconfirmed" and name the page.
- A row's numbers must match the source text. If two sources disagree, show both values and both URLs. Do not average or choose.
- If the game has more than 25 modifiers or levels, list the first 25 and state "truncated, N total".
- If a cost or number is not stated on any page you opened, write "not found". Never fill a gap from memory.
- No community opinions, no rankings of modifiers, no summary, no "implications". At the end give only: number of rows per game, number of rows marked unconfirmed, list of pages you could not open.
```

## Wyniki

Otrzymane 2026-10-16, tryb Research (Perplexity), źródła Web, model nieznany. PDF 15 str.; sam PDF leży tylko w sesji, tu jest streszczenie i weryfikacja.

### Zawartość (skrót)

106 wierszy: Hades (Pact of Punishment) 16, Hades II (Vows) 17, Slay the Spire (Ascension 1–20) 20, Monster Train (Covenant 1–25) 25, Risk of Rain 2 23 (3 poziomy trudności + 20 Artifacts), Dead Cells (BSC 1–5) 5. Każdy wiersz ma wersję gry, URL, datę strony i kolumnę „potwierdzone drugim źródłem” (13 oznaczonych jako niepotwierdzone, 8 „partial”, 2 konflikty źródeł w Monster Train zgłoszone przez raport). Raport nie ma sekcji z opiniami, zgodnie z promptem; źródła to głównie wiki [Wiki] i poradniki [Guide].

### Wnioski sesji

**Weryfikacja (pewność: wysoka co do poprawności tabel, średnia co do kompletności).**

| Sprawdzenie | Wynik |
|---|---|
| Hades: 16 wierszy vs hades.fandom.com/wiki/Pact_of_Punishment (rangi i koszty Heat) | ✓ 14 z 16 zgodnych. **2 sporne:** Middle Management i Underworld Customs mają w raporcie 2 Heat, na stronie fandom (w moim odczycie) 1 Heat. Suma z raportu daje 63 Heat dla 15 warunków (64 z Personal Liability), czyli liczbę niezależnie podawaną przez dwa źródła; wartości z fandom dałyby 61. Skłaniam się do wersji raportu (pewność: średnia), do ostatecznego sprawdzenia w grze. |
| Hades II: 17 Vows (koszty i rangi) vs niezależny poradnik z poprzedniego sprawdzenia | ✓ wszystkie 17 zgodne w kosztach (suma 67 Fear) i efektach, które porównałem. Nazwy poprawne („Vow of Pain”, „Vow of Frenzy”); raport naprawia błąd „Vow of Blood” z R-008. |
| Slay the Spire: Ascension 1–20 vs slay-the-spire.fandom.com | ✓ zgodne, w tym A5 (75% brakującego HP), A12 (12.5% / 25%), A16 (+10% cen). Strona fandom nie opisuje A13 i A14; raport wziął je z innego poradnika (A14: −5 max HP Ironclad, −4 pozostali, zgodne z powszechnie znanymi wartościami). |
| Risk of Rain 2: Drizzle / Rainstorm / Monsoon vs wiki.gg | ✓ Drizzle +70 armor, regeneracja 1.5; Monsoon 150% tempa, regeneracja 0.6. **Luka:** w raporcie **brak Eclipse 1–8**, czyli głównego systemu stopniowanej trudności w tej grze (wiki opisuje go jako tryb „beyond Monsoon”, bez liczb w tej tabeli). Raport nie oznaczył tego jako braku („Strony… brak”). |
| Dead Cells: BSC 0–5 vs oficjalne patch notes Update 23 | ✓ rozkład Flask / Health Fountain zgodny. Oznaczenie wersji w raporcie („Update 35 / po Update 2.3”) jest mylące; patch notes opisują to pod „New difficulty curve” w Update 23. |
| Monster Train (25 wierszy), Risk of Rain 2 Artifacts (20 wierszy) | niesprawdzone; raport sam zgłasza 2 konflikty (IGN vs wiki dla rang 10 i 20, wiki wskazuje po patchu v2.0.0) i 3 niepotwierdzone Artifacts. |

**Ocena raportu.** To znacznie lepszy wynik niż R-008. Powody: wąskie zadanie katalogowe, jawny wymóg wersji i daty, drugie źródło per wiersz, wykluczenie stron AI, sprawdzanie arytmetyki (63 Heat). Słabość: wiele wierszy Hades ma tylko jedno źródło, klasyfikacja „resource taxed” jest subiektywna (np. Jury Summons i Hordes jako „positioning/space”, choć to liczba wrogów), a brak Eclipse pokazuje, że „pełny” katalog nie jest gwarantowany.

**Porównanie z naszym Paktem** (moje wnioskowanie; definicje z `07d_pact.js` w lokalnej kopii, która jest starsza niż build 0.97.53, więc Pakt mógł się zmienić). Nasze 8 modyfikatorów, 3 rangi każdy, koszt 1 lub 2 na rangę, max 30:

| Nasz modyfikator | Najbliższy odpowiednik w katalogu | Udział w maksimum: my / Hades (63) / Hades II (67) |
|---|---|---|
| Hard Hits (obrażenia wrogów) | Hard Labor / Vow of Pain | 10% / 8% / 7% |
| Relentless (szybszy powrót z ataku) | Forced Overtime / Vow of Frenzy | 10% / 10% / 9% |
| Horde (większe fale) | Jury Summons / Vow of Hordes | 10% / 5% / 4% |
| Anointed (afiksy elit) | Benefits Package / Vow of Fangs | **20%** / 8% / 7% |
| Drought (słabsze leczenie) | Lasting Consequences / Vow of Scars | 10% / 6% / 6% |
| Scarce Gifts (bez rerolli, płaska rzadkość) | Approval Process / Denial, Hubris | 10% / 8% / 3% |
| Deadline (limit czasu na biom) | Tight Deadline / Vow of Time | 10% / 10% / 9% |
| Wrathful Lords (techniki bossów) | Extreme Measures / Vow of Rivals | 20% / 16% / 18% |

Co z tego wynika (dane, nie decyzje):
1. **Udziały kosztów są zbliżone** (Deadline, Relentless, Lords, Drought). Największe odstępstwa: **Anointed** (nasze 20% vs 7–8%) i **Horde** (10% vs 4–5%). To nie dowodzi, że nasze wagi są złe: wagi w Hades nie są skalibrowane statystycznie, a nasz system ma tylko 8 osi, więc każda ma większy udział. Jedyne, co raport daje, to punkt odniesienia; kalibracja dalej wymaga naszych logów (D1).
2. **Osie, które katalog ma, a nasz Pakt nie ma:** wytrzymałość wrogów (Calisthenics, Vow of Grit, Vow of Wards; Ascension 7–9), **podatek na ekonomię** (Convenience Fee, Vow of Debt, Ascension 16, ceny u kupca w Monster Train), **odjęcie mocy trwałej** (Routine Inspection, Vow of Void), start z handicapem (Ascension 6 i 10, Deadweight w Monster Train), pułapki i otoczenie (Heightened Security), wrogowie z następnego regionu (Menace), podwójny boss (Ascension 20). Podatek na ekonomię ma związek z D6 (nasza ekonomia ma za mało sinków): nie jest to sink Emberów, ale podnosi koszt Kuźni, więc nie rozwiązuje wprost problemu „nic do kupienia”.
3. **Kształt kosztów:** Hades podnosi koszt kolejnych rang dla najsilniejszych modyfikatorów (Extreme Measures 1/2/3/4, Approval Process 2/3, Tight Deadline 1/2/3, Benefits Package 2/3). U nas koszt na rangę jest stały (1 lub 2). Nie wiadomo, czy to ma znaczenie dla grywalności.
4. **Dwa wzorce:** niezależne przełączniki z punktami (Hades, Hades II, nasz Pakt) i liniowe drabinki, w których każdy poziom dodaje jedną regułę, odblokowywane wygraną na poprzednim (Slay the Spire, Monster Train, Dead Cells). Nasza siatka Goals / Feats stoi na obu naraz, bo kolumny to poziomy Paktu. Dead Cells wymaga wygranej **bez Aspectu** dla progu BSC, czyli próg trudności jest neutralny względem opcjonalnej mocy; sprawdzenie, czy podobnie powinny działać warianty broni w naszych Feats, wymaga czytania kodu 0.97.53.

### Do decyzji Maćka

- **D8.** Czy któraś z osi nieobecnych w Pakcie ma wejść do rozważań (wytrzymałość wrogów, podatek na ekonomię, handicap na start)? Katalog potwierdza tylko, że takie osie istnieją w 3–4 grach; nie mówi, czy są dobre. Priorytet: niski, dopóki D1 (docelowy winrate) jest otwarte.
- **D9.** Czy waga Anointed (6 z 30) i Horde jest świadoma? Z logów można policzyć, ile HP kosztują rangi Anointed i Horde dla gracza na Pakcie 8+ i porównać z innymi osiami; to zadanie na offline (`tools/offersim.js`/logsum), nie na research.
