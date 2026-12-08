/* ==========================================================
   match(a)makers - KULISY (tryb dla organizatorów we Flapie)

   Jak wejść: w okienku nicku we Flapie wpisz tajne hasło (znają je
   organizatorzy), a zaraz po nim swój nick, np. „hasło-Piotr”. Liczą się
   same litery hasła: wielkość liter, cyfry, spacje, myślniki, kropki,
   przecinki i cudzysłowy nie mają znaczenia. PIN-u w kulisach nie ma.
   W kulisach:
   - wyniki idą do osobnego rankingu organizatorów (zakładka "Kulisy"
     w arkuszu), nigdy do rankingu publicznego,
   - strona jest ciemniejsza, a przy grze można samemu wybrać skórkę,
     kształt kubka, tło i kolor kubka,
   - przycisk „Opuść kulisy” wraca do zwykłej gry.

   W kodzie strony NIE MA hasła, jest tylko jego skrót (HASH niżej), więc
   hasła nie da się wyczytać ze źródła strony. Po wpisaniu hasła strona liczy
   z niego przepustkę (SHA-256 z solą powtórzone 5000 razy) i tylko przepustkę
   zapamiętuje w przeglądarce i wysyła do arkusza. Samego hasła nie ma więc
   ani w pamięci przeglądarki, ani w tym, co strona wysyła. Prawdziwe hasło zna
   tylko skrypt arkusza (KULISY_KEY w ranking-apps-script.gs) i liczy z niego
   tę samą przepustkę: bez niej nikt nie zapisze ani nie odczyta rankingu
   kulis, a nicki podobne do hasła (hasło z literówką, hasło po nicku) arkusz
   odrzuca w rankingu publicznym.
   Dwie uwagi:
   - kto dorwie się do przeglądarki, w której ktoś jest w kulisach, może
     wyczytać z niej przepustkę i też wejść do kulis. Przed oddaniem laptopa
     komuś obcemu kliknij „Opuść kulisy”, wtedy przepustka znika.
   - hasło z kilku zwykłych słów uparta osoba może w końcu odgadnąć z HASH-a,
     sprawdzając po kolei całe zdania. Im dłuższe i dziwniejsze zdanie, tym
     dłużej by to trwało.

   Zmiana hasła (na przykład na „ala ma kota i psa”):
   1. W skrypcie arkusza wpisz KULISY_KEY = "alamakotaipsa" (same litery,
      bez spacji, myślników i cyfr, bo cyfry się nie liczą) i wdróż nową
      wersję.
   2. Na stronie gry otwórz konsolę przeglądarki (F12) i wpisz
      MM_KULISY.hashOf("alamakotaipsa"). Wynik wklej niżej jako HASH,
      a liczbę liter (tu 13) jako LETTERS.
   Hasło musi mieć co najmniej 12 liter (krótsze skrypt arkusza odrzuca).
   Po zmianie hasła każdy organizator wchodzi do kulis od nowa.

   Test bez arkusza: gra.html?demo=1 (ranking kulis zostaje w przeglądarce).

   USUWANIE NICKU Z RANKINGU (od v8, 30.11.2026)
   W okienku nicku we Flapie wpisz drugie hasło, a zaraz po nim nick
   do usunięcia, np. „hasło-Bartek”. Strona nic nie zapisuje jako nick ani
   wynik, tylko prosi arkusz o ukrycie tego nicku w rankingach (w arkuszu
   także w starej zakładce Ninja). Arkusz dopisuje wtedy wiersz z nickiem i x w kolumnie E, więc
   nick znika i już nie wraca. Cofnięcie: usuń w arkuszu ten wiersz
   (w kolumnie F ma dopisek „usunięty hasłem z gry”).
   Hasło działa tak samo jak hasło kulis: strona zna tylko skrót (RM_HASH),
   a prawdziwe hasło jest tylko w skrypcie arkusza (USUN_KEY).
   Zmiana hasła: USUN_KEY w skrypcie (same litery, co najmniej 8) i nowa
   wersja wdrożenia; tu RM_HASH = MM_KULISY.hashOfRemove("litery")
   i RM_LETTERS = liczba liter.
   ========================================================== */

(function () {
  var C = window.MM_CONFIG || {};
  var HASH = "5ebefcbc39d8143726457ed1b74729c49dc0ec7abdab2c4a6a35daa3aeab3155"; // MM_KULISY.hashOf(litery hasła)
  var LETTERS = 20;          // tyle liter ma hasło
  var SALT = "match(a)-makers/kulisy/pass"; // sól przepustki (ta sama w skrypcie arkusza)
  var ROUNDS = 5000;         // tyle razy liczymy SHA-256 (ok. 0,1 s na komputerze, do 0,4 s na wolnym telefonie)
  var CHECK = "match(a)-makers/kulisy/check"; // HASH = SHA-256(CHECK + ":" + przepustka)
  var MAX_NAME = 30;         // tyle samo co w rankingu publicznym
  // usuwanie nicku z rankingu (hasło z nickiem do usunięcia)
  var RM_HASH = "c06909c329a6aadcdde342f6a31ad75f26bab07a3894f3f43a83c27588f931aa";  // MM_KULISY.hashOfRemove(litery hasła)
  var RM_LETTERS = 10;       // tyle liter ma to hasło
  var RM_SALT = "match(a)-makers/usun/pass";
  var RM_CHECK = "match(a)-makers/usun/check";
  var demo = /[?&]demo=1(&|$)/.test(location.search);
  var P = demo ? "mm-demo-" : "mm-";
  var STATE = P + "kulisy";  // {nick, key = przepustka} w tej przeglądarce, dopóki ktoś nie opuści kulis

  /* ---------- SHA-256 (bez crypto.subtle, które działa tylko na https) ---------- */
  var SHA_K = [], SHA_H = [];
  (function () {
    var n = 2, found = 0;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    while (found < 64) {
      var prime = true;
      for (var d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
      if (prime) {
        if (found < 8) SHA_H[found] = frac(Math.pow(n, 1 / 2));
        SHA_K[found] = frac(Math.pow(n, 1 / 3));
        found++;
      }
      n++;
    }
  })();
  function utf8(s) {
    if (window.TextEncoder) return Array.prototype.slice.call(new TextEncoder().encode(s));
    var b = unescape(encodeURIComponent(s)), out = [];
    for (var i = 0; i < b.length; i++) out.push(b.charCodeAt(i));
    return out;
  }
  function ror(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256(str) {
    var m = utf8(String(str)), bits = m.length * 8;
    m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    var hi = Math.floor(bits / 4294967296), lo = bits >>> 0;
    m.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var H = SHA_H.slice(), w = new Array(64);
    for (var off = 0; off < m.length; off += 64) {
      var i;
      for (i = 0; i < 16; i++) w[i] = (m[off + 4 * i] << 24) | (m[off + 4 * i + 1] << 16) | (m[off + 4 * i + 2] << 8) | m[off + 4 * i + 3];
      for (i = 16; i < 64; i++) {
        var x = w[i - 15], y = w[i - 2];
        w[i] = (w[i - 16] + (ror(x, 7) ^ ror(x, 18) ^ (x >>> 3)) + w[i - 7] + (ror(y, 17) ^ ror(y, 19) ^ (y >>> 10))) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) | 0;
        var t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (v) { return ("0000000" + (v >>> 0).toString(16)).slice(-8); }).join("");
  }
  /* skrót hasła: SHA-256 z solą powtórzone ROUNDS razy, żeby zgadywanie hasła
     (sprawdzanie po kolei ogromnej liczby możliwości) było bardzo powolne */
  var memo = Object.create(null);
  function slowHash(text, salt) {
    var s = String(text), salt2 = salt || SALT, id = salt2 + "\n" + s;
    if (memo[id]) return memo[id];
    var h = sha256(salt2 + ":" + s);
    for (var r = 1; r < ROUNDS; r++) h = sha256(h + s);
    return (memo[id] = h);
  }
  function known(letters, salt) { return !!memo[(salt || SALT) + "\n" + letters]; }
  /* przepustka z liter hasła (to ją zna arkusz) i sprawdzenie przepustki z HASH-em */
  function passOf(letters) { return slowHash(letters); }
  function isPass(p) { return typeof p === "string" && /^[0-9a-f]{64}$/.test(p) && sha256(CHECK + ":" + p) === HASH; }
  function hashOf(letters) { return sha256(CHECK + ":" + passOf(String(letters || "").toLowerCase().replace(/[^\p{L}]/gu, ""))); }
  /* to samo dla hasła do usuwania nicków (inna sól, więc inna przepustka) */
  function rmPassOf(letters) { return slowHash(letters, RM_SALT); }
  function isRmPass(p) { return typeof p === "string" && /^[0-9a-f]{64}$/.test(p) && sha256(RM_CHECK + ":" + p) === RM_HASH; }
  function hashOfRemove(letters) { return sha256(RM_CHECK + ":" + rmPassOf(String(letters || "").toLowerCase().replace(/[^\p{L}]/gu, ""))); }

  /* ---------- nick: te same zasady co w rankingu publicznym ---------- */
  function cleanName(s) {
    var t = String(s || "").replace(/\p{DI}/gu, "").replace(/\s/g, " ").replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "");
    if (t.normalize) t = t.normalize("NFC");
    t = t.replace(/ +/g, " ").trim();
    var a = Array.from(t);
    if (a.length > MAX_NAME) t = a.slice(0, MAX_NAME).join("").replace(/[ ._-]+$/, "");
    return /[\p{L}\p{N}]/u.test(t) ? t : "";
  }
  function key(name) { return String(name || "").toLowerCase(); }

  /* hasło + nick z okienka: {key: przepustka, nick} albo null (zwykły nick).
     Liczą się pierwsze litery wpisu, wszystko inne między nimi (spacje, myślniki, kropki,
     przecinki, cudzysłowy, cyfry) jest pomijane, więc ala-ma-kota-..., „Ala Ma Kota” ...
     i ala/ma/kota/... to to samo. Nick to reszta wpisu po ostatniej literze hasła.
     Hasła z literówką strona nie rozpozna; taki nick odrzuca arkusz (nearKey_ w skrypcie). */
  function head(raw, n) { // pierwsze litery wpisu (n albo tyle, ile ma hasło) i miejsce, gdzie się kończą
    var s = String(raw || ""), letters = "", i = 0, want = n || LETTERS;
    for (; i < s.length && letters.length < want; i++) {
      var ch = s.charAt(i);
      if (/\p{L}/u.test(ch)) letters += ch.toLowerCase();
    }
    return { letters: letters, end: i, text: s };
  }
  function parse(raw) {
    var h = head(raw);
    if (h.letters.length === LETTERS && isPass(passOf(h.letters))) {
      return { key: passOf(h.letters), nick: cleanName(h.text.slice(h.end).replace(/^[^\p{L}\p{N}]+/u, "")) }; // bez „-” czy „, ” przed nickiem
    }
    return null;
  }
  /* hasło do usuwania + nick: {key: przepustka, nick} albo null. Nick może być pusty (wtedy strona prosi o nick). */
  function parseRemove(raw) {
    var h = head(raw, RM_LETTERS);
    if (h.letters.length === RM_LETTERS && isRmPass(rmPassOf(h.letters))) {
      return { key: rmPassOf(h.letters), nick: cleanName(h.text.slice(h.end).replace(/^[^\p{L}\p{N}]+/u, "")) };
    }
    return null;
  }
  /* true, gdy parse(raw) albo parseRemove(raw) policzy skrót pierwszy raz
     (to trwa chwilę, więc strona najpierw pokazuje, że sprawdza); warm(raw) liczy oba */
  function slowCheck(raw) {
    var h = head(raw), r = head(raw, RM_LETTERS);
    return (h.letters.length === LETTERS && !known(h.letters)) || (r.letters.length === RM_LETTERS && !known(r.letters, RM_SALT));
  }
  function warm(raw) { parse(raw); parseRemove(raw); }

  /* prośba do arkusza: ukryj ten nick w rankingu Flap i Ninja.
     Odpowiedź: {status: "ok", name, found: ["flap", "ninja"]} albo
     {status: "key" (arkusz nie zna tego hasła) | "old" (stary skrypt) | "name" | "off" (brak internetu)} */
  function remove(pass, name) {
    var n = cleanName(name);
    if (!n) return Promise.resolve({ status: "name" });
    if (demo) return new Promise(function (resolve) { setTimeout(resolve, 300); }).then(function () { return demoRemove(n); });
    if (!url()) return Promise.resolve({ status: "off" });
    var body = JSON.stringify({ action: "remove", key: pass, name: n });
    return withTimeout(fetch(url(), { method: "POST", body: body }).then(readJson), 15000).then(function (d) {
      if (d && d.ok && d.removed) return { status: "ok", name: cleanName(d.name) || n, found: Array.isArray(d.found) ? d.found : [] };
      if (d && d.ok === false && (d.error === "key" || d.error === "name")) return { status: d.error };
      return { status: "old" }; // stary skrypt nie zna action "remove" (i niczego nie zapisał)
    }, function () { return { status: "off" }; });
  }
  /* demo: lista ukrytych nicków wspólna dla obu gier (czytają ją js/leaderboard.js i js/ninja-board.js) */
  function demoRemove(n) {
    var k = key(n), list = [], found = [];
    try { list = JSON.parse(localStorage.getItem("mm-demo-banned")) || []; } catch (e) { list = []; }
    [["flap", "mm-demo-board"], ["ninja", "mm-demo-ninja-board"]].forEach(function (g) {
      var rows = null;
      try { rows = JSON.parse(localStorage.getItem(g[1])); } catch (e) { rows = null; }
      var seed = window.MM_DEMO_SEEDS && MM_DEMO_SEEDS[g[0]];
      if (!Array.isArray(rows)) rows = seed ? seed() : [];
      rows.forEach(function (x) { if (key(x.name) === k) { found.push(g[0]); n = x.name; } });
    });
    if (list.indexOf(k) < 0) list.push(k);
    try { localStorage.setItem("mm-demo-banned", JSON.stringify(list)); } catch (e) { /* nic */ }
    return { status: "ok", name: n, found: found };
  }

  /* ---------- stan: kto jest w kulisach na tym urządzeniu ---------- */
  function active() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(STATE)); } catch (e) { st = null; }
    if (!st || typeof st !== "object") return null;
    if (!isPass(st.key)) { leave(); return null; } // stara albo zła przepustka (np. po zmianie hasła): nic po niej nie zostaje
    var nick = cleanName(st.nick);
    return nick ? { nick: nick, key: st.key } : null;
  }
  function enter(nick, k) {
    try { localStorage.setItem(STATE, JSON.stringify({ nick: cleanName(nick), key: k })); return true; } catch (e) { return false; }
  }
  function leave() {
    try { localStorage.removeItem(STATE); } catch (e) { /* nic */ }
  }

  /* ---------- ranking kulis (ten sam adres Apps Script, game=kulisy + hasło) ---------- */
  function url() { return String(C.leaderboardUrl || "").trim(); }
  function enabled() { return demo || url().length > 0; }
  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { reject(new Error("timeout")); }, ms);
      promise.then(function (v) { clearTimeout(timer); resolve(v); }, function (e) { clearTimeout(timer); reject(e); });
    });
  }
  function readJson(r) {
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }
  /* błędy, przy których ponowne wysłanie nic nie da (key = arkusz nie zna tego hasła) */
  function fail(code) {
    var e = new Error(code || "error");
    e.permanent = /^(name|score|too fast|bad request|banned|key)$/.test(code || "");
    return e;
  }

  function board(secret) {
    var cache = null;
    var verified = false; // skrypt w arkuszu odpowiedział, że zna ranking kulis
    function check(d) {
      if (!d || !d.ok) throw fail(d && d.error);
      if (d.game !== "kulisy") throw new Error("old script"); // stary skrypt: nie zna kulis
      if (!Array.isArray(d.top)) throw new Error("bad answer");
      if (typeof d.total !== "number") d.total = d.top.length;
      verified = true;
      cache = d.top;
      return d;
    }
    function load() {
      if (!enabled()) return Promise.reject(new Error("off"));
      if (demo) return Demo.get().then(check);
      var u = url() + (url().indexOf("?") >= 0 ? "&" : "?") + "game=kulisy&key=" + encodeURIComponent(secret) + "&t=" + Date.now();
      return withTimeout(fetch(u).then(readJson), 12000).then(check);
    }
    function submit(name, score, duration) {
      if (!enabled()) return Promise.reject(new Error("off"));
      if (demo) return Demo.post(name, score, duration).then(check);
      // nigdy nie wysyłaj, dopóki skrypt nie potwierdzi, że zna kulisy (stary skrypt mógłby wpisać wynik gdzie indziej)
      var ready = verified ? Promise.resolve() : load();
      return ready.then(function () {
        var body = JSON.stringify({ game: "kulisy", key: secret, name: name, score: score, duration: duration });
        return withTimeout(fetch(url(), { method: "POST", body: body }).then(readJson), 20000).then(check);
      });
    }
    return {
      enabled: enabled,
      demo: demo,
      kulisy: true,
      load: load,
      top: function () { return load().then(function (d) { return d.top; }); },
      submit: submit,
      pin: function () { return Promise.resolve("ok"); }, // w kulisach nie ma PIN-ów
      cleanName: cleanName,
      key: key,
      maxName: MAX_NAME,
      cached: function () { return cache; }
    };
  }

  /* tryb ?demo=1: udawany ranking kulis w pamięci przeglądarki */
  var Demo = (function () {
    var KEY = "mm-demo-kulisy-board";
    var SEED = [["Ola", 23], ["Bartek", 17], ["Zuzia", 11], ["Kuba", 6]];
    var mem = null;
    function rows() {
      var m = null;
      try { m = JSON.parse(localStorage.getItem(KEY)); } catch (e) { m = null; }
      if (Array.isArray(m)) return (mem = m);
      if (!mem) mem = SEED.map(function (r, i) { return { name: r[0], score: r[1], at: i }; });
      return mem;
    }
    function store() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* zostaje w pamięci */ } }
    function answer(extra) {
      var all = rows().slice().sort(function (a, b) { return b.score - a.score || a.at - b.at; });
      var d = { ok: true, game: "kulisy", top: all.map(function (x) { return { name: x.name, score: x.score }; }), total: all.length };
      for (var k in extra) d[k] = extra[k];
      return d;
    }
    function later(fn) { return new Promise(function (resolve) { setTimeout(resolve, 300); }).then(fn); }
    return {
      get: function () { return later(function () { return answer({}); }); },
      post: function (name, score, duration) {
        return later(function () {
          var n = cleanName(name), s = Math.floor(Number(score)), sec = Number(duration) || 0;
          if (!n) throw fail("name");
          if (!isFinite(s) || s < 1 || s > 999) throw fail("score");
          if (sec <= 0 || s > sec / 0.8 + 3) throw fail("too fast");
          var list = rows(), k = key(n), cur = null, saved = false, maxAt = 0;
          list.forEach(function (x) { if (key(x.name) === k) cur = x; if (x.at > maxAt) maxAt = x.at; });
          if (!cur) { list.push({ name: n, score: s, at: maxAt + 1 }); saved = true; }
          else if (s > cur.score) { cur.name = n; cur.score = s; cur.at = maxAt + 1; saved = true; }
          store();
          return answer({ saved: saved });
        });
      }
    };
  })();

  /* ---------- wygląd w kulisach (zapisany dla każdego nicku osobno) ---------- */
  var OPTIONS = {
    skin: ["auto", "0", "1", "2", "3", "4", "5"],
    shape: ["cup", "bottle", "bowl", "can"],
    theme: ["day", "dusk", "night", "sakura", "neon"],
    color: ["auto", "#e2654a", "#e8a13a", "#3f8fd6", "#8b62c2", "#de5f97", "#38557f", "#7a9a3a", "#1f2a1b"]
  };
  var DEFAULT_LOOK = { skin: "auto", shape: "cup", theme: "dusk", color: "auto" };
  var SKIN_LABEL = { "0": "1–10", "1": "11–20", "2": "21–30", "3": "31–40", "4": "41–50", "5": "51+" };

  function lookKey(nick) { return P + "kulisy-look:" + key(nick); }
  function loadLook(nick) {
    var saved = null, out = {};
    try { saved = JSON.parse(localStorage.getItem(lookKey(nick))); } catch (e) { saved = null; }
    Object.keys(DEFAULT_LOOK).forEach(function (f) {
      var v = saved && typeof saved === "object" ? String(saved[f]) : "";
      out[f] = OPTIONS[f].indexOf(v) >= 0 ? v : DEFAULT_LOOK[f];
    });
    return out;
  }
  function saveLook(nick, look) {
    try { localStorage.setItem(lookKey(nick), JSON.stringify(look)); } catch (e) { /* nic */ }
  }

  /* małe ikonki kształtów na przełącznikach */
  var SHAPE_ICON = {
    cup: '<path d="M5 7h14l-1.7 13H6.7z"/><path d="M15 2.5 13.8 7"/>',
    bottle: '<path d="M10 2.5h4V6l2.2 3v10.5a2 2 0 0 1-2 2H9.8a2 2 0 0 1-2-2V9L10 6z"/><path d="M8 13h8"/>',
    bowl: '<path d="M3 11h18a9 8 0 0 1-18 0z"/><path d="M15.5 3 13.6 11"/>',
    can: '<rect x="6.5" y="3" width="11" height="18" rx="2"/><path d="M6.5 8.5h11M6.5 15.5h11"/>'
  };
  function icon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  }

  /* przełączniki wyglądu: radio (Spacja i strzałki działają jak w formularzu, a gra ich nie łapie).
     Zmiana od razu widać w grze, bo gra czyta wygląd przy każdej klatce. */
  function mountLook(form, look, onChange) {
    var themes = (window.MatchaFlap && window.MatchaFlap.THEMES) || {};
    var GROUPS = [
      { f: "skin", title: "kulisy.skin", label: function (v) { return v === "auto" ? MM.t("kulisy.skinAuto") : SKIN_LABEL[v]; } },
      { f: "shape", title: "kulisy.shape", label: function (v) { return MM.t("kulisy.shape." + v); } },
      { f: "theme", title: "kulisy.theme", label: function (v) { return MM.t("kulisy.theme." + v); } },
      { f: "color", title: "kulisy.color", label: function (v) { return v === "auto" ? MM.t("kulisy.colorAuto") : ""; } }
    ];
    function chip(g, v, i) {
      var id = "look-" + g.f + "-" + i, cls = "look-chip", style = "", inner = MM.esc(g.label(v)), title = "";
      if (g.f === "color" && v !== "auto") {
        cls += " swatch-chip";
        style = "--sw:" + v;
        title = v;
        inner = '<span class="sr-only">' + MM.esc(MM.t("kulisy.color")) + " " + v + "</span>";
      } else if (g.f === "color") {
        cls += " auto-chip";
      } else if (g.f === "shape") {
        cls += " shape-chip";
        inner = icon(SHAPE_ICON[v]) + inner;
      } else if (g.f === "theme" && themes[v]) {
        cls += " theme-chip";
        style = "--a:" + themes[v].sky[0] + ";--b:" + themes[v].sky[1];
      }
      return '<input class="look-radio" type="radio" name="look-' + g.f + '" id="' + id + '" value="' + v + '"' + (look[g.f] === v ? " checked" : "") + ">" +
        '<label class="' + cls + '" for="' + id + '"' + (style ? ' style="' + style + '"' : "") + (title ? ' title="' + title + '"' : "") + ">" + inner + "</label>";
    }
    function draw() {
      var html = '<h2 class="kulisy-h">' + icon('<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0 0 22 9.8C22 5.5 17.5 2 12 2z"/>') +
        "<span>" + MM.esc(MM.t("kulisy.lookTitle")) + "</span></h2>";
      GROUPS.forEach(function (g) {
        html += '<fieldset class="look-group look-' + g.f + '"><legend>' + MM.esc(MM.t(g.title)) + '</legend><div class="look-chips">';
        OPTIONS[g.f].forEach(function (v, i) { html += chip(g, v, i); });
        html += "</div></fieldset>";
      });
      html += '<p class="look-note">' + MM.esc(MM.t("kulisy.lookNote")) + "</p>";
      form.innerHTML = html;
    }
    form.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || t.type !== "radio") return;
      var f = t.name.replace("look-", "");
      if (!OPTIONS[f] || OPTIONS[f].indexOf(t.value) < 0) return;
      look[f] = t.value;
      onChange(look);
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    draw();
    if (window.MM && MM.onLang) MM.onLang(draw);
  }

  /* kolory kulis od pierwszej klatki (bez mignięcia jasnej strony); gra sprawdza to jeszcze raz */
  if (document.getElementById("kulisy-bar") && window.MM_BOARD && MM_BOARD.enabled() && active()) { // tylko strona Flapa (gra.html)
    document.body.classList.add("kulisy");
  }

  window.MM_KULISY = {
    parse: parse,
    active: active,
    enter: enter,
    leave: leave,
    board: board,
    loadLook: loadLook,
    saveLook: saveLook,
    mountLook: mountLook,
    OPTIONS: OPTIONS,
    slowCheck: slowCheck,
    warm: warm,
    hashOf: hashOf,
    parseRemove: parseRemove,
    remove: remove,
    hashOfRemove: hashOfRemove,
    sha256: sha256 // zwykły SHA-256 (używa go też js/tryby.js)
  };
})();
