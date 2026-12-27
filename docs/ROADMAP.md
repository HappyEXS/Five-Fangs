# Roadmap – Five Fangs

Milestone'y rozbite na zadania wielkości 0,5–2 dni. Każdy milestone kończy się działającym, wdrożonym buildem. Po ukończeniu zadania zmień jego status w tym pliku.

Statusy: `—` do zrobienia · `w toku` · `gotowe`.

Każde zadanie kończy się przejściem `pnpm typecheck && pnpm lint && pnpm test && pnpm validate-content`; poniższe kryteria są dodatkowe.

## Etap planowania

| Zadanie | Status |
|---|---|
| Uzgodnienie pytań otwartych, dokumenty planistyczne, ADR 0001–0010 | gotowe (2026-10-02) |

## M0 – Fundamenty i deploy (ok. 6 dni)

Cel: puste, ale kompletne repozytorium z CI i działającym deployem na Render.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M0-1 | Repozytorium i narzędzia: `git init`, pnpm (Corepack, `packageManager`), `.node-version`, TypeScript strict, Vite z `base: './'`, Biome, Vitest | 0,5 | `pnpm dev` pokazuje pustą stronę; `typecheck`, `lint`, `test` przechodzą | gotowe |
| M0-2 | Struktura katalogów i granice modułów (własny skrypt, ADR 0012; `pnpm deps:check`) | 0,5 | Celowo zabroniony import (np. `sim` → `render`) powoduje błąd `deps:check` | gotowe |
| M0-3 | `core`: matematyka całkowita, hash FNV-1a, pętla stałego kroku (akumulator, limit skoku, mnożnik prędkości, pauza), pule, RNG dla kosmetyki | 1,5 | Testy jednostkowe; pętla testowana na sztucznym zegarze | gotowe |
| M0-4 | Pusta scena: canvas 1280×720 z letterboxem i DPR ≤ 2, nakładka Preact, szkielet i18n (PL/EN) | 0,5 | Strona skaluje się poprawnie przy zmianie okna; tekst testowy w obu językach | gotowe |
| M0-5 | Wersja builda: `version.json`, `define`, numer wersji na ekranie | 0,5 | `dist/version.json` zawiera wersję, skrót commita i datę | gotowe |
| M0-6 | Obsługa błędów ładowania: wspólna funkcja dla dynamicznych importów, bufor błędów w pamięci | 0,5 | Test: nieudany import pokazuje komunikat o nowej wersji | gotowe |
| M0-7 | CI (`ci.yml`): wszystkie kroki z [DEPLOY.md §5](DEPLOY.md), `scripts/check-size.ts`, test czystości `dist/` | 1 | CI zielone na PR; sztucznie zawyżony plik powoduje błąd `check:size` | w toku: wszystkie kroki przechodzą lokalnie, workflow czeka na pierwszy push |
| M0-8 | Deploy: weryfikacja limitów Render, `render.yaml`, `public/_headers`, `smoke.yml`, sprawdzenie nagłówków `curl -I`, uzupełnienie DEPLOY.md i ADR 0006 | 1 | Gra dostępna pod `onrender.com`; smoke check zielony; wszystkie pozycje **[do potwierdzenia]** w DEPLOY.md uzupełnione | w toku: konfiguracja i skrypty gotowe i sprawdzone lokalnie; zostają kroki z [DEPLOY.md §6](DEPLOY.md) wymagające konta Render |

## M1 – Symulacja headless (ok. 14 dni)

Cel: pełna logika walki w Node, z treścią testową, testami golden i raportem balansu. Bez grafiki.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M1-1 | Typy i stan sim: `UnitSpec`, `ArenaSpec`, `BattleSetup`, `BattleState`, `createBattle`, hash stanu | 1 | Jednostki stoją na slotach; hash stabilny między uruchomieniami | gotowe |
| M1-2 | Treść: schematy i kompilacja areny, typów ataków i jednostek; `pnpm validate-content`; jednostki testowe (swordsman, archer) | 1,5 | Walidator odrzuca błędne odwołanie i `attackInterval < swingTicks`; testy wzorów kompilacji | gotowe |
| M1-3 | Decyzje i ruch: wybór celu, blokada celu w zamachu, ruch niezależny od sojuszników | 1 | Testy: remis odległości, sojusznicy mijają się i nachodzą na siebie, brak mijania się wrogów | gotowe |
| M1-4 | Ataki melee i rozstrzygnięcie: zamach i odstęp, kolejka zmian, śmierci, koniec walki, limit czasu | 1,5 | Testy: jednoczesna śmierć, cel ginie w trakcie zamachu, limit czasu = przegrana | gotowe |
| M1-5 | Pociski fizyczne: wystrzał, test trafienia względnego, pierwszy na drodze, wygaśnięcie | 1,5 | Testy: cel ginie w locie, wróg idący naprzeciw nie przeskakuje pocisku, remis pozycji | gotowe |
| M1-6 | Odrzut: statystyka `knockback`, kolejka odrzutu, przesunięcie w rozstrzygnięciu, odrzut z pocisków | 1 | Testy: różnica statystyk i brak ruchu przy równych, suma kilku trafień w ticku, przycięcie do krawędzi pola, zamach odrzuconego trwa i trafia, wzajemne trafienie w tym samym ticku | gotowe |
| M1-7 | Zdarzenia i wynik: bufor zdarzeń, `drainEvents`, `BattleResult`, `runBattleToEnd` | 1 | Test: pełny log zdarzeń walki 1 na 1 zgodny z oczekiwanym | gotowe |
| M1-8 | Testy golden: `tests/golden/`, `pnpm test:golden`, opis procedury aktualizacji | 1 | Co najmniej 6 ustalonych walk; zmiana jednej statystyki zmienia hash | gotowe |
| M1-9 | Runner i pomiary: `scripts/run-battle.ts`, benchmark, próg pokrycia `sim` | 0,5 | > 2000 walk/s w Node, tick < 0,2 ms, pokrycie `sim` > 90% | gotowe: 2270–2380 walk/s, tick ok. 480 ns, 97% linii |
| M1-10 | Cechy pasywne, część 1: pola cech w `UnitSpec`, schemat `traits`, `periodicHeal` (self i team), zdarzenie `Healed` | 1,5 | Testy: leczenie ratuje przed śmiercią w tym samym ticku, przycięcie do `maxHp`, martwy nie jest leczony; nowe hashe golden opisane w commicie | gotowe |
| M1-11 | Cechy pasywne, część 2: `pierce` | 1 | Testy: każdy wróg trafiony najwyżej raz i każdy odrzucony; walidator odrzuca `pierce` u melee | gotowe |
| M1-12 | Progresja w danych: schematy linii, run, światów i poziomów; `resolveUnitSpec` (ranga, runy) | 1 | Testy skalowania i premii z run; walidator sprawdza komplet form i kosztów | gotowe |
| M1-13 | Skrypt balansu: `pnpm balance`, składy referencyjne, raport `reports/balance.md` | 1 | Raport dla poziomów testowych: wynik, czas, zapas HP, najniższa wygrywająca ranga | gotowe |

## M2 – Renderer i rig (ok. 12 dni)

Cel: walka widoczna na ekranie, port prototypu na docelową architekturę, piaskownica do testów.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M2-1 | Szkielet renderera: interfejs `Renderer`, integracja z pętlą, interpolacja, jednostki jako prostokąty | 1 | Walka z M1 odtwarza się płynnie przy x1/x2/x4 | gotowe |
| M2-2 | Generator części placeholder i ładowanie atlasu; warianty ciemny i biała sylwetka | 1,5 | Atlas ładowany przez import Vite; warianty generowane raz przy ładowaniu | gotowe |
| M2-3 | Rig: schemat, kompilacja kości, macierze w `Float32Array`, kolejność rysowania, odbicie dla przeciwnika, skórki | 1,5 | Postać w pozie spoczynkowej zgodna z prototypem; profiler nie pokazuje alokacji | gotowe; alokacje zmierzone w M2-10 |
| M2-4 | Klipy: schemat, kompilacja, próbkowanie smoothstep, znaczniki; port idle, walk, slash, shoot | 1,5 | Walidator sprawdza zgodność znacznika `hit` z `hitFraction` | gotowe |
| M2-5 | Sterowanie animacją ze stanu sim: mapowanie stanów, postęp ataku z sim, faza chodu z dystansu, blend pozy, śmierć | 1,5 | Trafienie w animacji wypada w ticku trafienia z sim przy każdej prędkości | gotowe |
| M2-6 | Pociski i elementy dynamiczne: pula sprite'ów pocisków, cięciwa łuku | 1 | Strzała widoczna od wystrzału do trafienia lub krawędzi pola | gotowe |
| M2-7 | Efekty: błysk trafienia, liczby obrażeń i leczenia z puli, płynne pokazanie odrzutu | 1 | Każde zdarzenie `Damaged`, `Healed` i `KnockedBack` ma efekt; brak alokacji | gotowe; alokacje zmierzone w M2-10 |
| M2-8 | Debug: pivoty i ramki, zasięgi i cele, overlay wydajności, krokowanie | 1 | Przełączane klawiszami w dev; brak w `dist/` | gotowe |
| M2-9 | Piaskownica walki: `tools.html`, dowolne składy, krokowanie, prędkość | 1,5 | Dowolna walka z testów golden daje się obejrzeć w piaskownicy | gotowe (`pnpm battle golden:<nazwa> --link`) |
| M2-10 | Pomiar wydajności i zapis wyników | 0,5 | Render klatki < 4 ms na desktopie przy 10 jednostkach; 0 alokacji w stanie ustalonym; liczby zapisane w ARCHITECTURE.md | czas klatki: gotowe (0,39 ms JS); alokacje: 285 B na klatkę zamiast 0, do decyzji w ADR 0013 |

## M3 – Edytor animacji i potok atlasów (ok. 7 dni)

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M3-1 | `pnpm atlas`: pakowanie `assets/src/` do `src/assets/generated/` (WebP + JSON z pivotami), części w 2× | 1,5 | Atlas placeholderów przechodzi przez potok; `check:size` pilnuje budżetu atlasu | gotowe (bezstratny WebP, ADR 0014; limit 1 MB na atlas sprawdza też sam `pnpm atlas`) |
| M3-2 | Edytor: podgląd postaci, wybór rigu, skórki i klipu, suwaki kątów | 1,5 | Zmiana suwaka widoczna natychmiast na postaci | gotowe (`/tools.html?view=anim`) |
| M3-3 | Edytor: oś czasu, dodawanie i usuwanie klatek kluczowych, odtwarzanie | 2 | Klip walk z prototypu daje się odtworzyć od zera w edytorze | gotowe; test odtwarza każdy klip rigu od zera operacjami edytora |
| M3-4 | Edytor: znaczniki, eksport i import JSON klipu | 1 | Eksportowany klip przechodzi `validate-content` bez ręcznych poprawek | gotowe; panel pokazuje wynik walidacji treści na żywo |
| M3-5 | Druga skórka placeholder na tym samym rigu | 1 | Dwie formy jednej linii różnią się wyglądem, dzieląc klipy | gotowe; formy B mają inną sylwetkę (grzebień, pióro, broń), nie tylko kolory |

## M4 – Pętla gry (ok. 14 dni)

Cel: grywalna całość na treści testowej, od menu do nagrody, z zapisem.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M4-1 | Sceny i stan aplikacji w sygnałach | 1 | Przejście menu → mapa → skład → walka → wynik → mapa | gotowe |
| M4-2 | Zapis v1: schemat, wczytanie z walidacją, kopia zapasowa, szkielet migracji, eksport i import pliku | 1,5 | Testy: uszkodzony zapis nie wywraca gry; fixture v1 w `tests/fixtures/saves/` | gotowe |
| M4-3 | Menu główne i ustawienia: język, wersja, „Zgłoś problem” | 1 | Raport w schowku zawiera wersję, błędy i setup ostatniej walki | gotowe |
| M4-4 | Mapa poziomów: 5 światów po 6, odblokowywanie kolejno | 1,5 | Zablokowany poziom nie daje się uruchomić | gotowe (wtedy jeden świat testowy w treści; sześć światów i przełączanie mapy doszły w M5m) |
| M4-5 | Budowanie składu: wybór bohaterów, przeciąganie na sloty, podgląd statystyk efektywnych | 2 | Działa myszą i dotykiem; skład zapisuje się automatycznie | gotowe (mysz sprawdzona w przeglądarce; dotyk tym samym kodem Pointer Events, bez testu na urządzeniu) |
| M4-6 | Scena walki i HUD: pauza, prędkość, wyjście; leniwe ładowanie atlasu świata z obsługą błędu | 1,5 | Wyjście z walki zwalnia sim i renderer (brak wycieku w profilerze) | gotowe; sterta po 5/35/65 walkach: 9157/9261/9310 KB |
| M4-7 | Wynik i nagrody: złoto, runa, odblokowanie linii; 25% złota za powtórkę | 1 | Testy logiki nagród w `game` | gotowe |
| M4-8 | Ulepszenia i ewolucja | 1,5 | Testy: koszt, blokada bez złota, ewolucja dopiero po 4 ulepszeniach | gotowe |
| M4-9 | Runy: posiadane runy, 2 sloty, przekładanie | 1,5 | Statystyki w podglądzie zgodne z `resolveUnitSpec` | gotowe |
| M4-10 | Wykrywanie nowej wersji przy zmianie sceny; ochrona zapisu z nowszej wersji | 0,5 | Test: nowszy `saveVersion` nie jest nadpisywany | gotowe |
| M4-11 | Test Playwright na `vite preview` w CI | 1 | Gra startuje, walka dochodzi do końca, konsola bez błędów | gotowe lokalnie (3 testy przechodzą w kontenerze); krok dodany do `ci.yml`, na GitHubie jeszcze nie uruchomiony |

## M5 – Treść (zakres po decyzjach autora z 2026-10-02)

Cel: komplet mechanik grywalny na jednym świecie testowym. Autor gry zdecydował, że pozostałe cztery linie bohaterów i światy 2–5 uzupełni przy wykańczaniu gry; do tego czasu M5 obejmuje dwie linie testowe i świat „Las”. Zadania M5-3b i M5-5b czekają na jego dane.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5-1 | Decyzje projektowe z autorem gry: roster, cechy, światy, runy | 1 | GAME_DESIGN.md §9 zapisuje, co ustalone, a co czeka | gotowe |
| M5-2a | Cecha `enrage`: schemat, symulacja, testy, golden | 1 | Jak M1-10 | gotowe |
| M5-2b | Cecha `lifesteal`: schemat, symulacja, testy, golden | 1 | Jak M1-10 | gotowe |
| M5-2c | Cecha `splash`: schemat, symulacja, testy, golden | 1,5 | Jak M1-10 | gotowe |
| M5-3 | Dwie linie testowe: forma B z innym typem ataku (nowe typy ataku, klipy, postawy) | 1,5 | Ewolucja zmienia animację, czas zamachu i zachowanie ataku; klipy przechodzą walidator | gotowe: Rycerz ma typ ataku `cleave`, Strzelec wyborowy `snipe` (nowe klipy i postawa `longbow`) |
| M5-3b | Pozostałe cztery linie bohaterów | — | Czeka na roster od autora gry | wstrzymane |
| M5-4 | Wrogowie: jednostki bohaterów jako przeciwnicy oraz jednostki specjalne ze skórkami placeholder | 1,5 | Poziom może wskazać dowolną jednostkę; specjalnych nie ma w liniach gracza | gotowe: Osiłek, Łupieżca, Szaman, Herszt |
| M5-5 | Świat testowy „Las”: 6 poziomów z bossem, każda cecha występuje co najmniej raz | 1 | Poziomy przechodzą walidację; skład referencyjny dla każdego | gotowe |
| M5-5b | Światy 2–5 | — | Czeka na motywy od autora gry | wstrzymane |
| M5-6 | Runy w trzech wielkościach, koszty i nagrody świata „Las” | 1 | Raport balansu: każdy poziom wygrywalny przy zakładanej randze, niewygrywalny wyraźnie poniżej | gotowe: raport balansu zgodny na wszystkich sześciu poziomach |
| M5-7 | Iteracje balansu z `pnpm balance` | 1 | Raport do zatwierdzenia przez autora gry | raport w `reports/balance.md` czeka na ocenę autora gry |
| M5-8 | Komplet tekstów PL i EN | 0,5 | Walidator: brak brakujących kluczy w obu językach | gotowe dla obecnej treści |

## M5b – Uwagi autora po pierwszym przejściu gry (2026-10-02)

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5b-1 | Płaska scena: bez perspektywy i ścieżek slotów, postacie na linii podłogi; sloty w jednym rzędzie | 0,5 | Wszystkie postacie stoją na jednej wysokości; sloty w UI w jednym rzędzie | gotowe |
| M5b-2 | Bohaterowie jako egzemplarze: zapis v2 z migracją z v1, reguły progresji po id bohatera | 1,5 | Fixture v1 migruje do v2; w składzie może stać kilku bohaterów tej samej linii | gotowe |
| M5b-3 | Sklep: zakup nowych linii i kolejnych egzemplarzy za złoto; dwie linie testowe do kupienia | 1 | Testy reguł zakupu; zakup widoczny w zapisie i składzie | gotowe |
| M5b-4 | Panel główny z wejściami Mapa, Skład, Sklep; mapa bez zmiany składu; skład z ulepszeniami, ewolucją i runami | 1,5 | Test end-to-end przechodzi cały przepływ na buildzie produkcyjnym | gotowe; panel główny zastąpiła mapa (M5c-1) |

## M5c – Szata graficzna i ergonomia interfejsu (2026-10-02)

Zlecenie autora gry po akceptacji mechaniki. Decyzje w ADR 0015.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5c-1 | Mapa jako ekran główny: nazwa gry w rogu, małe przyciski Skład, Sklep, Ustawienia z boku, poziomy jako nieregularne kafle na szlaku | 1 | Gra startuje na mapie; test end-to-end przechodzi przepływ bez panelu głównego | gotowe |
| M5c-2 | Wynik walki: nagrody i jeden przycisk OK wracający na mapę | 0,5 | Arkusz wyniku ma dokładnie jeden przycisk (test end-to-end) | gotowe |
| M5c-3 | Nowa szata graficzna wszystkich ekranów: paleta, czcionki w paczce, kły slotów, sklep na scenie, kolory tła i pasków życia | 2 | Zrzuty wszystkich ekranów przejrzane; `check`, `check:size`, `check:dist` i testy end-to-end przechodzą | gotowe; ocena wyglądu należy do autora gry |

## M5d – Poprawki interfejsu po ocenie autora (2026-10-03)

Autor gry ocenił M5c („o wiele lepiej”) i zlecił pięć poprawek. Uzupełnienie w ADR 0015.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5d-1 | Ekran startowy z przyciskiem „Graj” | 0,25 | Gra otwiera się ekranem startowym; „Graj” prowadzi na mapę (test end-to-end) | gotowe |
| M5d-2 | Skład: łapanie bohatera wprost na scenie, postać jedzie za wskaźnikiem, slot docelowy się podświetla, strzałki przestawiają z klawiatury | 1 | Przeciągnięcie postaci zamienia sloty (test end-to-end); wybrany bohater jest wyraźnie zaznaczony | gotowe |
| M5d-3 | „Wróć” zamiast „Mapa”; bez przycisku sklepu w składzie i składu w sklepie | 0,25 | Ekrany otwierane z mapy mają tylko powrót (test end-to-end) | gotowe |
| M5d-4 | Liczba życia nad paskiem HP | 0,5 | Liczba rysowana z atlasu; alokacje renderera bez zmian (279 B na klatkę) | gotowe |
| M5d-5 | Zakładka „Bohaterowie” z formami linii i drogą ewolucji; sklep tylko do kupowania | 1 | Ekran pokazuje obie formy, koszty ulepszeń i ewolucji (test end-to-end) | gotowe |
| M5d-7 | Mapa: pod bohaterami gracza podpis z nazwą i „+N” jak u przeciwników zamiast kłów | 0,25 | Podpisy stoją pod postaciami po obu stronach | gotowe |
| M5d-8 | Postacie nie wystają poza scenę: margines pola i przesuwanie przy krawędzi według zmierzonego zasięgu | 0,5 | Test zasięgu dla każdej postaci z treści; odczyt pikseli z krawędzi canvasa w walce z odrzutem nie znajduje postaci; alokacje renderera bez zmian | gotowe |
| M5d-6 | Pole bohatera w składzie: gniazda run jako okrągłe żetony z okienkiem wyboru, pasek ulepszeń i przycisk „Kup” z kosztem ulepszenia albo ewolucji; karta tylko do czytania | 1 | Zakup ulepszenia i włożenie runy z pola (test end-to-end); pól nie ma na mapie | gotowe |

## M5e – Drzewo ewolucji (2026-10-03)

Zlecenie autora gry: ewolucje się rozgałęziają, z jednego bohatera wybiera się jedną z dwóch ewolucji, potem jest jeszcze jeden krok. Decyzje w ADR 0016.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5e-1 | Treść: linia jako drzewo form z walidacją; drzewa testowe z kopii obecnych bohaterów | 0,5 | Walidator odrzuca brak formy bazowej, cykl, nieznaną formę, brak kosztu ewolucji | gotowe |
| M5e-2 | Reguły ewolucji z wyborem drogi; zapis v3 z migracją v2 → v3 i plikiem przykładowym | 1 | Testy reguł i migracji; zapisy v1 i v2 wczytują się w v3 | gotowe |
| M5e-3 | Skład: wybór drogi ewolucji w polu bohatera; Bohaterowie: drzewo, droga na scenie, karta formy | 1 | Test end-to-end: wybór drogi zapisuje formę; drzewo pokazuje pięć form | gotowe |
| M5e-4 | Balans po głównej drodze drzewa (rangi A–C) | 0,25 | Raport zgodny na wszystkich poziomach świata „Las” | gotowe |
| M5e-5 | Docelowe drzewa i koszty | — | Czeka na roster od autora gry | wstrzymane |
| M5e-6 | Okienka run, ewolucji i ustawień zawsze w granicach sceny | 0,25 | Sprawdzenie w czterech rozmiarach okna przy skrajnych polach: żadne okienko nie wystaje (poprzednia wersja: paleta run do 36 px poza sceną) | gotowe |

## M5f – Brama i stary papier (2026-10-03)

Zlecenie autora gry: typowa animacja w postaci mechanicznej metalowej bramy oraz tekstura starego jasnobrązowego papieru zamiast białych okien. Uzupełnienie ADR 0015.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5f-1 | Brama: rysunek, ruch, przejścia po ekranie startowym, przed i po walce; walka stoi do otwarcia bramy; wynik na zamkniętej bramie | 1 | Testy kolejności ruchów; testy end-to-end przechodzą przez bramę; przy ograniczonym ruchu brak przesuwania | gotowe |
| M5f-2 | Tekstura starego papieru dla okien, przycisków, kafli i metek | 0,5 | Brak żadnego pliku i zapytania; kontrast drobnego tekstu zachowany | gotowe |

## M5g – Miniaturki postaci (2026-10-05)

Zlecenie autora gry po pierwszym udanym deployu: każda postać ma miniaturkę („obrazek profilowy”); miniaturki pokazują bohaterów poza składem, są w zakładce „Bohaterowie” i w walce (żywe postacie gracza w lewym dolnym rogu, przeciwnika w prawym dolnym). Decyzja w ADR 0017, wygląd w uzupełnieniu ADR 0015.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5g-1 | Kadr miniaturki w danych rigu; arkusz miniaturek rysowany z rigu i atlasu | 0,5 | Walidator odrzuca kadr z nieznaną kością; test: głowa każdej jednostki z treści mieści się w kadrze | gotowe |
| M5g-2 | Skład: bohaterowie poza składem jako miniaturki; Bohaterowie: miniaturki w drzewie i na karcie formy | 0,5 | Test end-to-end: miniaturki są narysowane, miniaturka przeciągnięta na slot wchodzi do składu; rząd miniaturek mieści się w arkuszu bez przewijania w czterech rozmiarach okna | gotowe |
| M5g-3 | Walka: miniaturki żywych postaci w dolnych rogach ekranu | 0,5 | Testy listy twarzy i maski żywych; test end-to-end: pokonany przeciwnik traci miniaturkę; alokacje renderera bez zmian (278 B na klatkę) | gotowe |
| M5g-4 | Ocena autora gry: wygląd okienek, brak paska życia przy miniaturkach w walce, miniaturki także w sklepie i na mapie | — | Decyzja autora | otwarte |

## M5h – Szczep Beasts (2026-10-05)

Zlecenie autora gry: zaprojektować wygląd siedmiu bohaterów szczepu Beasts według szkiców z notesu (zdjęcia w folderze `inspirations/`) i wprowadzić ich statystyki do gry, bez usuwania dotychczasowych bohaterów. Ustalenia z autorem: „Ela” to odrzut; nazwy Tuskovator i Ignitix; „attacks the last enemy” to zawsze ostatni wróg w szyku, z zasięgiem na całe pole; bestie stoją na dwóch nogach na szkielecie ludzi. Decyzje w ADR 0018 i uzupełnieniach ADR 0007, 0009 i 0017.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5h-1 | Cecha `targetLast`: cel na końcu szyku, pocisk wycelowany, reguły walidacji | 1 | Testy wyboru celu, lotu nad bliższymi wrogami, śmierci celu i niezmienników; nowa walka golden; `pnpm bench` w granicach rozrzutu sprzed zmiany | gotowe |
| M5h-2 | Wygląd siedmiu bestii: części na szkielecie humanoid, pociski, klipy `peck`, `gore`, `spit`, `volley` | 2 | Każda skórka ma komplet części i żadna nie jest ucięta; atlas w budżecie (128 KB); zrzuty z gry w czterech drogach ewolucji | gotowe |
| M5h-3 | Treść: siedem jednostek ze statystykami ze szkiców, linia w sklepie, drzewo ewolucji, kadry miniaturek | 0,5 | Walidator treści przechodzi; test end-to-end: zakup, drzewo siedmiu form, Ignitix zabija najpierw tylnego wroga | gotowe |
| M5h-4 | Renderer: pasek życia nad łbem wysokich postaci, wysokość wylotu pocisku, lot łukiem | 0,5 | Alokacje renderera bez zmian przy włączonym i wyłączonym łuku (297 B na klatkę w scenie z pociskami wycelowanymi) | gotowe |
| M5h-5 | Ocena autora: wygląd bestii, wartości robocze (ataki na sekundę melee, zasięg strzelców, koszty), wolny ruch strzelców | — | Decyzja autora | otwarte |
| M5h-6 | Pozostałe trzy szczepy | — | Czeka na szkice autora | wstrzymane |
| M5h-7 | Uwagi autora po obejrzeniu bestii: nazwy szczepów na zakładkach „Bohaterów”, miniaturka w wyborze ewolucji i na karcie bohatera w składzie, stała wysokość paska „Poza składem” | 0,5 | Test end-to-end: zakładki noszą nazwy szczepów, miniaturki są narysowane, pasek ma tę samą wysokość pusty i z bohaterem (zmierzone też przy dwunastu bohaterach: 150,7 px w każdym stanie) | gotowe |

## M5i – Szczepy Immortals, Plants i Robots; mroczniejszy styl postaci (2026-10-05)

Zlecenie autora gry: skórki trzech kolejnych szczepów według szkiców (zdjęcia w `inspirations/`) i mniej dziecinna, „obskurna” grafika każdego bohatera. Ustalenia z autorem: szanse ze szkiców działają jako stały rytm bez losu; tarcza to mniejsze obrażenia; przyzwane krzaki Mother-tree mają osobne miejsca (do 5 naraz ponad skład); stojące postacie (Spd 0) strzelają przez całe pole; styl „mroczna baśń” (brud, poszarpane kontury, blizny, rdza, pleśń, małe świecące oczy, bez krwi) dla czterech szczepów, starzy ludzie bez zmian; nazwy Polaris i Xartix; pocisk Toxic Ivy przebija wszystkich.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5i-1 | Cechy `doubleDamage` i `dodge` w stałym rytmie oraz `shield`; znak uniku nad postacią | 1 | Testy rytmu (50, 20, 30, 70 na 100), łączenia z szałem, kradzieżą życia, pociskami i ciosem obszarowym; walka golden `rhythm`; w istniejących walkach zmienia się tylko hash stanu | gotowe |
| M5i-2 | Styl „mroczna baśń” (ADR 0019): przybory generatora, przerysowane bestie, skórki Immortals, Plants (z przyzywanym krzakiem) i Robots, dziewięć pocisków, klipy `cast`, `flare`, `summon`, `jab` | 3 | 29 skórek z kompletem części, żadna nie jest ucięta; atlas 543 KB (budżet 1 MB), pierwsze uruchomienie 726 KB (budżet 2 MB); zrzuty każdej postaci w czterech pozach i bestii w grze | gotowe |
| M5i-3 | Treść trzech szczepów: 20 bohaterów ze statystykami ze szkiców, 12 typów ataków, linie `immortals`, `plants` (bez Mother-tree), `robots`, nazwy, kadry miniaturek; szybkość 0 z zasięgiem na całe pole; sklep mieści osiem linii | 1 | Testy treści (drzewa, statystyki, cechy, pociski), reguła walidatora dla jednostek bez ruchu; zrzuty sklepu, drzew i walk każdego szczepu | gotowe |
| M5i-4 | Przyzywanie (ADR 0020): pięć miejsc na przyzwanych na stronę, przyzywacz w symulacji, treści, rendererze i narzędziach; Mother-tree i „Bush ver. 2”; tańsze tworzenie walki (tablice z jednego bufora) | 3 | 32 testy przyzywania w sim, walka golden `summon`, 17 starszych walk golden bez zmiany hashy; pomiar A/B (zwykła walka nie wolniejsza niż przed zmianą); test end-to-end: Mother-tree wygrywa poziom samymi krzakami | gotowe |

## M5j – Poprawka tempa ataków ze szkiców; Miecznicy i Łucznicy jako szczepy po siedem form (2026-10-06)

Odpowiedzi autora gry po obejrzeniu M5i: „Atk: 3,0” na szkicu to jeden atak co 3 sekundy (wcześniej odczytane odwrotnie); cztery dawne linie ludzi (Miecznicy, Łucznicy, Tarczownicy, Akolici) mają stać się dwoma szczepami po siedem form, w których dotychczasowe warianty są różnymi ewolucjami. Ustalenia: Rycerz, Strażnik, Strzelec wyborowy i Kapłan zostają formami końcowymi; brakujące formy proponuje wykonawca; ludzie zachowują prosty styl graficzny.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5j-1 | Tempo ataków ze szkiców jako odstęp w sekundach: pole `attackInterval` w danych jednostek, 14 form czterech szczepów przepisanych ze szkiców, zamachy Ignitixa i Ultimusa dopasowane do nowych odstępów | 0,5 | Testy treści (odstępy w tickach, zamach mieści się w odstępie), schemat wymaga dokładnie jednego pola tempa; obserwacje z walk próbnych w GAME_DESIGN.md przeliczone | gotowe |
| M5j-2 | Miecznicy i Łucznicy jako szczepy po siedem form: dawne linie Tarczowników i Akolitów jako gałęzie, sześć nowych form (Zbrojny, Berserker, Pawężnik, Strzelec, Łowca, Inkwizytor), usunięcie kopii testowych, 14 skórek w prostym stylu, zapis v4 z migracją | 1,5 | Testy drzew, zakupów i ewolucji na nowych liniach; migracja v3 → v4 z fixture i testem każdej usuniętej linii i formy; raport balansu świata 1 bez zmiany oczekiwań; test end-to-end starego zapisu; sklep z sześcioma szczepami | gotowe |

## M5k – Podpowiedzi pod przyciskiem „i” (2026-10-06)

Uwaga autora gry: na ekranach jest za dużo informacji dodatkowych i wskazówek, których gracz sam się domyśli; w ich miejscu ma być okrągły przycisk „i” z okienkiem. Wskazane miejsca: tekst w arkuszu „Poza składem”, „Wartości po strzałkach…” na karcie bohatera, tekst na dole ekranu Bohaterowie, tekst pod nagłówkiem Sklepu. Sklep na razie nie dostaje nowej zawartości (decyzja autora); balans i poziomy autor zaplanuje później.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5k-1 | Przycisk „i” z okienkiem (`InfoButton.tsx`): zasady Składu, Bohaterów i Sklepu przy tytule ekranu, wyjaśnienie strzałek w nagłówku karty bohatera i karty formy; cena formy bazowej przeniesiona na jej kartę; teksty podpowiedzi usunięte ze sceny | 0,5 | Test end-to-end: treść okienek w czterech miejscach, okienko w granicach sceny (także okno 700×620 i język angielski), zamykanie przyciskiem, Escape i kliknięciem obok, jedno okienko naraz, okienko znika ze zmianą bohatera i ekranu; zrzuty ekranu w trzech rozmiarach okna | gotowe |

## M5l – Akronix: szczep wrogów (2026-10-07)

Autor gry dodał szkic szczepu Akronix: dziesięć postaci, które są wyłącznie wrogami. Nie mają ewolucji (każda to jedna forma) i nie da się ich kupić, ale mają być opisane w zakładce Bohaterowie. Siedem postaci w czterech stopniach (zwiadowcy Bowix i Assasinix, żołnierze Katanix i Defenix, wojownicy Poisonix i Hornix, generał Kaisarix) nie ma statystyk na szkicu; trzy Axiny mają. Ustalenia z autorem: nazwy odczytane poprawnie; Axiny to bossowie na szczycie drabinki siły; „+30” przy Axinie 2 to krwawienie (trafiony traci 30 życia co sekundę przez 10 s), a Poisonix ma truciznę o tej samej mechanice; Hornix dostaje szarżę (pierwszy cios potrójny). Statystyki siódemki i tempo ataków Axinów są robocze, rosnące w kolejności postaci. Poziomów z Akronixem na razie nie ma: balans i poziomy autor zaplanuje później.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5l-1 | Obrażenia w czasie (krwawienie, trucizna) i szarża w symulacji (ADR 0021): cechy `bleed`, `poison`, `charge` w schemacie i kompilacji, stan efektów, zdarzenie `Afflicted`, opisy cech dla gracza | 1 | Testy symulacji (rytm, odnawianie, kilka źródeł, tarcza, unik, śmierć, pociski, przyzwani, szarża); walka golden `afflictions`, 16 starszych bez zmiany hashy; pomiar A/B: zwykła walka nie wolniejsza ponad rozrzut pomiaru | gotowe |
| M5l-2 | Dziesięć skórek Akronix w stylu „mroczna baśń” na szkielecie `humanoid`; opcjonalna kość `offhand` (tarcza, druga broń) z postawami `shield` i `dual`; pociski (strzała, strzałka, kolba) i znaczki krwawienia i trucizny | 1,5 | Atlas 704 KB, pierwsze uruchomienie 893 KB z 2 MB; testy generatora skórek, atlasu i rigu; arkusze podglądu każdej postaci w czterech pozach | gotowe |
| M5l-3 | Dziesięć jednostek Akronix w treści: statystyki, sześć typów ataku, cechy, nazwy; plik `enemy-tribes.json` z pocztem i stopniami; znaczki krwawienia i trucizny przy pasku życia | 1 | Walidator treści; testy: poczet, statystyki Axinów ze szkicu, zdolności, każda postać wygrywa pojedynek z poprzednią z obu stron pola; walki próbne w piaskownicy ze zrzutami | gotowe |
| M5l-4 | Zakładka „Akronix” w Bohaterach: poczet dziesięciu postaci w kolumnach stopni zamiast drzewa, stopień wybranej postaci na scenie po stronie przeciwnika, karta bez cen i kosztów, okienko „i” o wrogach | 0,5 | Testy sceny i stanowisk; dwa testy end-to-end (poczet, karty ze zdolnościami, brak w sklepie; małe okno po angielsku); zrzuty ekranu; pomiar renderera bez zmian | gotowe |

## M5m – Sześć światów na mapie (2026-10-07)

Autor gry ustalił docelowy kształt gry: sześć map po sześć etapów. Pierwsza to zamek Mieczników i Łuczników, potem po jednej na szczep bohaterów, na końcu siedziba Akronixów jako najtrudniejszy etap. Motyw: Akronix zaatakowali wszystkie światy, gracz odbija je po kolei. Na mapie duże strzałki z lewej i prawej przełączają świat, a z nim tło i nazwy poziomów. Zamówienie obejmuje widoki map, nazwy poziomów i po 2–3 przeciwników ze szczepu świata na poziom; balans przeciwników zostaje na później (ADR 0022).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5m-1 | Treść sześciu światów: `worlds.json` z tłem per świat, 36 poziomów w `levels/world_1..6.json` (świat „Las” zastąpiony Zamkiem), nazwy światów i poziomów po polsku i angielsku, wpisy wszystkich poziomów w składach referencyjnych | 1 | Walidator treści; Zamek do przejścia składem startowym na tych samych rangach co dawny Las (raport balansu zgodny); światy 2–6 ze wzoru, z pomiarem w raporcie (9 poziomów poza zasięgiem składu startowego, do balansu) | gotowe |
| M5m-2 | Sześć teł rysowanych kodem (`render/backdrops/`): warstwy płaskich sylwetek, ścieżki budowane raz na tło; `Renderer.setBackdrop`; tło idzie za światem sceny (`game/scene-world.ts`); parametr `backdrop` w narzędziach dev | 1,5 | Testy geometrii i czytelności (kontrast napisów z niebem i ziemią, duże warstwy blisko nieba); czas JS klatki i alokacje bez zmian, 0 zgubionych klatek; bez nowych plików w transferze | gotowe |
| M5m-3 | Mapa z przełączaniem światów: duże strzałki po bokach, rząd sześciu kłów ze stanem świata, własny kształt szlaku na świat, podgląd zablokowanych poziomów z informacją, co je odblokowuje; `openWorld`, `worldEntryLevel`, `isWorldCleared` | 1 | Testy reguł, sceny i układu szlaku; trzy testy end-to-end (strzałki, kły, tło i nazwy każdego świata, podgląd zablokowanych; boss otwiera następny świat; małe okno po angielsku) | gotowe |

Poza zakresem, do decyzji autora albo do balansu: liczby przeciwników i nagród światów 2–6, składy referencyjne na dalsze światy, ocena nazw i teł, ewentualni Akronix w światach szczepów.

## M5n – Bestie narysowane od nowa (2026-10-07)

Autor gry ocenił modele szczepu Beasts jako „zbyt przyjazne, delikatne i dziecinne” przy Immortals, Plants i Robots i zamówił nowe, w stylu tamtych szczepów (uzupełnienie ADR 0019).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5n-1 | Siedem nowych skórek bestii według szkiców autora: pysk jako ciemność ze światłami oczu i zębami, kość jako drugi materiał szczepu, cięższe kończyny (`limbs-beasts.ts`), wspólne motywy w `beasts/palette.ts`; nowe kadry miniaturek | 1,5 | Arkusze podglądu każdej postaci w czterech pozach, zrzuty z walki obok pozostałych szczepów i z zakładki Bohaterowie; atlas 734 KB, pierwsze uruchomienie 931 KB z 2 MB; testy generatora skórek, atlasu i kadrów miniaturek; mechanika i liczby bez zmian | gotowe (wygląd do oceny autora) |

## M5o – Prostsze zakupy: koszty według stopnia formy (2026-10-07)

Autor gry chce, żeby każde ulepszenie kosztowało tyle samo, ewolucje były droższe niż ulepszenia, a ceny rosły ze stopniem postaci; liczby miał zaproponować wykonawca, bez balansu (ADR 0023).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5o-1 | Tabela kosztów według stopnia w `progression.json` (ulepszenie 50 / 200 / 800, ewolucja 400 / 1600) zamiast kosztów przy każdej formie; walidator reguł autora; karta formy pokazuje „4 × cena”, okienko „i” opisuje zasadę | 0,5 | Walidator treści i testy reguł (ceny rosną ze stopniem, ewolucja droższa od ulepszeń po obu stronach, każdy stopień ma koszty); testy zakupów; testy end-to-end z nowymi kwotami; nagrody Zamku nadal wystarczają na rangi kolejnych poziomów | gotowe (liczby do oceny autora) |

## M5p – Balans bohaterów (2026-10-07)

Autor gry zauważył, że Miecznicy i Łucznicy mają statystyki wyższe od pozostałych szczepów, i chce odwrotnie: ludzie słabsi i mniej opłacalni. Część postaci jest też nieproporcjonalnie wolna. Jego decyzje: ludzie wyraźnie słabsi (ok. 70% siły), liczby ze szkiców zmieniać tylko tam, gdzie odstają, skalę szybkości ścisnąć dla postaci walczących wręcz (ADR 0024).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5p-1 | Miernik balansu bohaterów: `pnpm balance:heroes` z raportem `reports/heroes.md` (pojedynki form tego samego stopnia, wartość w drużynie, walki drużyn szczepów) i test reguł autora | 1 | Test reguł przechodzi na treści gry; raport bez daty | gotowe |
| M5p-2 | Nowe liczby: życie, atak i leczenie 14 form ludzi; szybkość ośmiu postaci walczących wręcz; tempo ataków wręcz i zasięg strzelców (wartości robocze) u 16 form ze szkiców; leczenie Ice Ivy 50 → 25 | 1 | Każda forma ludzi przegrywa więcej pojedynków, niż wygrywa; drużyny ludzi przegrywają z każdym szczepem ze szkiców; żaden szczep ze szkiców nie dominuje ani nie odstaje | gotowe (liczby do oceny autora) |
| M5p-3 | Zamek dostrojony do nowych liczb ludzi (poziomy siły wrogów na trzech poziomach, boss to Zbrojny +5); rangi światów 2–6 w składach referencyjnych zmierzone od nowa | 0,5 | Raport `pnpm balance`: sześć poziomów Zamku zgodnych z rangami oczekiwanymi | gotowe |

Poza zakresem: runy (wartości płaskie ważą więcej przy niskich liczbach ludzi), przeciwnicy i nagrody światów 2–6, nierówności form bazowych i końcowych ze szkiców opisane w GAME_DESIGN §3.

## M5q – Balans poziomów i nagród (2026-10-07)

Autor gry: nagrody są zbyt wysokie, pierwsze poziomy nowych światów zbyt łatwe, na poziomie ma stać 3–5 wrogów (od świata 3 zwykle 5), a Akronix mają się pojawiać w każdym świecie w kolejności pocztu, z Axinami jako bossami wcześniejszych światów. Jego decyzje: 60 000 złota w całej grze, dwóch wrogów na dwóch pierwszych poziomach, Axiny od świata 3, trudność wymagająca (ADR 0025).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5q-1 | Raport balansu poziomów oparty na złocie: skład odniesienia z planem zakupów, runy, trzy walki na poziom, ocena według reguł trudności | 1 | Testy planu zakupów, rozdawania run i raportu; raport bez daty | gotowe |
| M5q-2 | 36 poziomów: nagrody (60 000 łącznie, rosnące światami), runy, składy wrogów ze szczepu świata i Akronixów, poziomy siły dobrane wyszukiwaniem | 1,5 | Raport `pnpm balance`: 36 poziomów „zgodnych”; test reguł autora (suma złota, liczba wrogów, kolejność Akronixów, Axiny jako bossowie) | gotowe (rozkład i składy do oceny autora) |

Poza zakresem: finałowy boss gry (autor zaprojektuje), podpowiedź o zakupie trzeciego bohatera, siła run, ułamek złota za powtórki.

## M5r – Karta formy bez porównań; drzewko run (2026-10-07)

Autor gry: karta formy w Bohaterach ma pokazywać same statystyki tej formy, bo strzałki i zielone liczby myliły. Do tego system runowy: żeton run za drugi i piąty poziom świata, a w sklepie drzewko run, w którym gracz wybiera runy; im dalej w kierunku, tym mocniejsze. Jego decyzje: kierunki to życie, atak, odrzut i szybkość, wartości płaskie, żeton odblokowuje następną runę wybranego kierunku, runy wkłada się jak dotąd w dwa gniazda bohatera (ADR 0026).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5r-1 | Karta formy w Bohaterach bez porównania z poprzednią formą | 0,25 | Test e2e: karta bez strzałek i bez przycisku „i”, same liczby formy | gotowe |
| M5r-2 | Drzewko run w treści i regułach gry: cztery kierunki po sześć run w `runes.json`, żeton run w nagrodach poziomów, żetony liczone z postępu, runy odrzutu i szybkości w statystykach, zapis v5 z migracją dawnych run | 1,5 | Testy kompilacji drzewka, reguł żetonów i odblokowywania, statystyk z runami; plik `v5.json` i test migracji z v4; walidator sprawdza drzewko i krok najszybszego bohatera z runami | gotowe |
| M5r-3 | Balans z drzewkiem: plan run składu odniesienia, wartości run z pomiaru, bossowie i Cytadela przestrojeni, raport z tabelą innych dróg przez drzewko | 1 | `pnpm balance`: 36 poziomów „zgodnych”; test reguł: 12 żetonów, 24 runy, każdy kierunek wygrywa kilka poziomów wymagających run | gotowe (wartości do oceny autora) |
| M5r-4 | Drzewko run w sklepie z potwierdzeniem wzięcia runy; żeton na zakładce sklepu, tabliczce poziomu i ekranie wyniku; cztery kolory run | 1 | Testy e2e `runes.spec.ts`: żeton, wybór runy, runa w gnieździe, małe okno i język angielski | gotowe (wygląd do oceny autora) |
| M5r-5 | Poprawki autora po obejrzeniu sklepu (2026-10-08): arkusz drzewka o jedną trzecią mniejszy w każdym wymiarze, runa odrzutu ciemnopomarańczowa zamiast granatowej | 0,25 | Test e2e: arkusz zajmuje najwyżej 36% szerokości i 32% wysokości sceny; zrzuty sklepu i składu | gotowe |
| M5r-6 | Liczby autora z 2026-10-08 (jedenaście form, wartości run) doprowadzone do zielonego CI: zapis JSON w układzie Biome, testy liczb, dwie korekty do reguł balansu (Polaris co 3 s, Cardinal 25 / 300 i wyjątek w teście), 36 poziomów przestrojonych wyszukiwaniem, dłuższy limit czasu ciężkich testów pod pomiarem pokrycia | 0,5 | Wszystkie kroki CI przechodzą lokalnie: lint, `pnpm test:coverage`, golden, walidacja, build, budżety, e2e | gotowe |

Poza zakresem: cofanie wyboru w drzewku, inne działanie run odrzutu i szybkości (w obecnych regułach walki pomagają tylko w części walk), finałowy boss gry.

## M5s – Arena, licznik walk i koniec gry (2026-12-12)

Autor gry: brakuje poziomu do zdobywania złota, bo powtórki za 25% są nudne. Kafel w rogu mapy, ten sam w każdym świecie; losowi rywale dopasowani do postępu, bez podglądu. Jego decyzje: siła według postępu na mapie, nagroda 100% następnego poziomu, nowi rywale po każdej walce, pula ze światów, do których gracz doszedł, dostępna od początku gry (ADR 0027).

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5s-1 | Arena: losowanie rywali z ziarna w zapisie, dobór siły symulacją do poziomu-wzorca, nagroda; zapis v6 z migracją; kafel, tabliczka, walka i wynik | 1,5 | Testy jednostkowe areny, gry, tła i migracji z plikiem `v6.json`; e2e `arena.spec.ts`; pomiar skryptem balansu: skład odniesienia wygrywa arenę w większości losowań | gotowe (wygląd i progi do oceny autora) |
| M5s-2 | Licznik rozegranych walk jako wynik gracza: zapis v7 z migracją od zera, liczenie przy wejściu do walki (także arena i „Wyjdź”), licznik przy złocie, w walce i na ekranie startowym (ADR 0028) | 0,5 | Testy gry i migracji z plikiem `v7.json`; e2e `battle-count.spec.ts` | gotowe (ikona i miejsca do oceny autora) |
| M5s-3 | Boss finałowy Dominix spoza szczepów (skórka, jednostka, sam na ostatnim poziomie, Axiny na przedostatnim, oba przestrojone; Dominix potem utrudniony do poziomu w6_l4 i strojony pod skład kontrujący) i napisy końcowe po pierwszym przejściu gry (ADR 0029) | 1 | Testy `finale.test.ts`, reguł poziomów z wyjątkiem finału, gry i tła; e2e `finale.spec.ts`; raport balansu: wszystkie poziomy „zgodne”, finał według składu kontrującego | gotowe (wygląd, nazwa, liczby i treść napisów do oceny autora) |
| M5s-4 | Umiejętności drugiego stopnia dla pięciu form szczepów ze szkiców bez cech (szarża Tuskovatora, krwawienie Ironbeaka, kradzież życia Ultimusa, cios obszarowy Oak warriora, przebicie Thermobota z atakiem 45), Berserker 540 życia, dwanaście poziomów przestrojonych; opisy cech bez dopisku o stałym rytmie | 0,5 | Testy szczepów, równowagi bohaterów i reguł poziomów; raporty balansu: szczepy wyrównane, wszystkie poziomy „zgodne”; e2e | gotowe (wartości cech do oceny autora) |

## M5t – Balans bohaterów autora (2026-12-26)

Autor gry stroi liczby bohaterów sam (od 2026-10-08). Zadania tego etapu to narzędzia i mechaniki, o które prosi przy strojeniu, oraz doprowadzenie jego liczb do zielonego CI.

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M5t-1 | Płynna wartość formy w drużynie w raporcie `pnpm balance:heroes` (próg siły trójki ludzi w procentach, na swoim miejscu i w środku; limit czasu rozstrzyga procent życia); karta formy końcowej bez napisu o ostatnim stopniu | 0,5 | Testy `team-value.test.ts`; raport na danych z commita | gotowe |
| M5t-2 | Podpalenie (`burn`): trzeci rodzaj obrażeń w czasie, który blokuje leczenie trafionego; znaczek płomienia; walka golden `burning` (ADR 0030) | 0,5 | Testy `burn.test.ts`, treści i opisu cechy; stare hashe golden bez zmian; pomiar A/B w granicach szumu | gotowe (liczby Thermobota w kopii roboczej autora) |
| M5t-3 | Liczby autora doprowadzone do zielonego CI: testy przypiętych liczb, nowe składy wrogów światów 5 i 6 (Cytadela z bohaterami wszystkich szczepów i co najmniej jednym Akronixem na poziomie), trzy poziomy świata 4 przestrojone, Dominix z 7500 życia (ADR 0031) | 1 | Wszystkie kroki CI przechodzą lokalnie; raport balansu bez niezgodnych poziomów; próbka losowych składów: światy 5–6 trudne także dla innych składów | gotowe (składy wrogów do oceny autora) |

## M6 – Szlif (zakres do doprecyzowania po M5)

| Id | Zadanie | Dni | Kryterium ukończenia | Status |
|---|---|---|---|---|
| M6-1 | Docelowe grafiki bohaterów i wrogów (praca graficzna poza tym szacunkiem; tu tylko integracja) | 0,5 na zestaw | Zestaw przechodzi `pnpm atlas` i budżet rozmiaru | — |
| M6-2 | Podział atlasów na światy i leniwe ładowanie (tła światów są od M5m rysowane kodem, bez plików) | 1,5 | Pierwsze uruchomienie < 2 MB, atlas świata < 1 MB | — |
| M6-3 | Dźwięk: efekty walki i UI, format zgodny z Safari | 1,5 | Dźwięki z puli, wyciszenie w ustawieniach | — |
| M6-4 | Onboarding pierwszej walki | 1 | Nowy gracz przechodzi poziom 1 bez instrukcji z zewnątrz | — |
| M6-5 | Testy w przeglądarkach desktopowych i na telefonie | 1 | Lista znalezionych problemów zamknięta lub świadomie odłożona | — |
| M6-6 | Optymalizacja ładowania; ponowna decyzja o PWA | 1 | Pierwsze uruchomienie < 3 s na łączu 4G | — |
| M6-7 | Decyzja o hostingu publicznym i ewentualne przeniesienie | 0,5 | Nowy ADR; DEPLOY.md zaktualizowany | — |
