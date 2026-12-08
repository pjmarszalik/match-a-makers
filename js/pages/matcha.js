/* Matcha w liczbach, kofeina, prawda/fałsz i historia na koniec - dane w js/data/matcha.js */
document.addEventListener("DOMContentLoaded", function () {
  var D = window.MM_MATCHA || {};
  var numbers = D.numbers || [], caffeine = D.caffeine || [], tf = D.trueFalse || [];
  var order = tf.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
  var pos = 0, score = 0, answered = false, lastOk = null;

  /* link do źródła; tylko adresy http(s) */
  function sourceLink(s) {
    if (!s || !s.label) return "";
    var label = MM.esc(MM.pick(s.label));
    if (!/^https?:\/\//.test(String(s.url || ""))) return label;
    return '<a href="' + MM.esc(s.url) + '" target="_blank" rel="noopener">' + label + "</a>";
  }
  function el(id) { return document.getElementById(id); }

  function drawNumbers() {
    var box = el("numbers");
    if (!box) return;
    box.innerHTML = numbers.map(function (x) {
      return '<div class="num-card">' + (x.draft ? '<span class="badge">' + MM.t("matcha.draft") + "</span>" : "") +
        '<div><span class="n">' + MM.esc(x.n) + '</span><span class="u">' + MM.esc(MM.pick(x.unit)) + "</span></div>" +
        "<h3>" + MM.esc(MM.pick(x.title)) + "</h3><p>" + MM.esc(MM.pick(x.text)) + "</p>" +
        (x.source ? '<p class="source">' + MM.t("topic.source") + ": " + sourceLink(x.source) + "</p>" : "") +
        "</div>";
    }).join("");
  }

  /* kofeina: paski od największej porcji, matcha wyróżniona, liczby zawsze podpisane */
  function drawCaffeine() {
    var list = el("caffeine"), src = el("caff-src");
    if (!list) return;
    if (!caffeine.length) { el("caff-card").hidden = true; return; }
    var rows = caffeine.slice().sort(function (a, b) { return b.mg - a.mg; });
    var max = rows[0].mg || 1;
    list.innerHTML = rows.map(function (x) {
      var name = MM.esc(MM.pick(x.label)), serving = MM.esc(MM.pick(x.serving));
      var pct = Math.max(2, Math.round((x.mg / max) * 1000) / 10);
      return '<li class="caff-row' + (x.ours ? " ours" : "") + '">' +
        '<div class="caff-name"><strong>' + name + "</strong><span>" + serving + "</span></div>" +
        '<div class="caff-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<div class="caff-val">' + MM.esc(String(x.mg)) + " mg</div></li>";
    }).join("");
    var seen = {}, links = [];
    rows.forEach(function (x) {
      if (x.source && !seen[x.source.url]) { seen[x.source.url] = true; links.push(sourceLink(x.source)); }
    });
    if (src) src.innerHTML = links.length ? MM.t(links.length > 1 ? "matcha.sources" : "topic.source") + ": " + links.join(", ") : "";
  }

  function drawStory() {
    var box = el("story"), s = D.story;
    if (!box) return;
    if (!s) { box.hidden = true; return; }
    box.innerHTML = "<h2>" + MM.esc(MM.pick(s.title)) + "</h2><p>" + MM.esc(MM.pick(s.text)) + "</p>" +
      (s.source ? '<p class="source">' + MM.t("topic.source") + ": " + sourceLink(s.source) + "</p>" : "");
  }

  function drawTF() {
    var count = el("tf-count"), qEl = el("tf-q"), btns = el("tf-btns"), msg = el("tf-msg");
    if (!order.length) { qEl.textContent = ""; btns.innerHTML = ""; return; }

    if (pos >= order.length) {
      count.textContent = "";
      qEl.textContent = MM.t("matcha.score") + ": " + score + " / " + order.length;
      msg.innerHTML = "";
      msg.className = "tf-msg";
      btns.innerHTML = '<button class="btn green" type="button" id="tf-restart">' + MM.t("matcha.again") + "</button>";
      el("tf-restart").addEventListener("click", function () {
        pos = 0; score = 0; answered = false;
        order.sort(function () { return Math.random() - 0.5; });
        drawTF();
      });
      return;
    }

    var item = tf[order[pos]];
    count.textContent = (pos + 1) + " / " + order.length;
    qEl.textContent = MM.pick(item.q);

    if (!answered) {
      msg.innerHTML = "";
      msg.className = "tf-msg";
      btns.innerHTML =
        '<button class="btn green" type="button" data-a="1">' + MM.t("matcha.true") + "</button>" +
        '<button class="btn ghost" type="button" data-a="0">' + MM.t("matcha.false") + "</button>";
      btns.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          var guess = b.getAttribute("data-a") === "1";
          lastOk = guess === item.answer;
          if (lastOk) score++;
          answered = true;
          drawTF();
        });
      });
    } else {
      msg.className = "tf-msg " + (lastOk ? "ok" : "no");
      msg.innerHTML = MM.esc((lastOk ? MM.t("matcha.ok") : MM.t("matcha.no")) + " " + MM.pick(item.why)) +
        (item.source ? '<span class="source">' + MM.t("topic.source") + ": " + sourceLink(item.source) + "</span>" : "");
      btns.innerHTML = '<button class="btn" type="button" id="tf-next">' + MM.t("matcha.next") + " →</button>";
      el("tf-next").addEventListener("click", function () {
        pos++; answered = false; drawTF();
      });
    }
  }

  function all() { drawNumbers(); drawCaffeine(); drawTF(); drawStory(); }
  all();
  MM.onLang(all);
});
