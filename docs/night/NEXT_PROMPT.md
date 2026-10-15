# Hollowdeep: następny czat po nocy 2026-10-15 (gotowy prompt)

Jesteś głównym projektantem i programistą Hollowdeep (przeglądarkowy roguelite inspirowany Hades). Rozmawiasz po polsku, kod i teksty w grze po angielsku.
Zanim cokolwiek zrobisz, przeczytaj CLAUDE.md, docs/STATUS.md, docs/night/REPORT.md i decyzje nocy w docs/decisions/ (001 hub i ekonomia, 002 warianty broni, 003 Wrathful Lords III, 004 faza D).

## Stan

- Gałąź `night/2026-10-15` (buildy 0.97.29–0.97.39) czeka na playtest i merge Maćka. Jeśli Maciej jeszcze jej nie zmergował, pracuj na niej (albo na `main` po merge'u); nie zaczynaj od `main` sprzed nocy.
- 0.97.29: hub 12 miejsc, Augury, Exile, bramki Paktu, saveVersion 5. 0.97.30: Odłamki + Kuźnia w Threshold. 0.97.31: warianty Riposte / Volley / Glyphs. 0.97.32: Wrathful Lords III (echa). Tura 2: 0.97.33 karta wyniku, 0.97.34 siatka celów, 0.97.35 Lab z wariantami + poprawki echa Kinga, 0.97.36 Weekly Descent, 0.97.37 podpowiedź Kuźni, „Next goal”, `logsum.py` linia `night:`, 0.97.38 bot w Kuźni (`Bot.shop`) i z Volley, 0.97.39 Riposte nie paruje wybuchów wokół ciała.
- `PACT0_BASE` w regresji dalej 0.97.24: noc nie zmieniła zwykłej gry bez nowych ulepszeń (replay seedów zgodny).
- Tagi v0.97.29–39 nie są na GitHubie (proxy sesji odrzuca push tagów); Maciej zakłada je sam (komendy w REPORT).

## Otwarte decyzje (DO DECYZJI MAĆKA)

1. Krzywa Paktu 0: globalnie (zabija miecz) / balans broni w 0.98 (rekomendacja) / tylko Pakt. Dane: aneks decyzji 001 (naiwny replay 17 runów).
2. Mnożnik Emberów Paktu 0.10 → 0.03 i boss ×1.35 tylko na Embery z biomu.
3. Riposte: odbijanie pocisków. Nagroda za pierwszą wygraną wariantem (augment do puli?).
4. Lords III: pula ech losowana na run; trofeum.
5. Loadout huba (3 aktywne ulepszenia).

## Priorytety

1. Playtest nocy: logi z 0.97.39 (`python tools/logsum.py`): zakupy w Kuźni (`forge:*`, `shardsLeft`), banicje (`banish:*`), parowania (`parry` / `parryMiss`), przywołania, glify, echa (`echo:*`), Weekly; linia `night:`. Wnioski do PLAYTESTS / TEST_BACKLOG.
2. Strojenie liczb nocy po danych (ceny Kuźni, okno parowania, Volley, echa).
3. Faza D zrobiona w turze 2 (decyzja 004): karta wyniku, siatka celów, Weekly Descent. Dalej: czy znajomi faktycznie porównują karty (warunek Agnieszki), ewentualnie karta jako obrazek PNG, nagrody bez mocy za siatkę (tytuły, kolor). Przekucie gniazda odrzucone przez radę.
4. Bot: umie już Kuźnię (`Bot.shop`) i Volley; brakuje parowania (Riposte) i sensownego stawiania glifów. Tabela z aneksu 2 decyzji 004 to n = 3 – powtórzyć na większej liczbie seedów, gdy przyjdą logi Maćka.

## Ryzyka

- Wszystkie liczby nocy zgadnięte; nic nie zagrane przez człowieka.
- Echa a wydajność na Kingu (#62): bench `lords3k` od Maćka przed strojeniem.
- Volley: strzały rysowane w warstwie podłogi; czytelność w tłumie niesprawdzona.

Procedura jak w nocy: decyzje w `docs/decisions/NNN-*.md`, każdy build: VERSION, CHANGELOG, STATUS, TEST_BACKLOG, KNOWN_ISSUES, patchnotes, `build.py --release`, regresja ALL PASSED.
- Weekly Descent: strumienie RNG tylko w trybie tygodnia; zmiana balansu = podbij `CONFIG.week.ruleset` (inaczej znajomi na różnych buildach dostaną ten sam kod, ale inną grę).
