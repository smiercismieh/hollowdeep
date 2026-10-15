# Decyzja 003: Faza C – Wrathful Lords III, „Spaczeni Władcy” (noc 2026-10-15)

Brief: `docs/decisions/briefs/003-spaczeni-wladcy.md`. Rada: 5 person.

## Co powiedziała rada (skrót)

| Persona | Pary | Zasady | Czerwone flagi |
|---|---|---|---|
| Ola | Warden ← deszcz: dobra (pierwsze echo, ma być wzorcowo czytelne) | gest / znak na gospodarzu, ikona dawcy przy pasku HP, nazwa echa na ekranie śmierci; dawca znany graczowi | echo na telegrafie gospodarza; nagroda w liczbach |
| Kuba | Warden ← korzenie (deszcz nijaki), Kiln ← marsz OK, Thornmother ← filary, King ← korzenie | pula 2 ech na bossa losowana na run; echo jako dodatek po ataku gospodarza, pełne liczby, co ok. 15 s; nagroda: siatka broń × boss, trofea, wybór echa | echo zastępujące atak + bezczynny boss = ranga III łatwiejsza od II |
| Marta | Warden ← deszcz; Kiln ← 2 linie korzeni (marsz + lawa zamyka korytarz); Thornmother ← pierścień Wardena; King ← marsz uderzeń | echo zastępuje atak; od F2, 4 s po zmianie fazy; nigdy w F3 Kinga; nie w trakcie telegrafu, nie tuż po trafieniu gracza, nie przy ścianie; 100% obrażeń, mniej pocisków, telegraf +0.15 s | kolumny dworu zasłaniają telegraf; kolory dawcy zlewają się z biomem |
| Tomasz | – | zastępuje atak; zegar 14 s (ok. 5 ech na walkę, policzone z założeń); koszt rangi III 3 pkt (max 29); log `echo`, udział w obrażeniach, okno „bicia w trakcie echa” | echo jako darmowe okno na obrażenia (>1.3× obrażeń zadanych w czasie echa = dominacja) |
| Agnieszka | Warden ← deszcz S, Kiln ← marsz S, Thornmother ← pierścień S (filary M), King ← korzenie M | stały dawca; nie w F3 Kinga (#62); bez barwienia ciała (#83): znak na podłodze; nowe sceny Laba; replay Paktu 0 bit w bit | dwa mnożniki naraz; zegar vs odpoczynek ×0.75 |

## Konflikty i rozstrzygnięcia

1. **Zastępuje czy dodaje (Kuba vs Marta / Tomasz).** → **Zastępuje** jeden wybór ataku (uczciwość: nigdy dwóch telegrafów naraz), ale **w pełnej sile dawcy** (×mnożnik biomu gospodarza), a nie 70–80%: to łagodzi obawę Kuby, że III będzie łatwiejsza od II. Tomasz chce zmierzyć „okno bicia” w logu – jest `echo:<dawca>`, okno do policzenia z czasów (DO DECYZJI po danych).
2. **Pary.** Warden ← **deszcz Kilna** (Ola, Marta, Agnieszka). Kiln ← **marsz uderzeń Wardena tylko w F2** (Kuba, Agnieszka; obawa Marty o lawę rozwiązana wykluczeniem F3 – w F2 lawa to tylko klin powodzi). Thornmother ← **pierścień kul Wardena** (Marta, Agnieszka; filary dublowałyby jej nasiona). King ← **linie korzeni Thornmother tylko w F2** (Kuba, Agnieszka, prompt Maćka; zdanie odrębne Marty: marsz uderzeń).
3. **Pula ech losowana na run (Kuba).** Odrzucone tej nocy (podwójna praca, test); dobry kandydat na później (DO DECYZJI MAĆKA).
4. **Koszt rangi III (Tomasz: 3 pkt).** Zostaje 2 pkt / ranga (jeden koszt na modyfikator w kodzie i UI); max Paktu 28 → 30.
5. **Nagroda:** bez mocy (wszyscy). Rekord Paktu zapisuje rangi, więc wygrana z Lords III jest widoczna w rekordzie; osobne trofeum DO DECYZJI MAĆKA.

## Decyzja (build 0.97.32)

- Lords III: każdy boss ma jedno echo (`CONFIG.pact.lords.echo`, kod `src/11g_echo.js`):
  | Gospodarz | Echo (dawca) | Fazy | Liczby |
  |---|---|---|---|
  | Warden | deszcz żaru Kilna: 4 loby (Kiln ma 5–8), pierwszy w gracza | 2–3 | obr. 12, promień 50, lot 1.0 + 0.15 s, ≥ 60 px od ścian |
  | Kiln | marsz 3 uderzeń Wardena od krawędzi maszyny w gracza | tylko 2 | obr. 22, promień 78, opóźnienie 0.65 + 0.15 s |
  | Thornmother | pierścień 8 kul Wardena (przejdź przez lukę) | 2–3 | obr. 12, jak u Wardena |
  | King | 3 linie korzeni Thornmother od Kinga przez salę | tylko 2 | obr. 16, szer. 26, telegraf 0.95 + 0.15 s |
- Echo startuje tylko, gdy gospodarz jest bezczynny i właśnie wybierałby atak; jego własny wybór czeka do końca echa (chodzi). Pierwsze echo 4 s po zmianie fazy, kolejne co 14 s;
  nigdy tuż po trafieniu gracza (nietykalność po trafieniu); przerwane, gdy gospodarz zmieni stan (garda Kinga, zmiana fazy).
- Czytelność: 0.7 s przed echem pierścień w kolorze dawcy pod gospodarzem; pod paskiem HP „Echo of the Kiln Colossus” (kolor dawcy); `src` w logu i na ekranie śmierci, np.
  „The Hollow Warden: echo of the Kiln Colossus's rain”. Bez barwienia ciała (#83).
- Lab: nowe sceny benchu `lords3w` (Warden) i `lords3k` (King) z Lords III (nowe id, stare sceny bez zmian).
- Ranga < III: żaden kod echa nie działa, zero losowań `G.rng` (replay Paktu 0 i Lords I–II bez zmian).

## Co sprawdzi playtest

- Czy echo jest czytelne (pierścień, napis) i czy kiedykolwiek nakłada się na telegraf gospodarza (log `echo:*`, obrażenia od echa).
- Czy III jest trudniejsza od II, a nie łatwiejsza (czas walki, obrażenia; Tomasz: okno bicia w trakcie echa).
- King F2: korzenie za kolumnami dworu (#29) – czy telegraf widać.

## Jak cofnąć

Ranga III to tylko `max: 3` w `PACT` i `CONFIG.pact.lords.echo`; ustaw `max: 2` (zapisane rangi zostaną przycięte przy wczytaniu) albo `git revert`.
