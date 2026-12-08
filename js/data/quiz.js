/* ==========================================================
   QUIZ "Jaką jesteś stałą?"
   Każda odpowiedź daje punkty stałym (pts, klucze z js/data/stale.js: "pi", "e",
   "h", "k"): 2 punkty swojej stałej, a czasem 1 punkt pokrewnej.
   Wygrywa stała z największą sumą. Przy remisie liczy się najpóźniejsza
   odpowiedź (najpierw jej stała za 2 punkty, potem ta za 1).
   Punkty są rozłożone tak, że każda stała wygrywa mniej więcej co czwarty
   raz. Po zmianie pts pilnuj, żeby każda stała miała tyle samo punktów
   do zdobycia (teraz 18) i tyle samo razy dawała i dostawała punkt.
   results: opis (text), jak rozmawiasz (talk), z którą stałą rozmawia się
   najlepiej (match = key innej stałej) i dlaczego (matchWhy).
   Zapis e^(iπ) strona pokazuje jako potęgę.
   ========================================================== */

window.MM_QUIZ = [
  {
    q: { en: "Monday, 8:15 lecture. Where are you?", pl: "Poniedziałek, wykład na 8:15. Gdzie jesteś?" },
    a: [
      { en: "Back row, still chatting to someone I met on the tram", pl: "W ostatnim rzędzie, dalej gadam z kimś z tramwaju", pts: { pi: 2 } },
      { en: "In my usual seat. Haven't missed one this term", pl: "Tam, gdzie zawsze. W tym semestrze zero nieobecności", pts: { e: 2, h: 1 } },
      { en: "Front row at 8:14, with a spare pen", pl: "W pierwszym rzędzie o 8:14, z zapasowym długopisem", pts: { h: 2, e: 1 } },
      { en: "Bursting in at 8:30 and saying hi to the whole room", pl: "Wpadam o 8:30 i witam się z całą salą", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "Group project due at midnight. What do you post in the group chat?", pl: "Projekt grupowy, oddajemy o północy. Co wrzucasz na grupę?" },
    a: [
      { en: "A 3:14 voice message that cuts off mid-sentence", pl: "Głosówkę na 3:14, która urywa się w pół zdania", pts: { pi: 2, k: 1 } },
      { en: "'Next time, let's start a month earlier'", pl: "„Następny projekt zaczynamy miesiąc wcześniej”", pts: { e: 2, h: 1 } },
      { en: "'Page 4, equation 3: there's a minus missing'", pl: "„Strona 4, równanie 3: brakuje minusa”", pts: { h: 2 } },
      { en: "'Call? I've got energy drinks and zero slides'", pl: "„Dzwonimy? Mam energetyki i zero slajdów”", pts: { k: 2, pi: 1 } }
    ]
  },
  {
    q: { en: "BUW library in exam season. Where do you sit?", pl: "BUW w sesji. Gdzie siadasz?" },
    a: [
      { en: "Nowhere. I meet someone on the stairs and we talk until closing", pl: "Nigdzie. Spotykam kogoś na schodach i gadamy do zamknięcia", pts: { pi: 2, k: 1 } },
      { en: "I check 37% of the seats, then take the first that beats them all", pl: "Sprawdzam 37% miejsc i siadam na pierwszym lepszym od nich wszystkich", pts: { e: 2 } },
      { en: "By the one socket that works. I know exactly where it is", pl: "Przy jedynym działającym gniazdku. Wiem dokładnie, gdzie jest", pts: { h: 2 } },
      { en: "In the roof garden, with ten friends and no books", pl: "W ogrodzie na dachu, z dziesięcioma znajomymi i bez książek", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "Dorm kitchen, 10 p.m. What are you up to?", pl: "Kuchnia w akademiku, 22:00. Co robisz?" },
    a: [
      { en: "Making pizza and chatting to whoever walks in", pl: "Robię pizzę i gadam z każdym, kto wejdzie", pts: { pi: 2 } },
      { en: "Feeding my sourdough starter. Day 40 and still growing", pl: "Dokarmiam zakwas. Ma już 40 dni i ciągle rośnie", pts: { e: 2 } },
      { en: "Pierogi for the week. Energy in small packets", pl: "Lepię pierogi na tydzień. Energia w małych porcjach", pts: { h: 2 } },
      { en: "Cooking for twelve. The smoke alarm joins the party", pl: "Gotuję dla dwunastu osób. Czujnik dymu też włącza się do zabawy", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "You're whisking matcha with a bamboo whisk. How?", pl: "Ubijasz matchę bambusową miotełką. Jak to robisz?" },
    a: [
      { en: "In circles. I know it's supposed to be zigzags", pl: "W kółko. Wiem, że powinno się zygzakiem", pts: { pi: 2 } },
      { en: "Slowly at first, then faster and faster", pl: "Najpierw powoli, potem coraz szybciej", pts: { e: 2 } },
      { en: "Zigzags for exactly 15 seconds, like in the tutorial", pl: "Zygzakiem przez równe 15 sekund, jak na filmiku", pts: { h: 2 } },
      { en: "So hard there's foam on the ceiling", pl: "Tak mocno, że piana ląduje na suficie", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "The whole M1 line with someone you barely know. How does it go?", pl: "Cała linia M1 z kimś, kogo ledwo znasz. Jak to wygląda?" },
    a: [
      { en: "We stay on at Młociny and keep talking all the way back to Kabaty", pl: "Na Młocinach nie wysiadamy i gadamy całą drogę z powrotem na Kabaty", pts: { pi: 2 } },
      { en: "Awkward silence at Kabaty, inside jokes by Młociny", pl: "Na Kabatach niezręczna cisza, na Młocinach mamy już swoje żarty", pts: { e: 2 } },
      { en: "We ride in silence and neither of us minds", pl: "Jedziemy w ciszy i nikomu to nie przeszkadza", pts: { h: 2 } },
      { en: "Half the carriage joins in", pl: "Do rozmowy dołącza pół wagonu", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "Friday, 9 p.m. Where can we find you?", pl: "Piątek, 21:00. Gdzie cię szukać?" },
    a: [
      { en: "On a walk round Pole Mokotowskie that ends up in Powiśle at 3 a.m.", pl: "Na spacerze po Polu Mokotowskim, a o 3 w nocy ląduję na Powiślu", pts: { pi: 2 } },
      { en: "Same pub as always. It gets better every week", pl: "W tej samej knajpie co zawsze. Z tygodnia na tydzień jest coraz lepiej", pts: { e: 2 } },
      { en: "At home, doing a 1000-piece puzzle one piece at a time", pl: "W domu. Układam puzzle z 1000 elementów, kawałek po kawałku", pts: { h: 2, e: 1 } },
      { en: "At a house party so hot we open the windows in December", pl: "Na domówce. Jest tak gorąco, że w grudniu otwieramy okna", pts: { k: 2 } }
    ]
  },
  {
    q: { en: "You get a matcha at the Student Club. There are two cups: “I'm playing” and “not playing”. What next?", pl: "Dostajesz matchę w Klubie Studenta. Są dwa kubki: „gram w grę” i „nie gram w grę”. Co dalej?" },
    a: [
      { en: "“I'm playing”, and by round three we're just chatting anyway", pl: "Biorę „gram w grę”, a po trzeciej rundzie i tak już tylko gadamy", pts: { pi: 2 } },
      { en: "“Not playing” today, but I'm back tomorrow for the other one", pl: "Dziś „nie gram w grę”, ale jutro wracam po ten drugi", pts: { e: 2 } },
      { en: "First I read the rules properly, then I pick", pl: "Najpierw dokładnie czytam zasady, potem wybieram", pts: { h: 2 } },
      { en: "“Not playing”, and I challenge a stranger to a Flap duel straight away", pl: "Biorę „nie gram w grę” i od razu wyzywam kogoś obcego na duel we Flapie", pts: { k: 2, pi: 1 } }
    ]
  }
];

window.MM_QUIZ_RESULTS = {
  pi: {
    text: {
      en: "Nobody has heard you tell the same story twice, or get to the end of one. The digits of π don't repeat or end either.",
      pl: "Nigdy nie opowiadasz dwa razy tej samej historii i żadnej nie kończysz. Cyfry pi po przecinku też się nie powtarzają i nigdy nie kończą."
    },
    talk: {
      en: "You start with the weather, and two hours later nobody remembers how you got to black holes.",
      pl: "Zaczynasz od pogody, a po dwóch godzinach nikt nie pamięta, jak zeszło na czarne dziury."
    },
    match: "e",
    matchWhy: {
      en: "Euler's number comes back every week for the next part of the story.",
      pl: "Liczba e co tydzień wraca po ciąg dalszy."
    }
  },
  e: {
    text: {
      en: "You do a little every day from October, and by January nobody in your year can keep up. Compound interest grows the same way, and that's where Bernoulli first ran into e.",
      pl: "Od października robisz codziennie po trochu, a w styczniu nikt na roku już za tobą nie nadąża. Tak samo działa procent składany. Właśnie przy nim Bernoulli pierwszy raz trafił na liczbę e."
    },
    talk: {
      en: "You listen for the first 37% of the conversation, then come in with the best line of the evening.",
      pl: "Przez pierwsze 37% rozmowy słuchasz, a potem rzucasz najlepszy tekst wieczoru."
    },
    match: "pi",
    matchWhy: {
      en: "You and π meet in e^(iπ) + 1 = 0, an equation some people get as a tattoo.",
      pl: "Z liczbą pi spotykacie się we wzorze e^(iπ) + 1 = 0, który niektórzy mają wytatuowany."
    }
  },
  h: {
    text: {
      en: "You spot the typo on slide 12 before the lecturer does. Since 2019 the kilogram has been defined using the Planck constant, and your notes are the standard for your whole year.",
      pl: "Literówkę na slajdzie 12 widzisz szybciej niż wykładowca, a twoje notatki to wzorzec dla całego roku. Trochę jak stała Plancka, przez którą od maja 2019 definiuje się kilogram."
    },
    talk: {
      en: "You remember a number someone mentioned an hour ago, down to the last decimal.",
      pl: "Liczbę, którą ktoś rzucił godzinę temu, pamiętasz co do ostatniej cyfry po przecinku."
    },
    match: "k",
    matchWhy: {
      en: "It was Planck who introduced you two, back in 1900.",
      pl: "To Planck was sobie przedstawił, jeszcze w 1900 roku."
    }
  },
  k: {
    text: {
      en: "You walk into a cold room and ten minutes later everyone's taking their jumpers off. Your desk only ever gets messier, but that's the second law of thermodynamics, so it's not your fault.",
      pl: "Wchodzisz do zimnej sali i po dziesięciu minutach wszyscy zdejmują swetry. Bałagan na biurku tylko rośnie, ale to druga zasada termodynamiki, więc nie twoja wina."
    },
    talk: {
      en: "You raise the temperature of any conversation, and five minutes later everyone's talking at once.",
      pl: "Podnosisz temperaturę każdej rozmowy i po pięciu minutach wszyscy mówią naraz."
    },
    match: "h",
    matchWhy: {
      en: "After a party, only the Planck constant knows who left their keys where.",
      pl: "Po imprezie tylko stała Plancka wie, kto gdzie zostawił klucze."
    }
  }
};
