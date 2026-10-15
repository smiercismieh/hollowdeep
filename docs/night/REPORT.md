# Noc 2026-10-15: raport

Pracowałem sam (23:35–05:30) na gałęzi `night/2026-10-15` w repo `smiercismieh/hollowdeep`, z „radą doradców” (5 person w `docs/council/`).
Wszystko jest na GitHubie na tej gałęzi; `main` i folder na Twoim PC są nietknięte.
Testowane tylko headless (Chromium bez GPU, bez dźwięku): regresja ALL PASSED po każdym buildzie, zrzuty ekranu huba, Kuźni, Volley i korzeni Kinga. Nikt tego nie zagrał.

## Buildy (jeden wiersz na build)

| Wersja | Commit | Co |
|---|---|---|
| 0.97.29 | a5879e2 | E1: hub 12 miejsc (Might / Vigor do 3, Swiftness / Quick Dash do 2, bez Keen Eye), nowe Augury i Exile (banicja boona), bramki za Pakt 2 / 4; **reset save'a (wersja 5)** |
| 0.97.30 | dd0ceda | E2: Odłamki (waluta tylko na run) i Kuźnia w każdym Threshold (6 towarów, 3 na wizytę); Shard Purse, Wider Stock (Pakt 8) |
| 0.97.31 | 9f79563 | F: warianty broni Riposte (miecz, parowanie), Volley (łuk, strzały wracają), Glyphs (kostur, pułapki); odblokowanie wygraną bronią na Pakcie ≥ 2 |
| 0.97.32 | (ostatni commit z „v0.97.32”) | D.2: Wrathful Lords III – każdy boss pożycza atak innego (echo) |

**Tagi:** proxy tej sesji odrzuca push tagów (HTTP 403, także przez API), więc tagów `v0.97.29`–`v0.97.32` nie ma na GitHubie. Załóż je u siebie po `git fetch`:
`git tag v0.97.29 a5879e2 && git tag v0.97.30 dd0ceda && git tag v0.97.31 9f79563 && git tag v0.97.32 <sha z git log> && git push --tags`.

Każdy commit zawiera archiwum `dist/versions/hollowdeep-v<wersja>.html`, więc każdą wersję otworzysz bez przełączania gałęzi (po merge'u wszystkie są w `dist/versions/`).

## Najważniejsze decyzje rady (z uzasadnieniem i zdaniami odrębnymi)

Pełne: `docs/decisions/001-hub-i-ekonomia.md`, `002-warianty-broni.md`, `003-spaczeni-wladcy.md` (każda: opcje, kto za czym, liczby oznaczone policzone / zgadnięte, co sprawdzi playtest, jak cofnąć).

1. **Dwie waluty, nie trzy.** Embery = hub, Odłamki = tylko run (przepadają, bez mnożnika Paktu). Pieczęcie za Pakt (Tomasz) odrzucone (Ola: trzecia waluta = zamyka kartę); nagrody za Pakt to odblokowania kafelków i wariantów.
2. **Płaskie bonusy przycięte, nie wycięte** (Kuba chciał wyciąć Might; Ola: to jej postęp po przegranej; Marta: limit +15% / +30 HP). Hub kosztuje teraz ok. 7 080 (było 3 845): cel 5–8 runów dobrego gracza.
3. **Kuźnia tylko w Threshold**, bez nowych drzwi (4 z 5 person). Ceny 40–140, ok. 110–150 Odłamków na biom: 1–2 zakupy na wizytę.
4. **Krzywa Paktu 0 WSTRZYMANA** (E3). Naiwny replay 17 runów z logów: każda globalna zmiana (+10–30% obrażeń w biomach 2–4 albo leczenie ×0.85) zabija miecz w 8 z 9 replayów, a łuku / kostura prawie nie rusza. Utrudnianie Paktu 0 karałoby nowicjusza (broń startowa) i nie ruszyłoby Ciebie. Zdanie odrębne: Marta (chce krzywej od razu).
5. **Warianty:** Riposte zamiast Twin Fangs (Kuba, Marta, Tomasz: Twin Fangs = liczby i procki; zdanie odrębne Oli: okno parowania to dla niej ściana), Volley zamiast Hunter's Mark (Mark ×2 na bossie = dominacja), Glyphs zamiast Orbit (Orbit = auto-damage). Odblokowanie: mediana propozycji, Pakt ≥ 2.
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

1. **0.97.32 (najnowszy, zawiera wszystko)** – graj zwykle:
   - hub 3 × 4: czytelność, ceny, kafelki „Win at Pact N”;
   - Threshold: Kuźnia (stań na kowadle), co kupujesz, ile Odłamków zostaje;
   - po wygranej na Pakcie ≥ 2: przełącznik wariantu na karcie broni; zagraj każdym wariantem;
   - Pakt z Wrathful Lords III: czytelność echa i czy kiedykolwiek nakłada się na atak bossa.
2. Lab (`?lab=1`): bench pełny + `lords3w` / `lords3k` (wydajność echa na Twoim GPU).
3. Jeśli coś w buildzie jest złe, otwórz archiwum wcześniejszej wersji z `dist/versions/`, żeby zawęzić, który build to zepsuł.

Szczegółowe punkty: `docs/TEST_BACKLOG.md` (sekcje 0.97.29–0.97.32).

## Znane problemy i ryzyka (szczegóły w `docs/KNOWN_ISSUES.md`)

- Wszystkie nowe liczby zgadnięte (ceny, przychód Odłamków, okno parowania, Volley, glify, echa). Bot nie używa Kuźni, banicji ani wariantów, więc tabela `--balance` niczego z nocy nie mierzy.
- Reset save'a (wersja 5): stracisz Embery i ulepszenia (świadomie, decyzja 001).
- Starszy build zapisujący klucz Paktu usunie rekordy wariantów (`bestV`).
- Garda Kinga może wejść w trakcie echa korzeni; korzenie rysują się pod kolumnami.
- Riposte paruje też duże ciosy z ciała bossa z bliska (reguła „źródło ≤ 110 px”).
- Tagi nie wypchnięte (proxy).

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
