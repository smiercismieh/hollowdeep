# Brief 003: Faza C – Wrathful Lords III („Spaczeni Władcy”)

Kontekst: brief 001. Pakt ma modyfikator Wrathful Lords (koszt 2 / ranga): I = fazy bossów przy 75% / 45% HP, II = + odpoczynek bossów ×0.75. Ranga III (plan D.2):
**na najwyższej randze każdy boss przejmuje jeden atak innego bossa z gry** (inspiracja mechaniką z innych gier, bez kopiowania).

Bossowie i ich ataki (skrót):
- **Hollow Warden** (biom 1, brawler): zamach, tupnięcie, szarża, pierścień 8 pocisków (fazy 1, 3), marsz 3 uderzeń w ziemię w linii (fazy 2–3), przywołanie, skok.
- **Kiln Colossus** (biom 2, pozycja wokół maszyny): dech ognia (stożek), wydech na stojących z tyłu, promienie, **deszcz żaru** (5–8 pocisków lobem w gracza i wokół, okręgi na ziemi, lot 1 s, promień 50), lawa, uderzenie ze szczelinami, Palacze.
- **Thornmother** (biom 3, cele i priorytety): **linie korzeni** (3–4 linie od niej przez salę, telegraf 0.95 s, szer. 26, dł. 760), pierścień cierni (anty-przytulanie), nasiona (lob + chmura zarodników), bicz, strąki, Kwiat Serca.
- **Eclipsed King** (biom 4, pojedynek): seria cięć, garda z ripostą, wypad, obrót, fale światła, **filary** (światło spada na gracza i wokół), sierpy księżyca, Rozdarcie X.

Najtańsza technika (kod): „echo” – osobny zegar bossa; gdy boss stoi w stanie bezczynności i miałby wybrać atak, zamiast tego odpala echo (krótki telegraf na bossie w kolorze dawcy,
potem atak dawcy złożony z istniejących systemów: okręgi lobów, uderzenia w ziemię, pierścienie pocisków, linie). Boss w tym czasie tylko chodzi (nic własnego nie nakłada).

## Moja propozycja par (do krytyki)
- Warden ← deszcz żaru Kilna (od fazy 2), Kiln ← marsz uderzeń Wardena (od fazy 2), Thornmother ← pierścień pocisków Wardena albo filary Kinga (od fazy 2), King ← linie korzeni Thornmother (od fazy 2).
- Każde echo w kolorach dawcy, `src` w logu („The Hollow Warden: echo of the Kiln's rain”), zegar ok. 12 s, liczby ok. 70–80% oryginału (skalowane mnożnikiem biomu gospodarza).

## Pytania
A. Pary i faza, od której echo wchodzi. B. Uczciwość: kiedy echo nie może się pojawić (nakładanie na telegrafy gospodarza, ściany, F3 Kinga)? C. Liczby (częstość, obrażenia). D. Nagroda za wygraną z Lords III (bez mocy). E. Czerwone flagi.
