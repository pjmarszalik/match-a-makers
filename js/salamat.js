/* ==========================================================
   match(a)makers - UKRYTY TRYB SALAMAT (od v11)

   Żart dla ekipy. W zwykłej grze (Flap) wpisz tajny nick i tajny PIN
   (zna je ekipa; kilka pisowni nicku działa), potem Graj.
   Na tym urządzeniu obok zakładek Flap i Duel pojawia się trzecia:
   „Salamat” (salamat.html). Tam uderzenie w bambus nie kończy gry:
   gra staje, na ekranie jest salawat, telefon czyta go na głos,
   a potem lecisz dalej z tym samym wynikiem.

   Nick z tym PIN-em nie trafia do rankingu (strona nie pyta nawet arkusza).
   Bez hasła zakładki nie widać. Przycisk „Ukryj” na stronie Salamat
   chowa ją z powrotem.

   W kodzie są tylko skróty SHA-256 (sól + litery nicku + "/" + PIN).
   Nowa pisownia: w konsoli na stronie gry MM_SALAMAT.hashOf("litery nicku", "PIN").

   EKRAN RANKINGU (od v11.2): drugi tajny nick + tajny PIN w tym samym okienku
   otwiera ranking.html, czyli ranking Matcha Flap na pełny ekran, odświeżany
   na żywo (do wyświetlania w tle na wydarzeniu). Też tylko skróty SHA-256
   (sól "match(a)makers/ranking:"); nowa pisownia: MM_SALAMAT.hashOf("litery", "PIN", "ranking").
   ========================================================== */
(function () {
  var KEY = "mm-salamat"; // "1" = zakładka widoczna na tym urządzeniu
  var SALT = "match(a)makers/salamat:";
  var HASHES = [
    "ebe2d2a073e15cd92b1613841cbdbf5889692f5137460207b7a0eb82c5e35232",
    "b50b4b046909f05aa579238c4f981a4d2b56976033a2226e271c0a855c33474f",
    "90957303c2eebf02f58193b0e8f93bc405eaed94ab78fbc868428140aab590c9",
    "6c4b6780037f188e0c26c2db3bda4e0ed0c3edc649028106375d531504c7f852",
    "33b19db1dd1aa64a0fde690b1f0e26104c7fe322ec8e14959e631d1d30ed2d20",
    "5572358c302018705e56d54ba4061546f4f7d4f24158ab0bd097ee47ea12f279",
    "7bd95acaadc96fd017000b18ae806a1bd587fb6c69c8c41cc5538824652875a4",
    "aa5c4545db63b2b3709780cea62936e8ca6ea056162e587f89437b3be6cea0a7",
    "a405c1f1eb3ff5213f79a13f73e5bc3a09cdf2f04563dc540abe4502e6ffff26",
    "913be4dbf52c98fb7e12734d5118775d5f6fca6611fc25d8c398bd6c5f1e3e9e"
  ];

  function letters(s) {
    s = String(s || "");
    if (s.normalize) s = s.normalize("NFD").replace(/\p{M}/gu, "");
    return s.toLowerCase().replace(/[^\p{L}]/gu, "");
  }
  function sha(s) {
    var KU = window.MM_KULISY;
    return KU && KU.sha256 ? KU.sha256(s) : "";
  }
  var SCREEN = [
    "f0490c01c6635e3f4850fbc3fd8632576d5694eb27cf063629130e7bc605cce3",
    "c707243777187f5dac5ca96cf2274fe154ee5972cda74f66c1ded093a3aa3099",
    "320a76d0cb596de4043a90a0574dc8461819d7169edf9d65434350b5c644eba8"
  ];
  function hashOf(nick, pin, kind) {
    return sha((kind === "ranking" ? "match(a)makers/ranking:" : SALT) + letters(nick) + "/" + String(pin || "").trim());
  }
  /* nick + PIN z okienka nicku: true = hasło ekranu rankingu */
  function screen(nick, pin) {
    var l = letters(nick);
    if (l.length < 5 || l.length > 12 || !/^[0-9]{3}$/.test(String(pin || "").trim())) return false;
    return SCREEN.indexOf(hashOf(nick, pin, "ranking")) >= 0;
  }

  function unlocked() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function set(on) {
    try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) { /* tryb prywatny */ }
  }
  /* nick + PIN z okienka nicku: true = to hasło Salamat */
  function check(nick, pin) {
    var l = letters(nick);
    if (l.length < 10 || l.length > 16 || !/^[0-9]{3}$/.test(String(pin || "").trim())) return false;
    return HASHES.indexOf(hashOf(nick, pin)) >= 0;
  }

  window.MM_SALAMAT = { unlocked: unlocked, set: set, check: check, screen: screen, hashOf: hashOf };
})();
