# Decyzja 006: zapis runu przy wejściu do pokoju (0.97.46, 2026-10-15)

Źródło: Maciej, 2026-10-15: kilka razy przez przypadek zamknął kartę albo kliknął Wstecz w trakcie runu. Propozycja w czacie, decyzje Maćka tego samego dnia („lecimy z Twoimi rekomendacjami”).

## Stan przed zmianą (z kodu)

- `RunLog.checkpoint()` zapisywał run do logu po każdym pokoju, a przy starcie `recover()` wpisywał go jako `quit`. Wznowić się nie dało.
- Zamknięcie karty kosztowało 100% niesionych Emberów: `bankRun` woła tylko śmierć, wygrana i Abandon (tu zostaje połowa).
- Stan `G.rng` (mulberry32) siedział w domknięciu i nie dało się go zapisać; strumienie Weekly i Kuźni są liczone z ziarna, więc zapisu nie potrzebują.

## Decyzje Maćka

1. **Punkt zapisu:** tylko przy wejściu do pokoju (po zamknięciu poprzedniego w logu, przed pierwszym losowaniem nowego). Wznowienie odbudowuje pokój dokładnie, walka idzie od nowa z HP z wejścia. Drugi punkt (po nagrodzie) odrzucony: więcej stanu (arena, drzwi, pickupy), więcej miejsc na błąd.
2. **Save-scumming dozwolony**, ale widoczny: `resumes` w logu, `ev.resume` w pokoju, „resumed ×n” na karcie wyniku. **Weekly:** wznawianie dozwolone, rekord tygodnia dostaje `resumes` (rekomendacja przyjęta w ramach „lecimy z rekomendacjami”).
3. **Zapis z innej wersji gry** (`VERSION` albo `saveVersion`) nie jest wczytywany, tylko porzucany z połową Emberów, jak Abandon. Bez migracji (jak decyzja z 0.72 o save’ach).
4. **Pytanie przeglądarki** („Opuścić stronę?”) w trakcie runu przy zamknięciu karty i Wstecz; **bez pytania przy F5** (Maciej: skoro jest zabezpieczenie, odświeżenie nie pyta). F5 / Ctrl+R wykrywane z klawiatury; przycisk odświeżania na pasku przeglądarki nie da się odróżnić od zamknięcia, więc pyta.

## Co wyszło w implementacji

- Shrine bankuje do save’a od razu, więc snapshot z wejścia do Threshold oddałby Embery drugi raz: `Suspend.afterShrine` poprawia snapshot (regresja to sprawdza).
- Regresja odbudowuje każdy pokój dwóch pełnych runów w świeżej karcie i porównuje wszystkie pola G dające się zapisać w JSON: tak wyszło, że stan fal (`wave`, `budget`…) i `lastShotSlot` przechodzą przez pokoje bez walki, więc są w snapshocie.
