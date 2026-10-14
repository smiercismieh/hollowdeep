# Brief 002: Faza F – warianty broni (Hollowdeep)

Kontekst gry: jak w briefie 001 (`docs/decisions/briefs/001-hub-ekonomia.md`). Po fazie E: hub 12 ulepszeń (Augury, Exile, Shard Purse, Wider Stock
za Pakt 2 / 4 / 8), Odłamki i Kuźnia w Threshold. Krzywa Paktu 0 wstrzymana (każda globalna zmiana zabija miecz, a łuku / kostura nie rusza).

## Bronie dziś
- **Blade** (startowa): kombo 3 ciosów (20 / 20 / 32 obr., łuk 100–110°, zasięg 70–78 px; trzeci z wypadem i dużym odrzutem); specjal (RMB):
  wypad + wirujący atak (35 obr., promień 90, odnowienie 5 s). Najtrudniejsza: Maciej kończy nią bossów z kilkoma HP.
- **Bow:** stuk co 0.4 s (18 obr.), przytrzymanie 0.8 s = strzał ×2 przebijający wszystkich w linii; specjal: wachlarz 3 strzał (22). Ruch ×0.55 przy ładowaniu.
- **Staff:** przytrzymanie = serie 3 pocisków (7 obr., ok. 450 px), każde trafienie daje ładunek (Charge, max 12); specjal: runa pod kursorem (do 320 px),
  wybucha po 0.75 s, 26 + 3.5/ładunek obr., promień 78 + 2/ładunek, zużywa ładunek; pełna przerywa zamachy.
- Boony w gniazdach Attack / Special / Dash działają na każdą broń (np. podpalenie przy ataku, zamrożenie przy specjalu). Augmenty mogą być tylko dla broni.

## Zadanie (plan Maćka)
- Po **jednym wariancie na broń** na start. Wariant **zmienia zasady, nie liczby** (inspiracja: postacie w Brotato, aspekty broni w roguelite'ach – mechanika, bez kopiowania nazw).
- Pierwsza wygrana wariantem daje unikalną nagrodę lub odblokowanie, spięte z E (hub, Pakt).
- Każdy wariant: wpis w Codeksie, test regresji, scena w Labie, jeśli zmienia obciążenie.
- Odblokowanie: rada decyduje (np. wygrana daną bronią na Pakcie ≥ N; siatka broń × Pakt w hubie jako widoczny cel).
- Tylko widok z boku; nowe efekty tanie (bez rysowania ciała drugi raz co klatkę); ataki czytelne; oryginalne nazwy.
- Koszt: jedna noc, jeden autor; najlepiej jeden build ze wszystkimi trzema (każdy wariant mały), korzystający z istniejącego kodu (pociski, runy, wypad, ogień).

## Kandydaci (moje szkice do krytyki; możecie zaproponować lepsze)
- Blade „Riposte” (parowanie): RMB to krótka zasłona (0.25 s); atak / pocisk w tym oknie odbity, następny cios ×3 (krytyk). Bez wirującego specjala.
- Blade „Twin Fangs”: kombo 5 szybkich ciosów bez trzeciego ciężkiego; każdy 3. trafienie w tego samego wroga = krwawienie (DoT).
- Blade „Tether”: rzut ostrzem (RMB) wbija się we wroga; drugi RMB przyciąga gracza do niego z cięciem.
- Bow „Volley”: bez ładowania; strzały zostają wbite w podłogę / wrogów, RMB przywołuje wszystkie z powrotem przez wrogów (obrażenia na powrocie).
- Bow „Hunter's Mark”: RMB oznacza wroga; strzały w oznaczonego ×2, zabójstwo przenosi znak na najbliższego; brak wachlarza.
- Staff „Orbit”: zamiast pocisków 3 kule krążące wokół gracza (obrażenia przy kontakcie, ładunek); RMB wystrzeliwuje je w kursor i wracają.
- Staff „Glyphs”: runa zostaje na ziemi jako pułapka (wybucha, gdy wróg wejdzie), do 3 run naraz; ładunek z serii jak dziś.

## Pytania do rady
A. Który wariant na każdą broń (albo własny) i dlaczego: co zmienia w sposobie grania, czy tworzy nieoczywiste buildy z boonami.
B. Warunek odblokowania i nagroda za pierwszą wygraną wariantem (spięte z hubem / Paktem). Czy pokazać siatkę broń × Pakt jako cel w hubie?
C. Ryzyka: czytelność, uczciwość, wydajność, kombinacje z boonami, które się psują (np. boon „atak podpala” przy nowym ataku).
D. Czerwone flagi.
