/* ==========================================================
   KUBKI - kolory i tematy rozmów
   Na razie 4 kubki robocze (placeholder), nazwane od stałych.
   - key: krótka nazwa w adresie (temat.html?k=pi), bez spacji i polskich liter
   - symbol: duży napis na kubku
   - color: kolor kubka (kod HEX, np. "#d9668a"; w grach kubek ma osobne kolory, patrz MM.gameColors w js/common.js)
   - placeholder: true pokazuje etykietę "placeholder". Usuń, gdy kubek jest ostateczny.
   - topic: temat rozmowy; zostaw null, dopóki go nie wybierzecie
   - about: 1-2 zdania, czym jest ta stała
   - fact: jedna ciekawostka; source: skąd jest (link)
   - questions: pytania na start rozmowy. sample: true = etykieta "przykład".
   Kubek można dodać, kopiując cały blok { ... } razem z przecinkiem.
   STAŁE DO QUIZU "Jaką jesteś stałą?" (od v10.1 tylko dla quizu)
   - key: krótka nazwa (używa jej js/data/quiz.js w pts i match)
   - symbol: napis na kubku, color: kolor kubka na obrazku w quizie
   - name: nazwa stałej (angielski i polski)
   Pozostałe pola (about, fact, questions, topic) to resztki dawnej podstrony
   o kubkach; quiz ich nie używa.
   ========================================================== */

window.MM_CUPS = [
  {
    key: "pi",
    symbol: "π",
    name: { en: "Pi", pl: "Liczba pi" },
    value: "3.14159 26535 89793…",
    color: "#d9668a",
    placeholder: true,
    topic: null,
    about: {
      en: "The ratio of any circle's circumference to its diameter. Its digits never end and never settle into a repeating pattern.",
      pl: "Mówi, ile razy obwód każdego koła jest dłuższy od jego średnicy. Cyfry pi po przecinku nigdy się nie kończą ani nie zapętlają."
    },
    fact: {
      en: "NASA's Jet Propulsion Laboratory uses only 15 decimal places of π, even for its most precise interplanetary navigation. With 37 decimal places you could calculate the circumference of the observable universe to within the width of a single hydrogen atom.",
      pl: "Laboratorium NASA JPL nawet do najdokładniejszej nawigacji międzyplanetarnej używa tylko 15 cyfr π po przecinku. A 37 cyfr po przecinku wystarczyłoby, żeby policzyć obwód obserwowalnego Wszechświata z dokładnością do średnicy atomu wodoru."
    },
    source: { label: "NASA JPL", url: "https://www.jpl.nasa.gov/edu/news/how-many-decimals-of-pi-do-we-really-need/" },
    questions: [
      { en: "What could you talk about for hours?", pl: "O czym możesz mówić godzinami?", sample: true },
      { en: "What's your never-ending project?", pl: "Masz jakiś projekt, którego końca nie widać?", sample: true },
      { en: "What's something you never get tired of?", pl: "Co nigdy ci się nie nudzi?", sample: true }
    ]
  },
  {
    key: "e",
    symbol: "e",
    name: { en: "Euler's number", pl: "Liczba Eulera" },
    value: "2.71828 18284 59045…",
    color: "#119aae",
    placeholder: true,
    topic: null,
    about: {
      en: "The number behind natural growth and decay: compound interest, populations, radioactivity. It is the base of the natural logarithm.",
      pl: "Opisuje wszystko, co rośnie albo maleje wykładniczo: procent składany, populacje, rozpad promieniotwórczy. Jest też podstawą logarytmu naturalnego."
    },
    fact: {
      en: "The 37% rule. If you meet candidates one at a time and must decide on the spot, the best strategy is to let the first 37% (that's 1/e) go by, then pick the first one who beats everyone so far. It finds the very best about 37% of the time, and no strategy does better.",
      pl: "Reguła 37%. Załóżmy, że poznajesz kandydatów po kolei i o każdym musisz zdecydować od razu. Najlepiej odpuścić pierwsze 37% (czyli 1/e), a potem wybrać pierwszego, który jest lepszy od wszystkich poprzednich. Tak trafisz na najlepszego w mniej więcej 37% przypadków. Lepszej strategii nie ma."
    },
    source: { label: "Wikipedia: Secretary problem", url: "https://en.wikipedia.org/wiki/Secretary_problem" },
    questions: [
      { en: "What's something that grew on you over time?", pl: "Co ci się spodobało dopiero z czasem?", sample: true },
      { en: "Which small habit has paid off the most for you?", pl: "Który mały nawyk najbardziej ci się opłacił?", sample: true },
      { en: "What would you like to get a little better at every day?", pl: "Co chcesz robić z dnia na dzień coraz lepiej?", sample: true }
    ]
  },
  {
    key: "h",
    symbol: "h",
    name: { en: "Planck constant", pl: "Stała Plancka" },
    value: "6.626 070 15 × 10⁻³⁴ J·s",
    color: "#dd8331",
    placeholder: true,
    topic: null,
    about: {
      en: "It links the energy of light to its frequency and sets the scale of the quantum world. Max Planck introduced it in 1900 and later called the idea \"an act of desperation\".",
      pl: "Łączy energię światła z jego częstotliwością i wyznacza skalę świata kwantowego. Max Planck wprowadził ją w 1900 roku, a później nazwał ten pomysł „aktem desperacji”."
    },
    fact: {
      en: "Since 20 May 2019 the kilogram has been defined by fixing the value of h. Before that, a kilogram was simply the mass of one platinum-iridium cylinder, kept near Paris since 1889.",
      pl: "Od 20 maja 2019 roku kilogram definiuje się przez ustaloną wartość h. Wcześniej kilogram był po prostu masą jednego walca z platyny i irydu, który od 1889 roku przechowuje się pod Paryżem."
    },
    source: { label: "Wikipedia: 2019 revision of the SI", url: "https://en.wikipedia.org/wiki/2019_revision_of_the_SI" },
    questions: [
      { en: "What small thing made your week better?", pl: "Jaka drobna rzecz umiliła ci ten tydzień?", sample: true },
      { en: "What's a tiny detail you always notice?", pl: "Jaki szczegół zawsze rzuca ci się w oczy?", sample: true },
      { en: "What's a small thing that makes a big difference to you?", pl: "Jaki drobiazg dużo ci daje?", sample: true }
    ]
  },
  {
    key: "k",
    symbol: "k",
    name: { en: "Boltzmann constant", pl: "Stała Boltzmanna" },
    value: "1.380 649 × 10⁻²³ J/K",
    color: "#7c66c8",
    placeholder: true,
    topic: null,
    about: {
      en: "It connects temperature with the energy of single particles. Since 2019 it has defined the kelvin.",
      pl: "Łączy temperaturę z energią pojedynczych cząstek. Od 2019 roku to ona definiuje kelwin."
    },
    fact: {
      en: "Boltzmann's entropy formula, S = k log W, is engraved on his gravestone in Vienna. But the k in it was introduced by Max Planck, not by Boltzmann.",
      pl: "Na grobie Boltzmanna w Wiedniu wyryto jego wzór na entropię: S = k log W. Tyle że samo k wprowadził Max Planck, a nie Boltzmann."
    },
    source: { label: "Wikipedia: Boltzmann constant", url: "https://en.wikipedia.org/wiki/Boltzmann_constant" },
    questions: [
      { en: "Summer or winter, and why?", pl: "Lato czy zima i dlaczego?", sample: true },
      { en: "Is your room usually tidy, or more on the high-entropy side?", pl: "Masz zwykle porządek w pokoju czy raczej wysoką entropię?", sample: true },
      { en: "What gives you energy when you're tired?", pl: "Skąd bierzesz energię, kiedy brakuje ci sił?", sample: true }
    ]
  }
];
