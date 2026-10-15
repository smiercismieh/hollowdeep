# Hollowdeep

Przeglądarkowy roguelite akcji (inspiracja: Hades). Jeden plik HTML, bez instalacji.

- **Aktualizacja:** kliknij dwa razy `aktualizuj.bat` – pobiera najnowszą wersję z GitHuba (bez nadpisywania Twoich zmian) i zakłada tagi wersji.
- **Granie:** otwórz `dist/hollowdeep.html` w przeglądarce (`?debug=1` włącza klawisze debugowania). To zawsze najnowszy build.
- **Codex (wiki):** `dist/hollowdeep-wiki.html` – wszyscy wrogowie, bossowie, boony, gracz i biomy z grafiką z gry, plus podgląd animacji na żywo i arkusz póz z boku. Budowany razem z grą.
- **Log runów:** w hubie przycisk `Export log` pobiera JSON z ostatnimi 60 runami (do analizy balansu).
- **Patchnotesy:** `patchnotes/` – po polsku, jeden plik na wersję (spis w `patchnotes/README.md`).
- **Starsze wersje:** `dist/versions/hollowdeep-v<wersja>.html`, jedna kopia na każdą wersję (od 0.65).
- **Kod:** moduły w `src/`, składane przez `python tools/build.py` w `dist/hollowdeep.html`.
- **Testy:** `npm install`, potem `node tests/regression.js` (`--balance` dodaje tabelę balansu z botów).
- **Dokumentacja:** `CLAUDE.md` (zasady pracy), `docs/STATUS.md` (stan i backlog), `docs/ARCHITECTURE.md` (mapa kodu, strojenie), `docs/PLAYTESTS.md`, `docs/CHANGELOG.md`.
