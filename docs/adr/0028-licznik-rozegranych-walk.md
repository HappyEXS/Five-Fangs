# ADR 0028: licznik rozegranych walk jako wynik gracza

- Status: zaakceptowany (pomysł i reguły od autora gry; ikona i miejsca na ekranie to propozycja wykonawcy, do jego oceny)
- Data: 2026-12-12

## Kontekst

Arena (ADR 0027) i powtórki poziomów pozwalają nadrobić słaby skład złotem. Autor gry chce, żeby było widać, kto przeszedł grę oszczędnie:

> chciałby jeszcze dodać licznik rozegranych gier, tak aby użytkownik który grał dużo razy arenę i poprawiał często poziomy miał gorszy winyk od tego co przeszedł wszystko za pierwszym razem, licznik powinien być widoczny cały czas np. w rogu ekranu i na starcie przy zapisanych grach

Jego decyzje na pytania wykonawcy:

- **Liczy się każde wejście do walki**: pierwsze przejścia, powtórki, przegrane, arena i walki przerwane przyciskiem „Wyjdź”.
- **Stare zapisy zaczynają od zera.**
- **Sama liczba**, bez punktu odniesienia (np. liczby poziomów).

## Decyzja

- Zapis w wersji 7 ma pole `battles` (liczba całkowita ≥ 0). Migracja `6 → 7` wpisuje 0; nowa gra i „Zacznij od nowa” też zaczynają od 0.
- `Game.startBattle` i `Game.startArena` zwiększają licznik i od razu utrwalają zapis, zanim walka się zacznie. Wyjście z walki, przeładowanie strony ani zamknięcie karty nie cofa wpisu, więc nie da się uciec przed nim, gdy walka idzie źle. Walka, która się nie zaczęła (pusty skład, zablokowany poziom), się nie liczy.
- Licznik to karb (cztery kreski przekreślone piątą) i liczba. Stoi przy sakiewce na mapie i na ekranach z nagłówkiem (skład, bohaterowie, sklep), w lewym górnym rogu walki pod czasem i na ekranie startowym pod przyciskiem „Graj” jako „Rozegrane walki: N”. Na ekranie startowym nowej gry, bez walk i przeszłych poziomów, licznika nie ma.

## Konsekwencje

- Im mniej walk, tym lepszy wynik; minimum to 36 (każdy poziom raz). Gra tego nie podpowiada, zgodnie z decyzją autora.
- Licznik jest tylko informacją: nie zmienia nagród ani trudności.
- Bez serwera wynik da się podrobić, edytując eksportowany zapis. Gra nie ma rankingu, więc to nie przeszkadza.
- Arena, która daje złoto szybciej niż powtórki, kosztuje teraz walki w liczniku: gracz wybiera między szybszym rozwojem a lepszym wynikiem.

## Odrzucone warianty

- **Tylko dokończone walki:** autor wybrał liczenie przy wejściu; inaczej „Wyjdź” przed porażką ukrywałoby walki.
- **Tylko nadmiarowe walki (przegrane i powtórki):** autor wybrał wszystkie walki.
- **Liczba przeszłych poziomów jako start dla starych zapisów:** autor wybrał zero.
