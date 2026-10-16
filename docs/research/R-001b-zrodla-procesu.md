# R-001b: publiczne źródła o procesie balansu (retrieval-only)

Status: **wynik otrzymany i częściowo zweryfikowany (2026-10-16)**.
Tryb: Research, źródła Web, model domyślny (Maciej: w R-001 mógł być wybrany inny model, nie jest pewien; porównanie modeli niemożliwe, bo prompty się różnią).
Źródło: PDF od Maćka (16 s., 26 wpisów: 12 wypowiedzi twórców, 11 patchnotów, 3 parafrazy osób trzecich). PDF nie jest w Projekcie ani w repo.

## Prompt (do ponownego użycia)

Rola: asystent tylko do pozyskiwania źródeł, zakaz porad i wniosków. Krótki kontekst gry (bez nazw) oraz lista środków już wdrożonych. Trzy pytania: (1) PROCESS: jak twórcy StS, Hades / Hades II, Dead Cells, RoR2, Monster Train, Vampire Survivors, Enter the Gungeon publicznie opisują ustalanie i weryfikację trudności i power creep (metryki, próby, eksperci vs nowicjusze, cele win rate, survivorship); (2) TIER HISTORY: co twórcy zmienili po premierze w Heat, Vows / Fear, Boss Stem Cells, Ascension, Covenant i dlaczego (patchnoty z uzasadnieniem); (3) BOSS DURATION: wypowiedzi o czasie walk z bossami wobec mocnych buildów i patche „boss za szybki / gąbka na HP”. Reguły wpisu: Game | Claim | Verbatim quote (max 25 słów) | typ źródła | URL | data; tylko wpisy, w których fragment faktycznie jest pod URL; bez wiki / Reddita / SEO; max 12 wpisów na pytanie; „not found” zamiast zgadywania; lista otwartych źródeł bez treści; bez podsumowania wniosków.

## Wyniki (skrót, status weryfikacji sesji)

Legenda: ✓ = cytat znaleziony pod linkiem; ? = nie sprawdzone (wideo, brak URL, strona Steam).

| # | Gra | Twierdzenie | Źródło, data | Status |
|---|---|---|---|---|
| 1 | Slay the Spire | Mega Crit logowało offered-vs-taken, odrzucone alternatywy, obecność kart w wygranych taliach | Game Developer 2018-02-27 | ✓ (narracja autora; cytat skrócony bez wielokropka) |
| 2 | StS | „In one hour we get more data than we had throughout the whole prototyping [phase]” (Giovannetti) | tamże | ✓ |
| 3 | StS | „…we had three graphs; now we have at least 90” (Yano) | tamże | ✓ |
| 4 | StS | Obserwowane win rate społeczności: StS1 A0 9%, A20 3%; StS2 A0 16%, A10 ok. 17%; to wyniki, nie cele | Mega Crit Neowsletter 22, 2026-05-22 | ✓ (raport pominął liczby StS2) |
| 5–7 | Hades | „not trying to make anything balanced… tuning for compelling Choice” (Rao); telemetria do sprawdzania „nigdy tego nie biorę”; God Mode + permanentny progres + Pact dla rozrzutu umiejętności | BAFTA Guru (YouTube) 2020-11-14 | ? |
| 8 | Hades | anonimowe, opcjonalne pick rate i użycie Pactu | AIAS Game Maker's Notebook (YouTube) 2020-12-21 | ? |
| 9 | Hades II | własne wrażenia + społeczność + dobrowolna telemetria | RPG Site 2026-05-22 | ? |
| 10 | RoR2 | długość runu „15 minut do kilku godzin zależnie od umiejętności” | Xbox Wire 2019-08-29 | ? |
| 11 | RoR2 | nowi: „super hard”, eksperci: „want new modes… more difficult” | Game Rant 2023-05-12 | ? |
| 12 | Hades Heat | Benefits Package: zakaz części perków dla niektórych wrogów | patch 2020-03-17, bez URL w raporcie | ? (strona Long Winter, styczeń 2020, tego nie zawiera) |
| 13–16 | Hades II Vows | Haunting (Revenants), kary Blood / Suffering z mnożenia na dodawanie, Hubris, Fangs i przeskalowanie Testaments „to reduce jumps in difficulty” | Steam News 2024-07-16, Olympic 2024-10-16, Warsong 2025-02-19 | ? |
| 17 | Dead Cells | „mob auto-scaling… removed completely”; „Costs now scale faster than profits” | Update 11 (lista „Important features”) | ✓ (strona nie wiąże jawnie z numerem aktualizacji; w tekście „boss cells”) |
| 18 | Dead Cells | Malaise „should stay in-between 3 and 7 during most of the run (except boss fights)” | Update 21, 2020-12-03 | ✓ |
| 19 | Dead Cells | z aktywnym Aspect nie zdobędziesz nowego boss cell ani flawless boss achievements | Update 25 | ✓ cytat; **data błędna** (strona: 2021-08-03, raport: 2021-09-15) |
| 20 | StS | Awakened One osłabiony przeciw taliom Power, +ogólne obrażenia | Game Developer 2018 | ✓ (streszczenie autora) |
| 21 | Hades | naprawa obejścia „boss damage limits between phases” | patch 2020-03-24, bez URL | ? |
| 22 | Dead Cells | po limicie amunicji łuki zbyt nieefektywne przeciw bossom | Game Developer 2017-10-26 | ? |
| 23 | Dead Cells | aura Concierge zmniejszona, by dało się ją ominąć dobrze zgranym dodgem | Update 21 | ✓ |
| 24 | RoR2 | „We are assuming you have a certain amount of power when fighting the new final boss” (Drummond); bazowa gra była balansowana bez przedmiotów | GamesRadar 2022-01-31 | ✓ (raport: 2022-01-30) |
| 25 | RoR2 | „Is it still challenging or is it actually getting easier?… keeping an eye on” (Morse) | tamże | ✓ (dotyczy trybu Simulacrum, raport uogólnia) |

„Not found” w raporcie (przyjęte bez zmian, nie weryfikowałem braku): numeryczny cel czasu walki z bossem dla wszystkich 8 gier; docelowy win rate wewnętrzny; korekta survivorship; Dead Cells / Monster Train / Vampire Survivors / Enter the Gungeon dla procesu; historia poziomów Ascension; Covenant; patch „boss died too fast / HP sponge”. Talk GDC Vault „Slay the Spire: Metrics Driven Design and Balance” istnieje, ale odtwarzacz był niedostępny (nie wiemy, co zawiera).

## Wnioski sesji (2026-10-16)

**Jakość.** Format retrieval-only zadziałał: wszystkie 12 sprawdzonych wpisów mają cytat pod linkiem. Błędy dotyczą metadanych (2 daty, 1 niejawne przypisanie do aktualizacji, 1 cytat skrócony bez wielokropka, 1 podsumowanie niepełne). Cytaty z wideo i wpisy bez URL (14 z 26) niesprawdzone. Dlatego wpisy z „?” traktować jako tropy, nie fakty.

**Co z tego wynika dla Hollowdeep** (wnioski sesji, nie wypowiedzi twórców):
1. Jedyny liczbowy punkt odniesienia to obserwowane win rate całej społeczności StS (A0: 9% i 16%), nie cele projektowe. Nasze „ok. 90% po 1. bossie” dotyczy innej populacji (kilka osób, głównie jeden ekspert), więc nie jest porównywalne. D1 nadal należy do Maćka.
2. Supergiant strojący „pod znaczące wybory”, a nie pod równowagę, i używający telemetrii do sprawdzania „nigdy tego nie biorę” (?: wideo) pasuje do naszej diagnozy martwych opcji (defensywa, combo) i do metryk offered-vs-taken z R-001.
3. Dead Cells wyraża cel dla mechaniki nacisku jako **pasmo wartości obserwowalnej** („Malaise 3–7 przez większość runu”), a nie jako win rate. Analogicznie możemy ustalić pasma dla metryk, które już logujemy (utrata HP na biom, czas bossa), zamiast jednej liczby win rate.
4. Hopoo: finałowy boss projektowany przy założeniu mocy buildu, a bazowa gra bez przedmiotów; wprost obserwują, czy wzrost mocy nie ułatwia dalszej gry. To ten sam problem co nasz snowball; nikt nie podał liczby.
5. Hades II zmieniło kary Vows z mnożenia na dodawanie i przeskalowało progi „to reduce jumps in difficulty” (?: Steam). Warto sprawdzić, czy modyfikatory Paktu mnożą się między sobą.
6. Dead Cells odłączyło silne opcjonalne perki (Aspects) od progresji trudności; u nas rekordy wariantów są już osobne (`bestV`).
7. Nadal brak: celów czasu zabicia bossa, jakiejkolwiek korekty survivorship, historii Ascension. Zewnętrzny research dla pytań A i E uznajemy za wyczerpany; dalsze informacje dadzą nasze własne eksperymenty (D2, D3) i decyzja D1.
