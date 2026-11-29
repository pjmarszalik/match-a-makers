/* Quiz "Jaką jesteś stałą?" - pytania, punkty i opisy wyników są w js/data/quiz.js */
document.addEventListener("DOMContentLoaded", function () {
  var Q = window.MM_QUIZ || [];
  var R = window.MM_QUIZ_RESULTS || {};
  var state = { step: -1, answers: [] }; // -1 = ekran startowy; answers[i] = numer odpowiedzi w pytaniu i
  var root = document.getElementById("quiz");

  /* punkty odpowiedzi od największych (stała za 2 punkty przed tą za 1);
     stary format { cup: "pi" } liczy się jak 1 punkt */
  function pointsOf(a) {
    var pts = a.pts || {};
    if (!a.pts && a.cup) { pts = {}; pts[a.cup] = 1; }
    return Object.keys(pts)
      .map(function (k) { return { key: k, p: +pts[k] || 0 }; })
      .sort(function (x, y) { return y.p - x.p; });
  }

  function chosen(i) {
    var q = Q[i];
    return q && q.a[state.answers[i]];
  }

  function result() {
    var score = {}, max = 0, key = null, i;
    MM.cups().forEach(function (c) { score[c.key] = 0; });
    for (i = 0; i < state.answers.length; i++) {
      if (!chosen(i)) continue;
      pointsOf(chosen(i)).forEach(function (x) { if (score.hasOwnProperty(x.key)) score[x.key] += x.p; });
    }
    Object.keys(score).forEach(function (k) { if (score[k] > max) max = score[k]; });
    // remis: wygrywa stała z najpóźniejszej odpowiedzi (najpierw ta za 2 punkty), żeby żadna nie była faworyzowana
    for (i = state.answers.length - 1; i >= 0 && key === null && max > 0; i--) {
      if (!chosen(i)) continue;
      pointsOf(chosen(i)).forEach(function (x) { if (key === null && score[x.key] === max) key = x.key; });
    }
    return MM.cupByKey(key) || MM.cups()[0] || null;
  }

  /* tekst bezpiecznie, a zapis e^(iπ) jako potęga */
  function rich(text) {
    return MM.esc(text).replace(/\^\(([^)]*)\)/g, "<sup>$1</sup>");
  }

  function draw() {
    if (state.step === -1) {
      root.innerHTML =
        '<div class="quiz-cups">' +
        MM.cups().map(function (c) { return MM.cupSVG(c.color, c.symbol, "cup").replace('class="cup"', 'class="cup" style="width:52px;height:59px"'); }).join("") +
        '</div><div style="text-align:center"><button class="btn green" type="button" id="go">' + MM.t("quiz.start") + "</button></div>";
      document.getElementById("go").addEventListener("click", function () { state.step = 0; state.answers = []; draw(); });
      return;
    }

    if (state.step >= Q.length) {
      var c = result();
      if (!c) { state.step = -1; draw(); return; }
      MM.save("mm-quiz", c.key);
      var r = R[c.key] || {};
      var text = r.text || ((r.en || r.pl) ? r : null); // stary format: sam opis
      var m = r.match ? MM.cupByKey(r.match) : null;
      root.innerHTML =
        '<span class="eyebrow">' + MM.t("quiz.result") + "</span>" +
        '<div class="result-cup">' + MM.cupSVG(c.color, c.symbol) +
        '<div style="min-width:0"><div class="result-sym">' + MM.esc(c.symbol) + "</div>" +
        '<div class="result-name">' + MM.esc(MM.pick(c.name)) + "</div></div></div>" +
        (text ? '<p class="result-text">' + rich(MM.pick(text)) + "</p>" : "") +
        (r.talk ? '<p class="result-talk"><strong>' + MM.t("quiz.talk") + "</strong> " + rich(MM.pick(r.talk)) + "</p>" : "") +
        (m ? '<div class="result-match">' + MM.cupSVG(m.color, m.symbol, "cup") +
          "<p><strong>" + MM.t("quiz.match") + " " + MM.esc(MM.pick(m.name)) + "</strong>" +
          (r.matchWhy ? '<span class="why">' + rich(MM.pick(r.matchWhy)) + "</span>" : "") + "</p></div>" : "") +
        '<div class="quiz-actions">' +
        '<a class="btn green" href="temat.html?k=' + encodeURIComponent(c.key) + '">' + MM.t("quiz.seeCup") + "</a>" +
        '<button class="btn ghost" type="button" id="again">' + MM.t("quiz.again") + "</button></div>";
      document.getElementById("again").addEventListener("click", function () { state.step = 0; state.answers = []; draw(); });
      return;
    }

    var q = Q[state.step];
    var pct = Math.round((state.step / Q.length) * 100);
    root.innerHTML =
      '<div class="progress"><div style="width:' + pct + '%"></div></div>' +
      '<span class="eyebrow">' + MM.t("quiz.q") + " " + (state.step + 1) + " " + MM.t("quiz.of") + " " + Q.length + "</span>" +
      '<h2 style="margin:0">' + MM.esc(MM.pick(q.q)) + "</h2>" +
      '<div class="answers">' + q.a.map(function (a, i) {
        return '<button type="button" class="answer" data-i="' + i + '">' + MM.esc(MM.pick(a)) + "</button>";
      }).join("") + "</div>" +
      (state.step > 0 ? '<p style="margin:18px 0 0"><button type="button" class="btn ghost" id="back" style="padding:8px 16px">← ' + MM.t("quiz.back") + "</button></p>" : "");

    root.querySelectorAll(".answer").forEach(function (b) {
      b.addEventListener("click", function () {
        state.answers[state.step] = +b.getAttribute("data-i");
        state.step++;
        draw();
      });
    });
    var back = document.getElementById("back");
    if (back) back.addEventListener("click", function () { state.step--; state.answers.length = state.step; draw(); });
  }

  draw();
  MM.onLang(draw);
});
