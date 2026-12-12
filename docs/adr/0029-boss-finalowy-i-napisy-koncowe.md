# ADR 0029: boss finałowy spoza szczepów i napisy końcowe

- Status: zaakceptowany (pomysł i decyzje od autora gry; wygląd, nazwa, liczby i treść napisów to propozycja wykonawcy, do jego oceny)
- Data: 2026-12-12

## Kontekst

W finale gry („Tron Axinów”) stali trzej Axiny ze świtą, bo autor gry miał zaprojektować bossa później. Autor:

> Chciałbym jeszcze aby sam koniec gry był bardziej specjalny, dodaj bosa finałowego do ostatniego poziomu, którego nie będzie na liście heroes, powinien być zdecydowanie wiekszy od pozostałych i mocny. Dodaj również specjalne napisy po pokonaniu ostatniego poziomu

Jego decyzje na pytania wykonawcy:

- **Władca Akronix**: przywódca szczepu w czarnej zbroi z koroną z kolców, czerwoną przepaską na oczach i dwuręcznym mieczem.
- **Ciężki wojownik z istniejących cech**: bez nowej mechaniki w symulacji.
- **Boss stoi na ostatnim poziomie sam.**
- **Napisy**: epilog, wynik gracza, twórca gry; przewijane jak w filmie, z przyciskiem „Pomiń”.

## Decyzja

### Boss

- Jednostka `dominix` („Dominix”) w `units/enemies.json`: walczy wręcz, ma 8000 życia, zadaje 200 obrażeń co ok. 2,9 s (`cleave`), chodzi wolno (40), ma zasięg 45, odrzut 300, tarczę 20%, cios obszarowy (promień 70) i szał poniżej połowy życia (+50% ataku). Skala 2,2: największy Axin ma 1,5, zwykłe postacie ok. 1,4.
- **Boss spoza szczepów**: nie jest formą żadnej linii ani członkiem szczepu wrogów (`isSoloBoss` w `game/finale.ts`). Dlatego nie ma go w zakładce Bohaterowie, a arena go nie losuje. Nowe pole w danych nie było potrzebne.
- Grafika powstaje skryptem jak reszta Akronix (`scripts/lib/skins/akronix/dominix.ts`), w zwykłej gęstości atlasu. W podwójnej rozdzielczości ekranu boss jest odrobinę mniej ostry od reszty postaci; osobna gęstość dla jednej skórki wymagałaby zmiany formatu atlasu, na razie niepotrzebnej.
- **Ostatni poziom** (`w6_l6`): Dominix sam, na poziomie siły 0, w środkowym miejscu pozycji wroga (slot 2). Stamtąd na mapie nie zasłania go tabliczka poziomu, a w walce ma więcej drogi do składu gracza. Liczby dobrane skryptem jak dla każdego bossa: skład odniesienia bez run przegrywa, z runami planu odniesienia wygrywa (z 15% życia, w 36 s).
- **Trzej Axiny przechodzą na przedostatni poziom** („Sala wojenna”: wszyscy trzej z Hornixem i Poisonixem), przestrojony tak samo.
- **Wyjątki od reguł poziomów (ADR 0025)**: ostatni poziom ma jednego wroga zamiast 3–5 i nie stoi „od frontu”. Test `level-rules.test.ts` sprawdza je jawnie.

### Napisy końcowe

- Nowa scena `credits`. Pojawia się po OK na ekranie wyniku pierwszej wygranej na ostatnim poziomie; ten wynik ma dodatkowy wiersz „Władca Akronix upadł. Wszystkie światy są wolne.”. Po przejściu gry ustawienia mają przycisk „Napisy końcowe”.
- Tło Cytadeli, na scenie skład gracza bez wrogów. Napisy przewijają się w górę nad postaciami przez ok. 40 s (animacja CSS, poza pętlą renderera):
  - nazwa „Koniec najazdu”;
  - trzy zdania epilogu;
  - wynik: rozegrane walki (ADR 0028) i suma najlepszych czasów wszystkich poziomów;
  - twórca gry: „HappyEXS” (podpis do potwierdzenia przez autora);
  - „Dziękujemy za grę!” i przycisk „Wróć na mapę”.
- „Pomiń” od razu pokazuje ostatnią planszę. Kto wyłączył animacje w systemie, dostaje napisy bez przewijania.

## Konsekwencje

- Atlas urósł o jedną skórkę (ok. 14 KB); symulacja i hashe golden bez zmian.
- Następny boss spoza szczepów (np. gdyby autor chciał ich więcej) działa tak samo: wystarczy jednostka, której nie ma w liniach ani szczepach.
- Arena i Bohaterowie rozpoznają takiego bossa po braku przynależności. Postać z poziomu, którą ktoś zapomni wpisać do szczepu, też zostanie uznana za bossa; test reguł poziomów pilnuje, żeby poza finałem takich nie było.

## Odrzucone warianty

- **Boss w szczepie Akronix ze stopniem „finał”**: pokazywałby go w Bohaterach, czego autor nie chciał.
- **Nowa zdolność bossa**: autor wybrał istniejące cechy.
- **Obstawa z Axinów**: autor wybrał bossa samego.
- **Jedna plansza zamiast przewijania**: autor wybrał napisy jak w filmie.
