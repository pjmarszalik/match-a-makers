/* Ekran rankingu na żywo (ranking.html, od v11.2).
   Ranking Matcha Flap na pełny ekran, do wyświetlania w tle na wydarzeniu.
   Co 5 s pyta arkusz o świeży ranking (ten sam co w grze, js/leaderboard.js).
   Środek: podium 1-3 i miejsca 4-5. Z boku: miejsca 6-25.
   Kto właśnie poprawił wynik albo wszedł do rankingu, świeci się przez chwilę
   (i ma strzałkę o ile miejsc awansował). Nowy lider = duży pasek na górze.
   Klawisze: F = pełny ekran, L = język. Ekran nie gaśnie (Wake Lock), gdy przeglądarka pozwala. */
document.addEventListener("DOMContentLoaded", function () {
  var B = window.MM_BOARD;
  var demo = !!(B && B.demo);
  var REFRESH_MS = 5000, RETRY_MS = 8000, GLOW_MS = 12000, BANNER_MS = 9000;
  var SIDE = 20; // miejsca 6-25 w bocznej kolumnie
  var $ = function (id) { return document.getElementById(id); };

  var podium = $("sc-podium"), near = $("sc-near"), list = $("sc-list");
  var dot = $("sc-dot"), stateEl = $("sc-state"), agoEl = $("sc-ago"), totalEl = $("sc-total");
  var banner = $("sc-banner"), lastEl = $("sc-last"), clock = $("sc-clock");

  if (demo) $("sc-back").href = "gra.html?demo=1";
  $("sc-logo").innerHTML = MM.cupSVG("#a9c95a", "", "sc-logo-cup", 0.75);

  /* kod QR do gry */
  try {
    var qr = window.qrcode(0, "M");
    qr.addData("https://matchamakers.online/gra.html");
    qr.make();
    $("sc-qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (e) { /* bez QR */ }

  var top = null;          // [{name, score}] od najlepszego
  var total = 0;
  var prev = null;         // poprzedni ranking: klucz -> {score, rank}
  var glow = {};           // klucz -> {until, up: o ile miejsc w górę, fresh: nowy w rankingu}
  var lastOk = 0, failing = false, last = null, bannerTimer = null;

  function esc(s) { return MM.esc(s); }
  function t(k, vars) {
    var s = MM.t(k);
    for (var v in vars || {}) s = s.split("{" + v + "}").join(vars[v]);
    return s;
  }

  /* ---------- zmiany między odświeżeniami ---------- */
  function diff(rows) {
    var now = Date.now(), map = {};
    rows.forEach(function (r, i) { map[B.key(r.name)] = { score: r.score, rank: i }; });
    if (prev) {
      var seen = false; // „Ostatnio” pokazuje najwyższe miejsce z tych, które się zmieniły
      rows.forEach(function (r, i) {
        var k = B.key(r.name), p = prev[k];
        if (!p || r.score > p.score) {
          glow[k] = { until: now + GLOW_MS, up: p ? p.rank - i : 0, fresh: !p };
          if (!seen) last = { name: r.name, from: p ? p.score : null, to: r.score, at: now };
          seen = true;
        }
      });
      var oldLeader = null, newLeader = rows[0] ? B.key(rows[0].name) : null;
      for (var k in prev) if (prev[k].rank === 0) oldLeader = k;
      if (newLeader && newLeader !== oldLeader) showBanner(t("screen.newLeader", { name: esc(rows[0].name), n: rows[0].score }));
      else if (newLeader && prev[newLeader] && rows[0].score > prev[newLeader].score) showBanner(t("screen.leaderUp", { name: esc(rows[0].name), n: rows[0].score }));
    }
    prev = map;
  }

  function showBanner(html) {
    banner.innerHTML = html;
    banner.classList.remove("hidden");
    banner.classList.remove("pop"); void banner.offsetWidth; banner.classList.add("pop");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.classList.add("hidden"); }, BANNER_MS);
  }

  /* ---------- rysowanie ---------- */
  function mark(k) {
    var g = glow[k];
    if (!g || g.until < Date.now()) return { cls: "", tag: "" };
    var tag = g.fresh ? '<span class="sc-tag new">' + esc(MM.t("screen.new")) + "</span>"
      : g.up > 0 ? '<span class="sc-tag up">▲ ' + g.up + "</span>"
      : '<span class="sc-tag up">+</span>';
    return { cls: " glow", tag: tag };
  }
  var CUPS = ["#f2c94c", "#d5dbe1", "#e0a272"];
  function podiumHtml() {
    var html = "";
    for (var i = 0; i < 3; i++) {
      var r = top[i];
      if (!r) { html += '<li class="sc-pod p' + (i + 1) + ' empty"><div class="sc-step"><span class="sc-place">' + (i + 1) + "</span></div></li>"; continue; }
      var m = mark(B.key(r.name));
      html += '<li class="sc-pod p' + (i + 1) + m.cls + '">' +
        '<div class="sc-cup">' + MM.cupSVG(CUPS[i], "", "sc-cup-svg", 0.8) + "</div>" +
        '<p class="sc-pname">' + esc(r.name) + "</p>" +
        '<p class="sc-pscore">' + r.score + ' <small>' + esc(MM.t("screen.pts")) + "</small></p>" + m.tag +
        '<div class="sc-step"><span class="sc-place">' + (i + 1) + "</span></div></li>";
    }
    return html;
  }
  function rowHtml(r, i, cls) {
    var m = mark(B.key(r.name));
    return '<li class="' + cls + m.cls + '"><span class="sc-rank">' + (i + 1) + '</span><span class="sc-rname">' + esc(r.name) + "</span>" + m.tag +
      '<span class="sc-rscore">' + r.score + "</span></li>";
  }
  function render() {
    if (!top) {
      podium.innerHTML = '<li class="sc-wait">' + esc(MM.t("screen.loading")) + "</li>";
      near.innerHTML = ""; list.innerHTML = "";
      return;
    }
    if (!top.length) {
      podium.innerHTML = '<li class="sc-wait">' + esc(MM.t("screen.empty")) + "</li>";
      near.innerHTML = ""; list.innerHTML = "";
      return;
    }
    podium.innerHTML = podiumHtml();
    near.innerHTML = top.slice(3, 5).map(function (r, j) { return rowHtml(r, j + 3, "sc-card"); }).join("");
    var side = top.slice(5, 5 + SIDE);
    list.innerHTML = side.length
      ? side.map(function (r, j) { return rowHtml(r, j + 5, "sc-row"); }).join("") +
        (top.length > 5 + SIDE ? '<li class="sc-more">' + esc(t("screen.more", { n: top.length - 5 - SIDE })) + "</li>" : "")
      : '<li class="sc-more">' + esc(MM.t("screen.restEmpty")) + "</li>";
    list.style.setProperty("--rows", Math.max(side.length + (top.length > 5 + SIDE ? 1 : 0), 10));
    totalEl.textContent = t("screen.total", { n: total });
    if (last) {
      lastEl.innerHTML = t("screen.last", {
        name: "<strong>" + esc(last.name) + "</strong>",
        what: last.from === null ? esc(t("screen.lastNew", { n: last.to })) : last.from + " → " + last.to,
        time: MM.fmtDate(new Date(last.at).toISOString(), { hour: "2-digit", minute: "2-digit" })
      });
    }
  }

  /* ---------- odświeżanie ---------- */
  function load() {
    if (!B || !B.enabled()) { failing = true; status(); return; }
    B.load().then(function (d) {
      var rows = (d.top || []).filter(function (r) { return r && r.name && r.score > 0; });
      diff(rows);
      top = rows; total = d.total || rows.length;
      lastOk = Date.now(); failing = false;
      render(); status();
      setTimeout(load, REFRESH_MS);
    }, function () {
      failing = true; status();
      setTimeout(load, RETRY_MS);
    });
  }

  function status() {
    var off = failing && (!lastOk || Date.now() - lastOk > 15000);
    dot.className = "sc-dot" + (off ? " off" : "");
    stateEl.textContent = MM.t(off ? "screen.offline" : "screen.live");
    if (lastOk) {
      var s = Math.max(0, Math.round((Date.now() - lastOk) / 1000));
      agoEl.textContent = t("screen.ago", { n: s });
    } else agoEl.textContent = "";
  }

  function tick() {
    status();
    clock.textContent = MM.fmtDate(new Date().toISOString(), { hour: "2-digit", minute: "2-digit" });
    // podświetlenie gaśnie samo po GLOW_MS
    var now = Date.now(), changed = false;
    for (var k in glow) if (glow[k].until < now) { delete glow[k]; changed = true; }
    if (changed && top) render();
  }
  setInterval(tick, 1000);

  /* ---------- pełny ekran, język, ekran nie gaśnie ---------- */
  var lock = null;
  function wake() {
    if (!navigator.wakeLock || lock) return;
    navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }).catch(function () {});
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") wake(); });
  function full() {
    wake();
    var d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  }
  $("sc-full").addEventListener("click", full);
  var langBtn = $("sc-lang");
  function langLabel() { langBtn.textContent = MM.lang === "pl" ? "EN" : "PL"; }
  langBtn.addEventListener("click", function () { MM.setLang(MM.lang === "pl" ? "en" : "pl"); });
  MM.onLang(function () { langLabel(); render(); tick(); });
  langLabel();
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "f" || e.key === "F") full();
    if (e.key === "l" || e.key === "L") langBtn.click();
  });
  document.addEventListener("click", wake, { once: true });

  // kursor znika po 3 s bez ruchu myszki
  var idle = null;
  document.addEventListener("mousemove", function () {
    document.body.classList.remove("idle");
    clearTimeout(idle);
    idle = setTimeout(function () { document.body.classList.add("idle"); }, 3000);
  });

  render(); tick(); load();
});
