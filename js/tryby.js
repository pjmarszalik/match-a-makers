/* ==========================================================
   Match(a)makers - TRYBY Z NICKÓW (Matcha Flap, od v9)

   Żart dla ekipy. W okienku nicku we Flapie wpisz hasło trybu, a zaraz
   po nim swój nick, np. „hasło-Piotr”, i dalej jak zwykle (PIN, Graj).
   Gra i strona dostają wtedy inny wygląd:
   - tryb CEO: czarno-czerwony i groźny (burza, wieżowce, kubek w krawacie),
   - tryb Hanny: różowy jak plakat Hanny (falista ramka, serduszka, kratka),
   - tryb gwatemalski: wulkany, kwezale, tkanina w paski i zegar
     z godziną w Gwatemali w rogu gry.
   To tylko wygląd: wynik idzie do zwykłego rankingu pod zwykłym nickiem,
   a hitbox, rozmiar i prędkość są takie same jak zawsze.

   Wyłączanie: przycisk „Powrót” nad grą albo to samo hasło z tym samym
   nickiem jeszcze raz. Samo hasło (bez nicku) przełącza tryb dla obecnego
   nicku. Tryb należy do nicku, który go włączył: gdy na tym urządzeniu
   zagra ktoś inny (inny nick bez hasła), gra wraca do zwykłego wyglądu.
   W kulisach trybów nie ma (hasło trybu wychodzi z kulis do zwykłej gry).

   W kodzie strony nie ma haseł, są tylko ich skróty (SHA-256 z solą),
   więc ze źródła strony nie da się ich wyczytać. Nowe hasło albo inna
   pisownia: w konsoli przeglądarki na stronie gry wpisz
   MM_TRYBY.hashOf("same litery hasła") i dopisz wynik do listy PHRASES
   razem z liczbą liter.
   ========================================================== */

(function () {
  var KU = window.MM_KULISY || null;
  var SALT = "match(a)makers/tryb:";
  // [tryb, liczba liter hasła, SHA-256(SALT + litery)]; jedno hasło może mieć kilka pisowni
  var PHRASES = [
    ["ceo", 16, "7328541304f13f02141b689884408d8ac75ae16bf1934bb99293a112fed56a24"],
    ["ceo", 17, "18b93737c20bca2eca4f5572451ae3370157b32d782b4b6c7ac81a30eafcc551"],
    ["hanna", 20, "6fbaf59b49aec7e9c829a4f0dc906e4b914f08a7b5f80a8ddc3564eb418bdfa5"],
    ["hanna", 21, "59ff2973da74d54359af835898a041325c1d21604aba70fbe152e0ae98646e00"],
    ["gt", 12, "96b0af5dc194be4d164bf1f6c50817f079050b69e1d2d1d57a1fa5f66040bf2d"]
  ];
  /* kolory kubka w grze (zmieniają się co punkt) i kolor paska przeglądarki w telefonie */
  var MODES = {
    ceo: { colors: ["#e63946", "#d9a21b", "#aab3bd", "#f1ece4"], meta: "#0c0c0f" },
    hanna: { colors: ["#ef7fa8", "#8fb23e", "#e5608f", "#6f9a3a"], meta: "#fdeef3" },
    gt: { colors: ["#d7263d", "#f4a300", "#0f9d8f", "#7b3fa0"], meta: "#eef5fa" }
  };
  var NAMES = ["ceo", "hanna", "gt"];
  var ICONS = {
    ceo: '<path d="M9.5 3h5l-1 3.2h-3z"/><path d="M10.5 6.2 8 16.5l4 4.5 4-4.5-2.5-10.3"/>',
    hanna: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    gt: '<path d="M3 20h18l-6-10h-2l-1 1.5L11 10H9z"/><path d="M11.5 6.5c0-1.5 1.5-2 1.5-3.5M14.5 7c.5-1.2 2-1.4 2-3"/>'
  };
  var demo = /[?&]demo=1(&|$)/.test(location.search);
  var KEY = (demo ? "mm-demo-" : "mm-") + "tryb"; // {m: tryb, n: nick (małymi literami), "" = następny nick}

  /* litera bez ogonków i akcentów, małą literą (Sánchez = sanchez) */
  function fold(ch) {
    var c = ch.normalize ? ch.normalize("NFD").replace(/\p{M}/gu, "") : ch;
    return c.toLowerCase();
  }
  function head(raw, n) { // pierwsze n liter wpisu i miejsce, gdzie się kończą
    var s = String(raw || ""), letters = "", i = 0;
    for (; i < s.length && letters.length < n; i++) {
      var ch = s.charAt(i);
      if (/\p{L}/u.test(ch)) letters += fold(ch);
    }
    return { letters: letters, end: i, text: s };
  }
  function sha(s) { return KU && KU.sha256 ? KU.sha256(s) : ""; }

  /* hasło trybu + nick z okienka: {mode, nick} albo null (zwykły nick).
     Liczą się same litery hasła (myślniki, spacje i wielkość liter nie mają znaczenia),
     a zaraz po haśle nie może być litery, więc nick, który tylko zaczyna się
     tak jak hasło, zostaje zwykłym nickiem. Nick to reszta wpisu (może być pusta). */
  function parse(raw) {
    for (var i = 0; i < PHRASES.length; i++) {
      var p = PHRASES[i], h = head(raw, p[1]);
      if (h.letters.length !== p[1] || sha(SALT + h.letters) !== p[2]) continue;
      var rest = h.text.slice(h.end);
      if (/^\p{L}/u.test(rest)) continue;
      return { mode: p[0], nick: rest.replace(/^[^\p{L}\p{N}]+/u, "") };
    }
    return null;
  }
  function hashOf(letters) {
    var l = String(letters || "").split("").map(function (ch) { return /\p{L}/u.test(ch) ? fold(ch) : ""; }).join("");
    return { letters: l.length, hash: sha(SALT + l) };
  }

  /* ---------- stan: który tryb i dla którego nicku (w tej przeglądarce) ---------- */
  function state() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { st = null; }
    if (!st || typeof st !== "object" || !MODES[st.m]) return null;
    return { m: st.m, n: typeof st.n === "string" ? st.n.toLowerCase() : "" };
  }
  /* tryb, który widać przy tym nicku (null = zwykły wygląd) */
  function get(nickKey) {
    var st = state();
    return st && (!st.n || st.n === String(nickKey || "").toLowerCase()) ? st.m : null;
  }
  function set(mode, nickKey) {
    try {
      if (MODES[mode]) localStorage.setItem(KEY, JSON.stringify({ m: mode, n: String(nickKey || "").toLowerCase() }));
      else localStorage.removeItem(KEY);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- zegar trybu gwatemalskiego ----------
     Gwatemala ma cały rok UTC−6 (bez czasu letniego). Różnicę z Polską
     liczymy z prawdziwej strefy Europe/Warsaw (zimą 7 h, latem 8 h). */
  function plOffset(now) {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(now));
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === "hour") h = +p.value % 24; if (p.type === "minute") m = +p.value; });
      var d = new Date(now), diff = h * 60 + m - (d.getUTCHours() * 60 + d.getUTCMinutes());
      if (diff > 720) diff -= 1440;
      if (diff < -720) diff += 1440;
      return diff === 60 || diff === 120 ? diff : 60;
    } catch (e) { return 60; }
  }
  function gtClock(now) {
    now = now || Date.now();
    var d = new Date(now - 6 * 3600 * 1000);
    return { h: d.getUTCHours(), m: d.getUTCMinutes(), behind: (plOffset(now) + 360) / 60 };
  }

  /* wygląd od pierwszej klatki (bez mignięcia zwykłej strony); gra sprawdza to jeszcze raz */
  if (document.getElementById("tryb-bar") && window.MM_BOARD && MM_BOARD.enabled() && !(KU && KU.active && KU.active())) {
    var first = null;
    try { first = get(window.MM && MM.load ? MM.load((demo ? "mm-demo-" : "mm-") + "nick", "") : ""); } catch (e) { first = null; }
    if (first) document.body.classList.add("tryb", "tryb-" + first);
  }

  window.MM_TRYBY = {
    parse: parse,
    state: state,
    get: get,
    set: set,
    MODES: MODES,
    NAMES: NAMES,
    ICONS: ICONS,
    gtClock: gtClock,
    hashOf: hashOf
  };
})();
