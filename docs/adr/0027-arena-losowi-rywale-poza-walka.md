# ADR 0027: arena – losowi rywale poza walką, siła według postępu, ziarno w zapisie

- Status: zaakceptowany (pomysł i reguły od autora gry; sposób doboru siły, kształt kafla i liczby graniczne to propozycja wykonawcy, do jego oceny)
- Data: 2026-12-12

## Kontekst

Gracz, któremu brakuje złota na ulepszenia, mógł dotąd tylko powtarzać przeszłe poziomy za 25% nagrody. Autor gry:

> w grze brakuje specjalnego poziomu do zdobywania pieniedzy, gdy ma się za mało kasy na ulepsznia. Granie w kółko tego samego za 25% złota jest nudne, dodaj w rogu na mapie taki dodatkowy poziom, który będzie taki sam na każdej części mapy, tam przeciwnicy będą losowo się zmieniać i ich poziom będzie dostosowany do zaawansowania gry gracza. Przeciwnicy będą się w tym poziomie zmieniać, więc nie ma podglądu na kogo się zagra

Jego decyzje na pytania wykonawcy:

- **Siła rywali według postępu na mapie**, nie według bieżącego składu gracza.
- **Nagroda: 100% złota następnego poziomu** (pierwszego nieprzeszłego).
- **Rywale zmieniają się po każdej walce**, wygranej i przegranej.
- **Pula: postacie ze światów, do których gracz doszedł.**
- **Arena jest dostępna od samego początku gry.**

ADR 0002 zabrania losowości w symulacji, a `CLAUDE.md` przeznaczał generator z `core` wyłącznie dla efektów kosmetycznych w rendererze.

## Decyzja

### Losowanie poza walką

Rywali losuje warstwa gry (`game/arena.ts`) przed walką, generatorem sfc32 z `core/rng.ts`. Wynikiem jest zwykły poziom (`CompiledLevel`) z rywalami i ich siłą; symulacja dostaje go jak każdy inny i nadal nie zna losowości. **ADR 0002 obowiązuje bez zmian dla symulacji**; ten ADR rozszerza dozwolone użycie generatora z `core` o wybór rywali areny.

### Ziarno w zapisie: wersja 6

- Zapis ma pole `arenaSeed`. Ta sama treść i ten sam zapis dają zawsze tych samych rywali, więc przeładowanie strony niczego nie zmienia.
- **Ziarno zużywa się przy wejściu do walki** (`Game.startArena`): wylosowani rywale jadą w scenie walki, a zapis ma już ziarno następnej. Wejście i „Wyjdź” nie pozwala więc podejrzeć rywali ani ich wymienić bez walki.
- Nowa gra dostaje losowe ziarno (`crypto.getRandomValues`). Migracja `v5 → v6` nie może losować, więc wylicza ziarno z treści starego zapisu (FNV-1a z tekstu JSON): każdy plik ma stałe, różne zapisy różne.

### Siła według postępu

- **Wzorzec** to ostatni przeszły zwykły poziom (nie boss), przed pierwszą wygraną pierwszy poziom gry. Gracz już go pokonał.
- Arena losuje tylu rywali, ilu wrogów stoi na wzorcu, ustawia walczących wręcz z przodu, strzelców za nimi, i **symulacją dobiera im wspólny poziom siły**: najwyższy, przy którym wrogowie wzorca, postawieni po stronie gracza, jeszcze ich pokonują. Arena jest więc odrobinę łatwiejsza od poziomu, który gracz przeszedł.
- Siła może być ujemna, do −6 (40% życia i ataku). Pula ma już postacie z dalszych stopni, a wzorcem bywa poziom z samymi formami bazowymi; bez osłabienia na początku gry ok. 80% losowań było mocniejszych od wzorca. Gdy nawet najsłabsi rywale są za mocni, arena losuje od nowa (do sześciu razy). Górna granica to +40.
- Wyszukiwanie połówkowe zakłada, że wynik zależy od siły monotonicznie; walka nie jest ściśle monotoniczna, więc to przybliżenie, wystarczające do „dorównać wzorcowi”.
- Pula to postacie stojące na poziomach światów od pierwszego do świata pierwszego nieprzeszłego poziomu, bez postaci o stopniu `boss` w szczepie wrogów (Axiny).

Pomiar skryptem balansu (skład odniesienia za złoto zdobyte do danego miejsca, z runami planu odniesienia; 40 losowań na punkt): skład wygrywa arenę w 31–40 losowaniach z 40, z medianą 30–69% życia na koniec. Na początku gry i w środkowych światach wygrywa prawie zawsze, w Cytadeli i po przejściu gry w ok. trzech czwartych losowań. Wylosowanie i dobór siły trwa kilka milisekund.

### Nagroda i zasady

- Wygrana daje złoto pierwszego przejścia następnego poziomu; po przejściu całej gry złoto ostatniego poziomu. Arena nie daje żetonów run, nie zalicza poziomu i nie ma najlepszego czasu.
- Przegrana nic nie zabiera; następna walka to nowi rywale.

### Interfejs

- Kafel „Arena” w kształcie tarczy w lewym dolnym rogu mapy, pod linią podłogi, ten sam w każdym świecie. Na prośbę autora (2026-12-12) kafel jest czerwony, żeby odróżniał się od papierowych kafli poziomów (wybrany jest nagietkowy jak każdy wybrany kafel), a w jego prawym górnym rogu plakietka pokazuje nagrodę w złocie. Wybór areny zostawia mapę przy oglądanym świecie (`Scene` mapy ma flagę `arena`), a walka i wynik mają tło tego świata.
- Tabliczka podaje nazwę i nagrodę, zasady są pod przyciskiem „i”. Na scenie stoi skład gracza, a pod miejscami rywali znaki zapytania (tyle, ilu rywali będzie).
- Wynik walki i „Wyjdź” wracają na mapę z wybraną areną.

## Konsekwencje

- Zbieranie złota przestaje wymagać powtórek; przy nagrodzie równej następnemu poziomowi arena staje się szybką drogą rozwoju. Balans poziomów (ADR 0025) dalej liczy tylko złoto z pierwszych przejść: gracz, który chodzi na arenę, ma więcej złota, niż przewiduje skład odniesienia, i poziomy są dla niego łatwiejsze.
- Rywale z uniwersalną siłą bywają nietypowi (np. forma bazowa z +40, forma końcowa z −6); dorównanie wzorcowi pilnuje tylko łącznej trudności.
- Arena nie zależy od składu gracza: kto utknął z bardzo słabym składem, może przegrywać także na arenie.
- Każda zmiana poziomów albo liczb postaci zmienia siłę rywali automatycznie: arena nie ma własnych liczb do strojenia poza granicami siły w kodzie.

## Odrzucone warianty

- **Siła według bieżącego składu gracza:** autor wybrał postęp na mapie.
- **Tabela siły w danych, wystrojona skryptem balansu:** wymagałaby ponownego strojenia po każdej zmianie poziomów; porównanie z poziomem-wzorcem w grze robi to samo na bieżąco.
- **Ziarno z liczby walk na arenie albo z czasu:** licznik i tak wymaga pola w zapisie, a ziarno z czasu pozwalałoby przeładować stronę po nowych rywali.
- **Losowanie przy wyborze areny na mapie:** przeładowanie albo zmiana ekranu podmieniałyby rywali; losowanie przy wejściu do walki wiąże ich z jedną walką.
