# Noc 2026-10-15: raport

> **Zmergowane do `main` 2026-10-15** (razem z poprawkami dnia 0.97.40–0.97.44). Pliki robocze nocy (`STATE.md`, `NEXT_PROMPT.md`) usunięte przy sprzątaniu; są w historii git. Bieżący stan: `docs/STATUS.md`.

Pracowałem sam (23:35–05:30, potem tura 2 05:42–07:45) na gałęzi `night/2026-10-15` w repo `smiercismieh/hollowdeep`, z „radą doradców” (5 person w `docs/council/`).
Wszystko jest na GitHubie na tej gałęzi; `main` i folder na Twoim PC są nietknięte.
Testowane tylko headless (Chromium bez GPU, bez dźwięku): regresja ALL PASSED po każdym buildzie, zrzuty ekranu huba, Kuźni, Volley i korzeni Kinga. Nikt tego nie zagrał.

## Buildy (jeden wiersz na build)

| Wersja | Commit | Co |
|---|---|---|
| 0.97.29 | a5879e2 | E1: hub 12 miejsc (Might / Vigor do 3, Swiftness / Quick Dash do 2, bez Keen Eye), nowe Augury i Exile (banicja boona), bramki za Pakt 2 / 4; **reset save'a (wersja 5)** |
| 0.97.30 | dd0ceda | E2: Odłamki (waluta tylko na run) i Kuźnia w każdym Threshold (6 towarów, 3 na wizytę); Shard Purse, Wider Stock (Pakt 8) |
| 0.97.31 | 9f79563 | F: warianty broni Riposte (miecz, parowanie), Volley (łuk, strzały wracają), Glyphs (kostur, pułapki); odblokowanie wygraną bronią na Pakcie ≥ 2 |
| 0.97.32 | 21345d0 | D.2: Wrathful Lords III – każdy boss pożycza atak innego (echo) |
| **Tura 2 (rano, 05:42–07:45, po restarcie Twojego komputera)** | | decyzja 004 (faza D) |
| 0.97.33 | 6fc0e41 | karta wyniku: „Copy result” / C po runie (tekst do wklejenia znajomym) |
| 0.97.34 | 5631693 | siatka celów: ekran Paktu → Goals (broń / wariant × Pakt 0–30, następny cel) |
| 0.97.35 | 9a1e348 | Lab: wariant broni dla startu od etapu, scena benchu Volley; King bez gardy w trakcie echa korzeni, kolumny przezroczyste nad nimi |
| 0.97.36 | 0864828 | **Weekly Descent**: wspólny run tygodnia (UTC), broń i Pakt z seeda, bez ulepszeń / wariantów / Emberów, własne strumienie RNG sal / ofert, rekord pierwszego i najlepszego podejścia |
| 0.97.37 | db567fd | podpowiedź o Kuźni (dla tych, co widzieli kapliczkę), „Next goal” pod Descend, Codex, log `week`, `logsum.py` linia `night:` |
| 0.97.38 | cb6684d | bot kupuje w Kuźni (tylko pomiary) i przywołuje strzały Volley; pierwsza tabela bota (aneks 2 decyzji 004) |
| 0.97.39 | 4f2f316 | Riposte nie paruje wybuchów wokół ciała (tupnięcie, skok, wydech, pierścień, obrót, uderzenie Brute'a) |

**Tagi:** proxy tej sesji odrzuca push tagów (HTTP 403, także przez API), więc tagów `v0.97.29`–`v0.97.39` nie ma na GitHubie. Załóż je u siebie po `git fetch` (komendy dla 0.97.33+ ze skrótami commitów z tabeli):
`git tag v0.97.29 a5879e2 && git tag v0.97.30 dd0ceda && git tag v0.97.31 9f79563 && git tag v0.97.32 21345d0 && git tag v0.97.33 6fc0e41 && git tag v0.97.34 5631693 && git tag v0.97.35 9a1e348 && git tag v0.97.36 0864828 && git tag v0.97.37 db567fd && git tag v0.97.38 cb6684d && git tag v0.97.39 4f2f316 && git push --tags`

Każdy commit zawiera archiwum `dist/versions/hollowdeep-v<wersja>.html`, więc każdą wersję otworzysz bez przełączania gałęzi (po merge'u wszystkie są w `dist/versions/`).

## Najważniejsze decyzje rady (z uzasadnieniem i zdaniami odrębnymi)

Pełne: `docs/decisions/001-hub-i-ekonomia.md`, `002-warianty-broni.md`, `003-spaczeni-wladcy.md`, `004-faza-d.md` (każda: opcje, kto za czym, liczby oznaczone policzone / zgadnięte, co sprawdzi playtest, jak cofnąć).

1. **Dwie waluty, nie trzy.** Embery = hub, Odłamki = tylko run (przepadają, bez mnożnika Paktu). Pieczęcie za Pakt (Tomasz) odrzucone (Ola: trzecia waluta = zamyka kartę); nagrody za Pakt to odblokowania kafelków i wariantów.
2. **Płaskie bonusy przycięte, nie wycięte** (Kuba chciał wyciąć Might; Ola: to jej postęp po przegranej; Marta: limit +15% / +30 HP). Hub kosztuje teraz ok. 7 080 (było 3 845): cel 5–8 runów dobrego gracza.
3. **Kuźnia tylko w Threshold**, bez nowych drzwi (4 z 5 person). Ceny 40–140, ok. 110–150 Odłamków na biom: 1–2 zakupy na wizytę.
4. **Krzywa Paktu 0 WSTRZYMANA** (E3). Naiwny replay 17 runów z logów: każda globalna zmiana (+10–30% obrażeń w biomach 2–4 albo leczenie ×0.85) zabija miecz w 8 z 9 replayów, a łuku / kostura prawie nie rusza. Utrudnianie Paktu 0 karałoby nowicjusza (broń startowa) i nie ruszyłoby Ciebie. Zdanie odrębne: Marta (chce krzywej od razu).
5. **Warianty:** Riposte zamiast Twin Fangs (Kuba, Marta, Tomasz: Twin Fangs = liczby i procki; zdanie odrębne Oli: okno parowania to dla niej ściana), Volley zamiast Hunter's Mark (Mark ×2 na bossie = dominacja), Glyphs zamiast Orbit (Orbit = auto-damage). Odblokowanie: mediana propozycji, Pakt ≥ 2.
7. **Faza D (tura 2):** karta wyniku i Weekly Descent jako para (4 z 5 person: karta bez wspólnego seeda to chwalenie się, seed bez karty nic nie daje). Warunek rady dla seeda: **osobne strumienie RNG** dla sal / ofert, inaczej „ten sam run” rozjeżdża się po pierwszym krytyku; zrobione tylko w trybie tygodnia, więc gra bazowa i replay Paktu 0 bez zmian. Pakt tygodnia z ręcznie dobranej listy (Marta), bez ulepszeń huba (Kuba, Tomasz), pierwsze podejście liczone osobno (Ola, Marta). Przekucie gniazda odrzucone (4 z 5). Zdanie odrębne Agnieszki: seed tygodnia dopiero, gdy znajomi zaczną wymieniać się kartami.
6. **Echo zastępuje atak bossa** (nigdy dwa telegrafy naraz), ale w pełnej sile dawcy (obawa Kuby, że III będzie łatwiejsza od II). Pary: Warden ← deszcz Kilna, Kiln ← marsz Wardena (tylko F2), Thornmother ← kule Wardena, King ← korzenie (tylko F2, nigdy F3). Zdanie odrębne Marty: King ← marsz uderzeń.

## DO DECYZJI MAĆKA

- Krzywa Paktu 0: (a) globalnie (kosztem miecza), (b) balans broni w 0.98 (łuk / kostur czyszczą komnaty za łatwo) – moja rekomendacja, (c) tylko Pakt.
- Mnożnik Emberów Paktu 0.10 → 0.03 / punkt i boss ×1.35 tylko na Embery z biomu (Tomasz: dziś „nie bankować” dominuje). Bez zmian.
- Riposte: odbijanie sparowanych pocisków (dziś znikają).
- Nagroda za pierwszą wygraną wariantem: dziś znak ✦ i rekord; Kuba proponuje nowy augment w puli.
- Lords III: pula 2 ech na bossa losowana na run (Kuba), osobne trofeum za wygraną z Lords III.
- Loadout huba: 3 aktywne ulepszenia wybierane przed runem (Kuba).

## Kolejność testowania i co sprawdzić

Save zresetuje się przy pierwszym uruchomieniu 0.97.29+ (wersja 5); rekordy Paktu, ustawienia i log zostają. Pakt jest więc od razu otwarty, jeśli miałeś rekordy.

1. **0.97.39 (najnowszy, zawiera wszystko)** – graj zwykle:
   - hub 3 × 4: czytelność, ceny, kafelki „Win at Pact N”;
   - Threshold: Kuźnia (stań na kowadle), co kupujesz, ile Odłamków zostaje;
   - po wygranej na Pakcie ≥ 2: przełącznik wariantu na karcie broni; zagraj każdym wariantem;
   - Pakt z Wrathful Lords III: czytelność echa i czy kiedykolwiek nakłada się na atak bossa;
   - po runie „Copy result”, ekran Paktu → Goals, hub → Weekly (z kolegą: ten sam kod tygodnia, te same sale; porównajcie karty).
2. Lab (`?lab=1`): bench pełny (nowe sceny `lords3w`, `lords3k`, `volley`); start od etapu z wariantem (wiersz Variant) – szybki test Riposte / Volley / Glyphs bez odblokowania.
3. Jeśli coś w buildzie jest złe, otwórz archiwum wcześniejszej wersji z `dist/versions/`, żeby zawęzić, który build to zepsuł.

Szczegółowe punkty: `docs/TEST_BACKLOG.md` (sekcje 0.97.29–0.97.39). Logi czytaj `python tools/logsum.py` (nowa linia `night:`).

## Znane problemy i ryzyka (szczegóły w `docs/KNOWN_ISSUES.md`)

- Wszystkie nowe liczby zgadnięte (ceny, przychód Odłamków, okno parowania, Volley, glify, echa). Bot nie używa Kuźni, banicji ani wariantów, więc tabela `--balance` niczego z nocy nie mierzy.
- Reset save'a (wersja 5): stracisz Embery i ulepszenia (świadomie, decyzja 001).
- Starszy build zapisujący klucz Paktu usunie rekordy wariantów (`bestV`).
- Riposte paruje też duże ciosy z ciała bossa z bliska (reguła „źródło ≤ 110 px”).
- Tagi nie wypchnięte (proxy).
- Weekly: te same sale i oferty tylko na tym samym buildzie; fale mogą się minimalnie różnić, bossowie i krytyki losowe dla każdego; oszustwa offline nie zablokujesz.
- Bot (soak w trybie boga) przechodzi grę każdym wariantem i z Lords III bez błędów. Od 0.97.38 umie kupować w Kuźni (flaga) i przywoływać strzały; nie umie parować. Pierwsza tabela (n = 3, szum): Kuźnia bez widocznej różnicy, Volley nie słabszy od łuku, Glyphs bot gra gorzej niż runą (aneks 2 decyzji 004).
- Dlaczego noc stanęła: sesja działała w chmurze, nie na Twoim komputerze; przez ok. 4 h nie odpowiadał klasyfikator uprawnień narzędzi (każde polecenie było odrzucane), a zaplanowane wznowienia dotarły dopiero po jego powrocie. Restart komputera tego nie spowodował.

## Jak wziąć gałąź do folderu

W Git Bash (`cd /c/Users/Runpecik/Hollowdeep`):

```
git fetch origin
git checkout night/2026-10-15      # przetestuj dist/hollowdeep.html
git checkout main
git merge night/2026-10-15
git push
```

Cofnięcie jednego buildu: `git revert <commit>` (np. `git revert 9f79563` zdejmuje warianty; revert 0.97.29 przywraca stary hub, ale save w wersji 5 starszy build i tak wyzeruje). Kilka zmian ma też przełącznik w CONFIG: `CONFIG.forge.on`, `CONFIG.variants.on`, `max` rangi Lords w `PACT`.

Uwaga: na tej gałęzi nie ma Twoich ewentualnych zmian z folderu z 2026-10-14 po commicie 33aaeb5 (v0.97.28). Jeśli coś zmieniałeś lokalnie, `git status` przed checkoutem.
