# R-008c: wypowiedzi twórców o sinkach walut i o nagrodach za wyzwania

Status: **prompt gotowy, nie wysłany** (2026-10-16). Typ: retrieval-only, tylko wypowiedzi twórców. Uzupełnia lukę z R-008 (pytania 1 i 3: zero wypowiedzi o sinkach walut, jedna o nagrodach za wyzwania).
Oczekiwanie: **niska szansa na wiele wyników**; pierwsze podejście nic nie znalazło. Dobry rezultat to także rzetelne „not found”.
Tryb w Perplexity: Research, źródła Web; model nieznany.

## Prompt (do wklejenia w całości)

```
ROLE AND GOAL
You are a research assistant doing SOURCE RETRIEVAL ONLY. Your job is to find statements made by game developers themselves and quote them. No design advice, no summaries of opinions, no recommendations. Search in English; write the report in Polish, keep quotes in the original language.

TASK
Games to cover (max 6): Hades, Hades II, Dead Cells, Vampire Survivors, Rogue Legacy 2, The Binding of Isaac.

Question 1. What have the developers said about how permanent currencies are designed: why a currency persists or is lost on death, what it is meant to be spent on, what happens when the player has bought everything, and why the economy was changed in a patch (inflation, "nothing left to buy", grind)?

Question 2. What have the developers said about optional challenges and completion goals (for example Hades Prophecies and Bounties, Dead Cells flawless boss rewards, Isaac completion marks, Vampire Survivors achievements): why the reward is cosmetic, an unlock, or extra power, and any change made because players found them grindy?

OUTPUT, one row per statement:
Game | Question (1 or 2) | Speaker (name and role) | Venue (GDC talk, interview, Steam news post, devlog, patch notes, AMA) | Verbatim quote, max 25 words | URL | Date | Format [text page | video with timestamp | podcast with timestamp].

RULES
- Only statements by the developers or the studio. Players, journalists' paraphrases, wiki summaries and fan analysis do not count; if you only have a journalist's paraphrase, put it in a separate list titled "Paraphrase only" with URL.
- The quote must really appear at the URL. For video or podcast give the timestamp; if you cannot read a transcript, mark "[unverified, no transcript]". Prefer text sources (official Steam news posts, official blogs, GDC Vault summaries, Game Developer articles, interview transcripts) over video.
- Max 8 rows per question. After each question list the sources you opened that contained no developer statement on the topic.
- Write "not found" for any game with no qualifying statement. Do not fill with general design commentary.
- No conclusions, no recommendations, no summary. At the end give only: number of rows per game, number marked unverified, list of pages you could not open.
```

## Wyniki

Otrzymane 2026-10-16, tryb Research (Perplexity), źródła Web, model nieznany. PDF 14 str.; sam PDF leży tylko w sesji.

### Zawartość (skrót)

16 wierszy: Hades 2, Hades II 2, Dead Cells 4, Vampire Survivors 3, Rogue Legacy 2 4, The Binding of Isaac 1; tylko pytanie 1 ma Isaaca „not found”. Wszystkie jako „text page”, 0 oznaczonych „unverified”. 5 stron raport sam zgłasza jako nieotwarte w pełni (Supergiant blog Hades II, 2 posty Steam, 1 ogłoszenie Vampire Survivors). „Paraphrase only”: 4 pozycje (AV Club, Engadget, The Conversation, GameSpot).

Zastrzeżenie raportu: wiele wpisów to **linie z patch notes opisujące zmianę**, a nie uzasadnienie. Wypowiedzi twórców o tym, **dlaczego** waluta jest trwała lub tracona, i o sytuacji „nie ma już co kupować”: **brak dla wszystkich gier**. Zgodnie z oczekiwaniem ten temat rzadko jest omawiany publicznie.

### Wnioski sesji

**Weryfikacja (otwarto 6 źródeł, które potwierdziły 6 z 16 wpisów).**

| Wpis | Wynik |
|---|---|
| Dead Cells, Update 11 (2018-11-08): „recycling no longer breaks the whole economy” | ✓ dosłownie; dotyczy skalowania zysku z recyklingu (cena odsprzedaży zamiast ceny zakupu), czyli ekonomii w runie, nie trwałej waluty. |
| Dead Cells, Update 11: „You may also get legendaries as rewards of advanced challenges, like beating a boss without getting hit.” | ✓ dosłownie. **Ważne dla Feats:** bez trafienia pokonany boss dawał w 2018 **przedmiot Legendary, czyli moc**, a nie tylko kosmetykę (w R-008 wiki opisywała stroje jako nagrodę za flawless). Nie wiem, czy to później zmieniono; nie sprawdzałem. |
| Dead Cells, Brutal Update: „The Collector can no longer upgrade items using Cells. For now, his only role is to unlock new content.” | ✓ dosłownie. Data: strona nie podaje jej przy tym zdaniu (najwcześniejsza datowana wersja na stronie: Update 4.0, 2017-11-02). Twórcy rozdzielili waluty trwałej od ulepszania przedmiotów: Cells tylko odblokowują treści. |
| Rogue Legacy 2, Winter Gifts (2021-12-20): „As more content gets added the economy becomes a little more unstable.” | ✓ |
| Rogue Legacy 2: „This was turned on … as a temporary bonus to help people catch up (when these resources were too rare).” | ✓ Dodatkowo z tej samej strony: bonus miał trwać 3 tygodnie, a został prawie rok. |
| Rogue Legacy 2: „Purchasing new Gear and Runes now cost their corresponding resource (Ore/Aether) on top of gold, even at their starting level.” | ✓ Uzasadnienie na stronie: pokazać nowym graczom, do czego służą te zasoby, bo wcześniej uczyli się tego dopiero w NG+1. |
| Vampire Survivors 1.1.0 (raport: 2022-11-23): „…tag them as EXTRA achievements.” | **niepotwierdzone**: treść posta nie była w odczycie, a metadane Steam podają 2022-11-24. |
| Rogue Legacy 2, Ryan Lee, „Dreams” (raport: Swan Song, 2023-04-28) | **niepotwierdzone, możliwa pomyłka:** zdanie nie występuje na stronie patch notes v1.0.0 (z datą „Apr 28”); mogło być w innej aktualizacji. |
| Pozostałe 8 (Hades 2, Hades II 2, Dead Cells skiny, Vampire Survivors 2025 i strona poncle, Isaac Dedication) | niesprawdzone. Wpis „Gather gold in each run…” to tekst marketingowy ze strony gry, nie uzasadnienie designu. |

**Dodatek ze sprawdzenia (nie z raportu):** w patch notes Rogue Legacy 2 v1.0.0 jest zdanie „The gold economy is in a pretty good spot right now, but it still highly favours skilled players over the average ones.” Przeczytałem je z krótkiego odczytu strony, więc przed użyciem warto je otworzyć w całości. Jeśli się potwierdzi, to jest jedyna wypowiedź twórców w tym zestawie o tym, że **ekonomia faworyzuje biegłych graczy**, co bezpośrednio dotyczy naszej obserwacji z logu Michała (hub wykupiony w ok. 5 runach).

**Co z tego można wziąć (dane, nie decyzje; pewność: niska do średniej, mała próba):**
1. **Dead Cells oddzielił trwałą walutę od mocy** (Collector tylko odblokowuje treści). Przykład na jedną z opcji do D6; nic nie mówi o tym, czy gracze to lubili.
2. **Rogue Legacy 2 samo przyznaje, że ekonomia „psuje się” wraz z dodawaniem treści** i że tymczasowy bonus zostawiono na prawie rok. Wniosek dla nas: każda zmiana ekonomii (dodanie treści do huba, nowe modyfikatory) wymaga ponownego sprawdzenia, ile runów do wykupienia, a bonusy „tymczasowe” trzeba oznaczać datą wygaśnięcia.
3. **Dead Cells nagradzał flawless bossa przedmiotem Legendary (moc).** Nasze Feats mają „no power, just proof”. Różnica jest świadoma, ale to jedyny wypowiedziany przez twórców przykład, a miał moc, nie kosmetykę.
4. **Vampire Survivors:** dwa wpisy dotyczą zmartwienia twórcy, że nowe osiągnięcia psują „100% completion” (oba wpisy z tego raportu są niepotwierdzone; potwierdzone jest tylko wcześniejsze zdanie z R-008: twórca przeprasza graczy za utratę 100% osiągnięć po dodaniu nowych). Dla naszych Feats: jeśli zestaw 15 będzie się powiększał, licznik „0 of 15” zmieni znaczenie; rozwiązanie z VS to osobna kategoria „EXTRA” (niepotwierdzone).
5. **Wniosek ogólny:** nie ma publicznych wypowiedzi twórców o sinkach po wykupieniu ulepszeń w żadnej z 6 gier; D6 trzeba rozstrzygnąć własnymi danymi z runów, nie badaniem zewnętrznym. Dalsze zlecenie R-008c nie ma sensu.
