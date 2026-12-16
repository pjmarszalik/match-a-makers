/* Ukryty tryb Salamat (salamat.html, od v11; patrz js/salamat.js).
   Matcha Flap, ale uderzenie nie kończy gry: gra staje, pokazuje salawat,
   przeglądarka czyta go na głos (arabski głos, jeśli jest; inaczej transliterację),
   a potem „Lecę dalej” i gra toczy się z tym samym wynikiem.
   Wyniki nie idą do rankingu; rekord i licznik salawatów są tylko na tym urządzeniu. */
document.addEventListener("DOMContentLoaded", function () {
  var SA = window.MM_SALAMAT;
  var demo = /[?&]demo=1(&|$)/.test(location.search);
  // bez hasła tej strony nie ma: wracamy do zwykłej gry
  if (!SA || !SA.unlocked()) { location.replace("gra.html" + (demo ? "?demo=1" : "")); return; }

  var canvas = document.getElementById("game");
  var card = document.getElementById("salamat-card");
  var goBtn = document.getElementById("salamat-go");
  var prog = document.getElementById("salamat-progress");
  var countEl = document.getElementById("salamat-count");
  var hideBtn = document.getElementById("salamat-hide");

  var AR = "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ";
  var TR = "Allahumma salli ala Muhammad, wa ala ali Muhammad.";
  // pauza: co najmniej MIN_MS; gra rusza sama, gdy głos skończy czytać, a najpóźniej po MAX_MS
  // (Safari i Chrome czasem nie mówią, że głos skończył, więc nie można na to czekać w nieskończoność)
  var MIN_MS = 2500, MAX_MS = 7000;
  var current = null; // czytane zdanie trzymane w zmiennej, bo inaczej przeglądarka potrafi je zgubić (i nie zgłosić końca)

  var total = +MM.load("mm-salamat-count", "0") || 0;
  function showCount() {
    var best = +MM.load("mm-salamat-best", "0") || 0;
    countEl.textContent = MM.t("salamat.count").replace("{n}", total) + (best ? " · " + MM.t("salamat.best").replace("{n}", best) : "");
  }
  showCount();
  MM.onLang(showCount);

  /* ---------- głos ---------- */
  var synth = window.speechSynthesis || null;
  var voices = [];
  function loadVoices() { try { voices = synth ? synth.getVoices() || [] : []; } catch (e) { voices = []; } }
  if (synth) { loadVoices(); if ("onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices; }
  function pickVoice(prefix) {
    for (var i = 0; i < voices.length; i++) if ((voices[i].lang || "").toLowerCase().indexOf(prefix) === 0) return voices[i];
    return null;
  }
  // iPhone pozwala mówić dopiero po pierwszym stuknięciu: wtedy „budzimy” głos cichym zdaniem
  var primed = false;
  function prime() {
    if (primed || !synth) return;
    primed = true;
    try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) { /* bez głosu */ }
  }
  canvas.addEventListener("pointerdown", prime);
  window.addEventListener("keydown", prime);

  function speak(done) {
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") { done(); return; }
    try {
      synth.cancel();
      var ar = pickVoice("ar");
      var u;
      if (ar) { u = new SpeechSynthesisUtterance(AR); u.voice = ar; u.lang = ar.lang; u.rate = 0.85; }
      else {
        u = new SpeechSynthesisUtterance(TR);
        var v = pickVoice(MM.lang === "pl" ? "pl" : "en") || pickVoice("en");
        if (v) { u.voice = v; u.lang = v.lang; }
        u.rate = 0.8;
      }
      var fired = false;
      function end() { if (!fired) { fired = true; done(); } }
      u.onend = end;
      u.onerror = end;
      current = u;
      synth.speak(u);
    } catch (e) { done(); }
  }

  /* ---------- pauza po uderzeniu ---------- */
  var open = false, ready = false, timer = null, startedAt = 0, spoken = false, raf = 0;
  function tick() {
    if (!open) return;
    var t = Date.now() - startedAt;
    prog.style.width = Math.min(100, (t / (spoken ? Math.max(MIN_MS, t) : MAX_MS)) * 100) + "%";
    if (!ready && t >= MIN_MS) setReady();
    if (ready && (spoken || t >= MAX_MS)) { closeCard(); return; } // gra rusza sama
    raf = requestAnimationFrame(tick);
  }
  function setReady() {
    if (ready) return;
    ready = true;
    goBtn.disabled = false;
    goBtn.setAttribute("data-i18n", "salamat.goOn");
    goBtn.textContent = MM.t("salamat.goOn");
    try { goBtn.focus({ preventScroll: true }); } catch (e) { /* nic */ }
  }
  function openCard() {
    open = true; ready = false; spoken = false;
    startedAt = Date.now();
    goBtn.disabled = true;
    goBtn.setAttribute("data-i18n", "salamat.listening");
    goBtn.textContent = MM.t("salamat.listening");
    prog.style.width = "0%";
    card.classList.remove("hidden");
    speak(function () { spoken = true; });
    clearTimeout(timer);
    timer = setTimeout(function () { spoken = true; setReady(); closeCard(); }, MAX_MS);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  function closeCard() {
    if (!open || !ready) return;
    open = false;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    if (synth) try { synth.cancel(); } catch (e) { /* nic */ }
    card.classList.add("hidden");
    game.resume();
  }
  goBtn.addEventListener("click", closeCard);
  card.addEventListener("pointerdown", function (e) { if (ready) { e.preventDefault(); closeCard(); } }); // stuknięcie w kartę też leci dalej
  window.addEventListener("keydown", function (e) {
    if (!open || e.repeat) return;
    if (e.code === "Space" || e.key === " " || e.key === "Enter" || e.code === "ArrowUp") { e.preventDefault(); closeCard(); }
  });

  var game = MatchaFlap.start(canvas, {
    colors: MM.gameColors(),
    text: function (k) { return MM.t(k); },
    loadBest: function () { return +MM.load("mm-salamat-best", "0") || 0; },
    saveBest: function (v) { MM.save("mm-salamat-best", String(v)); },
    look: function () { return { theme: "dusk" }; },
    onHit: function () {
      total++;
      MM.save("mm-salamat-count", String(total));
      showCount();
      openCard();
    }
  });
  window.MM_GAME = game;

  hideBtn.addEventListener("click", function () {
    SA.set(false);
    location.href = "gra.html" + (demo ? "?demo=1" : "");
  });
});
