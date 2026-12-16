/* ==========================================================
   MATCHA FLAP - silnik gry
   Kubek z matchą leci między bambusami. Każdy punkt zmienia
   kolor kubka. Fizyka liczona w stałym kroku 1/120 s, więc gra
   działa tak samo na każdym ekranie (60 Hz, 120 Hz itd.).

   Ustawienia trudności są w obiekcie TUNING poniżej.
   Wygląd tła i kubka (THEMES, kształty) można zmienić tylko w kulisach
   (js/kulisy.js) i w trybach z nicków (js/tryby.js: ceo, hanna, gt);
   zwykła gra zawsze ma tło "day" i kubek "cup", rysowane tak samo jak w v6.
   Hitbox, rozmiar i prędkość są zawsze takie same.
   ========================================================== */

(function () {
  var TUNING = {
    H: 600,              // wysokość świata gry (szerokość liczy się z ekranu)
    gravity: 1550,       // px/s²
    flap: -440,          // prędkość po stuknięciu (minus = w górę)
    maxFall: 720,
    speed: 150,          // prędkość bambusów na starcie
    speedPerPoint: 3,
    speedMax: 235,
    gap: 178,            // przerwa między bambusami na starcie
    gapPerPoint: 1.6,
    gapMin: 138,
    spacing: 225,        // odstęp między kolejnymi parami bambusów
    pipeW: 62,
    ground: 70
  };

  var STEP = 1 / 120;

  /* tła: "day" to zwykła gra (te same kolory co zawsze), reszta tylko w kulisach */
  var THEMES = {
    day: { sky: ["#f7f2e6", "#e3ecc8"], sun: "rgba(255, 225, 160, 0.55)", hills: ["#d3e0ab", "#bccf8a"],
      leaf: "rgba(122, 154, 58, 0.28)", leafLine: "rgba(79, 107, 34, 0.25)",
      ground: "#c99d6c", groundTop: "#a97c4f", groundLine: "rgba(120, 80, 40, 0.25)", ink: "#1f2a1b", soft: "#4b5745" },
    dusk: { sky: ["#463a66", "#f0a273"], sun: "rgba(255, 196, 128, 0.8)", hills: ["#9c6f8c", "#73567a"],
      leaf: "rgba(255, 214, 180, 0.3)", leafLine: "rgba(120, 70, 70, 0.3)",
      ground: "#80624f", groundTop: "#62493a", groundLine: "rgba(50, 30, 20, 0.3)", ink: "#fff6ea", soft: "#ffe3cc", halo: "rgba(46, 30, 66, 0.7)" },
    night: { sky: ["#0d1624", "#233650"], moon: "rgba(246, 241, 222, 0.95)", stars: true, hills: ["#1d2c3f", "#142030"],
      leaf: "rgba(170, 214, 150, 0.2)", leafLine: "rgba(170, 214, 150, 0.16)",
      ground: "#39311f", groundTop: "#29231a", groundLine: "rgba(0, 0, 0, 0.3)", ink: "#eef3ff", soft: "#c3cee0" },
    sakura: { sky: ["#fff1f5", "#f7d6e2"], sun: "rgba(255, 255, 255, 0.75)", hills: ["#f2c5d5", "#e6a9c0"],
      leaf: "rgba(233, 112, 157, 0.5)", leafLine: null,
      ground: "#c99d6c", groundTop: "#a97c4f", groundLine: "rgba(120, 80, 40, 0.25)", ink: "#3b1f2a", soft: "#6b4453" },
    neon: { sky: ["#120822", "#2c0d48"], ring: "rgba(255, 70, 205, 0.85)", hills: ["#1e0d36", "#260f45"], ridge: ["rgba(0, 229, 255, 0.55)", "rgba(255, 70, 205, 0.55)"],
      leaf: "rgba(0, 255, 170, 0.35)", leafLine: null,
      ground: "#170d27", groundTop: "#00e5ff", groundLine: "rgba(255, 70, 205, 0.35)", ink: "#f4ecff", soft: "#d2bfff" },
    /* tryby z nicków (js/tryby.js, od v9). Dodatkowe pola rysują się tylko tutaj:
       city = wieżowce zamiast wzgórz [kolor, paralaksa, wysokość, szerokość, okna], storm = błyskawice,
       blood = czerwony księżyc, heart = serce zamiast słońca, volcanoes = wulkany,
       bits = co leci w tle zamiast liści, pipe = inne bambusy, checker/textile = inna ziemia,
       frame = falista ramka [zieleń, róż], tie/sleeve = dodatki na kubku, card = kolory tablicy wyniku */
    ceo: { sky: ["#040406", "#2a080d"], blood: true, storm: true,
      city: [["#15151a", 0.12, 230, 50, "rgba(255, 70, 70, 0.2)"], ["#08080a", 0.3, 150, 62, "rgba(255, 52, 52, 0.78)"]],
      hills: ["#15151a", "#08080a"], leaf: "#ff5a36", leafLine: null, bits: "ember",
      ground: "#09090b", groundTop: "#c1121f", groundLine: "rgba(193, 18, 31, 0.32)",
      ink: "#f4f1f1", soft: "#d9a7ab", halo: "rgba(0, 0, 0, 0.85)", title: "#ff4545", pipe: "steel", tie: true, flash: "255,40,40",
      card: { bg: "rgba(14, 14, 18, 0.96)", line: "rgba(214, 40, 57, 0.85)", ink: "#f4f1f1", soft: "#b9aeb0", accent: "#ff6b6b" } },
    hanna: { sky: ["#fdf7f0", "#f9d6e3"], heart: "rgba(244, 150, 186, 0.42)", hills: ["#f5c3d5", "#bdd287"],
      leaf: "#f08db3", leaf2: "#93ab3c", leafLine: null, bits: "heart",
      ground: "#fff6f9", groundTop: "#e7799f", groundLine: null, checker: "#f6aec7",
      ink: "#6b3550", soft: "#8d5a72", title: "#ffc9dc", pipe: "straw", frame: ["#6f9a55", "#f6a9c5"], sleeve: true,
      card: { bg: "rgba(255, 248, 251, 0.97)", line: "rgba(232, 111, 154, 0.55)", ink: "#4a2236", soft: "#8d5a72", accent: "#c2477a" } },
    gt: { sky: ["#86cdf2", "#fde3b9"], sun: "rgba(255, 242, 190, 0.95)", volcanoes: true, hills: ["#7cb96a", "#4c9a4b"],
      leaf: "rgba(30, 120, 50, 0.5)", leafLine: "rgba(10, 70, 30, 0.35)", bits: "quetzal",
      ground: "#1d3f7a", groundTop: "#8f1028", groundLine: null, textile: true, ink: "#1c2b3c", soft: "#33475c" }
  };
  /* wulkany w tle trybu gwatemalskiego (Acatenango, Agua, Fuego): [x, szerokość, wysokość, kolor, dym] */
  var VOLCANOES = [[335, 290, 218, "#7487ad", 0], [95, 320, 250, "#8194b9", 0], [258, 230, 186, "#65779d", 1]];
  var SHAPES = { cup: 1, bottle: 1, bowl: 1, can: 1 };

  function hexToRgb(h) {
    h = h.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return "rgb(" + Math.round(A[0] + (B[0] - A[0]) * t) + "," + Math.round(A[1] + (B[1] - A[1]) * t) + "," + Math.round(A[2] + (B[2] - A[2]) * t) + ")";
  }
  function rgba(hex, a) {
    var c = hexToRgb(hex);
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function start(canvas, opts) {
    var ctx = canvas.getContext("2d");
    var T = TUNING;
    var text = opts.text || function (k) { return k; };
    var palette = (opts.colors && opts.colors.length) ? opts.colors : ["#e2654a", "#e8a13a", "#3f8fd6", "#8b62c2", "#de5f97", "#38557f"];
    var storeBest = opts.saveBest || function () {};
    var best = +(opts.loadBest ? opts.loadBest() : 0) || 0;

    var W = 360, H = T.H, scale = 1, dpr = 1;
    var state, player, pipes, particles, leaves, score, colorIdx, colorFrom, colorT, deadTime, newBest, flash, groundX, hillX, time, readyBob, playStart;
    var onStart = opts.onStart || function () {};
    var onGameOver = opts.onGameOver || function () {};
    var canRestart = opts.canRestart || function () { return true; };
    // ukryty tryb Salamat (salamat.html, od v11): uderzenie nie kończy gry, tylko robi pauzę.
    // Zwykła gra i duel nie podają onHit, więc dla nich nic się nie zmienia.
    var onHit = opts.onHit || null;
    var hits = 0;
    // wygląd kubka (0 = podstawowy). Tylko wygląd: hitbox, rozmiar i prędkość się nie zmieniają.
    var skinTier = opts.skin || function () { return 0; };
    // kulisy: {theme, shape, color} (kolor "auto" albo brak = zmienia się co punkt)
    var lookFn = opts.look || null;
    var look = { theme: "day", shape: "cup", color: null };
    // gwiazdy (tło "night"): stały układ z własnego generatora, żeby nie ruszać Math.random zwykłej gry
    var stars = [];
    (function () {
      var sd = 7;
      function r() { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }
      for (var si = 0; si < 46; si++) stars.push({ x: r(), y: r() * 0.62, r: 0.6 + r() * 1.3, p: r() * 6.28 });
    })();
    // tryby z nicków: błyskawice z własnego generatora (też nie ruszają Math.random)
    var fxSeed = 99;
    function fx() { fxSeed = (fxSeed * 16807) % 2147483647; return (fxSeed - 1) / 2147483646; }
    var storm = { t: -10, next: 2.5, pts: null };
    var frameW = 0, frameGreen = null, framePink = null; // falista ramka trybu Hanny (liczona raz dla danej szerokości)

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      scale = canvas.height / H;
      W = canvas.width / scale;
      if (player && state === "ready") player.x = W * 0.3;
    }

    function reset() {
      state = "ready";
      player = { x: W * 0.3, y: H * 0.42, vy: 0, angle: 0, slosh: 0, sloshV: 0 };
      pipes = [];
      particles = [];
      score = 0;
      colorIdx = 0;
      colorFrom = palette[0];
      colorT = 1;
      deadTime = 0;
      newBest = false;
      flash = 0;
      readyBob = 0;
    }

    function initLeaves() {
      leaves = [];
      for (var i = 0; i < 7; i++) {
        leaves.push({ x: rand(0, 600), y: rand(30, H - 180), s: rand(0.6, 1.2), rot: rand(0, 6.28), vr: rand(-0.6, 0.6), v: rand(12, 26) });
      }
    }

    function currentGap() { return Math.max(T.gapMin, T.gap - score * T.gapPerPoint); }
    function currentSpeed() { return Math.min(T.speedMax, T.speed + score * T.speedPerPoint); }

    function spawnPipe() {
      var last = pipes[pipes.length - 1];
      var g = currentGap();
      var minY = 70 + g / 2, maxY = H - T.ground - 50 - g / 2;
      var y = rand(minY, maxY);
      if (last) y = clamp(y, last.gapY - 170, last.gapY + 170);
      pipes.push({ x: last ? last.x + T.spacing : W + 40, gapY: y, gap: g, passed: false, seed: Math.random() });
    }

    function flapAction() {
      if (state === "ready") {
        state = "play";
        playStart = time;
        player.vy = T.flap;
        player.sloshV += 6;
        spawnPipe();
        onStart();
        return;
      }
      if (state === "play") {
        player.vy = T.flap;
        player.sloshV += 6;
        for (var i = 0; i < 3; i++) {
          particles.push({ x: player.x - 6, y: player.y + 20, vx: rand(-60, 20), vy: rand(40, 120), life: 0.45, max: 0.45, r: rand(1.5, 3), c: "#cfe3a0" });
        }
        return;
      }
      if (state === "hold") { // Salamat: po pauzie lecimy dalej z tym samym wynikiem
        state = "play";
        player.vy = T.flap;
        player.sloshV += 6;
        return;
      }
      if (state === "dead" && time - deadTime > 0.6 && canRestart()) {
        reset();
      }
    }

    function burst(color) {
      for (var i = 0; i < 18; i++) {
        var a = rand(0, Math.PI * 2), s = rand(80, 260);
        particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.5, 0.9), max: 0.9, r: rand(2, 4.5), c: i % 3 === 0 ? "#7a9a3a" : color });
      }
    }

    function die() {
      if (state !== "play") return;
      if (onHit) { // Salamat: zamiast końca gry pauza (strona pokazuje i czyta tekst, potem woła resume)
        state = "pause";
        flash = 1;
        hits++;
        if (score > best) { best = score; storeBest(best); }
        var sc = score, hn = hits;
        setTimeout(function () { onHit(sc, hn); }, 0);
        return;
      }
      state = "dead";
      deadTime = time;
      flash = 1;
      player.vy = Math.min(player.vy, -220);
      if (score > best) { best = score; newBest = true; storeBest(best); }
      var finalScore = score, duration = Math.max(0, time - playStart);
      setTimeout(function () { onGameOver(finalScore, duration); }, 0);
    }

    function update(dt) {
      time += dt;
      if (state === "pause") { if (flash > 0) flash = Math.max(0, flash - dt * 3); return; } // Salamat: wszystko stoi
      readyBob += dt;
      if (colorT < 1) colorT = Math.min(1, colorT + dt * 4);
      if (flash > 0) flash = Math.max(0, flash - dt * 3);

      var moving = state !== "dead";
      var spd = state === "play" ? currentSpeed() : 90;
      if (moving) {
        groundX = (groundX + spd * dt) % 48;
        hillX += spd * dt;
      }

      leaves.forEach(function (l) {
        l.x -= (l.v + (moving ? spd * 0.15 : 0)) * dt;
        l.rot += l.vr * dt;
        l.y += Math.sin(time + l.s * 10) * 8 * dt;
        if (l.x < -30) { l.x = W + rand(10, 200); l.y = rand(30, H - 180); }
      });

      // sprężyna "chlupania" płynu w kubku
      var prevAngle = player.angle;

      if (state === "ready" || state === "hold") {
        player.y = H * 0.42 + Math.sin(readyBob * 3) * 8;
        player.angle = Math.sin(readyBob * 3) * 0.06;
      } else {
        player.vy = Math.min(T.maxFall, player.vy + T.gravity * dt);
        player.y += player.vy * dt;
        var target = clamp(player.vy / 900, -0.35, state === "dead" ? 1.4 : 0.8);
        player.angle += (target - player.angle) * Math.min(1, dt * 10);
        if (player.y < 30) { player.y = 30; player.vy = Math.max(0, player.vy); }
        var groundY = H - T.ground;
        if (player.y + 31 > groundY) {
          player.y = groundY - 31;
          if (state === "play") die();
          player.vy = 0;
        }
      }

      var dAngle = (player.angle - prevAngle) / dt;
      player.sloshV += (-player.slosh * 90 - player.sloshV * 6 - dAngle * 4) * dt;
      player.slosh += player.sloshV * dt;
      player.slosh = clamp(player.slosh, -0.6, 0.6);

      if (state === "play") {
        var speed = currentSpeed();
        pipes.forEach(function (p) { p.x -= speed * dt; });
        while (pipes.length && pipes[0].x < -T.pipeW - 20) pipes.shift();
        if (!pipes.length || pipes[pipes.length - 1].x < W - T.spacing + 10) spawnPipe();

        var hx = 19, hy = 27;
        for (var i = 0; i < pipes.length; i++) {
          var p = pipes[i];
          if (!p.passed && p.x + T.pipeW < player.x - hx) {
            p.passed = true;
            score++;
            colorFrom = palette[colorIdx % palette.length];
            colorIdx++;
            colorT = 0;
            burst(look.color || palette[colorIdx % palette.length]);
          }
          if (player.x + hx > p.x + 4 && player.x - hx < p.x + T.pipeW - 4) {
            if (player.y - hy < p.gapY - p.gap / 2 || player.y + hy > p.gapY + p.gap / 2) die();
          }
        }
      }

      for (var j = particles.length - 1; j >= 0; j--) {
        var q = particles[j];
        q.life -= dt;
        if (q.life <= 0) { particles.splice(j, 1); continue; }
        q.vy += 600 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
      }
    }

    /* ---------- rysowanie ---------- */
    function cupColor() {
      if (look.color) return look.color;
      var to = palette[colorIdx % palette.length];
      return colorT >= 1 ? to : mix(colorFrom, to, colorT);
    }

    function drawBackground(th) {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, th.sky[0]);
      g.addColorStop(1, th.sky[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // gwiazdy (noc)
      if (th.stars) {
        stars.forEach(function (st) {
          ctx.globalAlpha = 0.45 + 0.45 * Math.sin(time * 1.6 + st.p);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // słońce (albo księżyc, albo neonowy pierścień)
      if (th.moon) {
        ctx.fillStyle = "rgba(246, 241, 222, 0.12)";
        ctx.beginPath();
        ctx.arc(W * 0.78, 100, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.moon;
        ctx.beginPath();
        ctx.arc(W * 0.78, 100, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.sky[0];
        ctx.beginPath();
        ctx.arc(W * 0.78 + 13, 92, 27, 0, Math.PI * 2);
        ctx.fill();
      } else if (th.ring) {
        ctx.strokeStyle = th.ring;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(W * 0.78, 110, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 70, 205, 0.12)";
        ctx.fill();
      } else if (th.blood) {
        bloodMoon();
      } else if (th.heart) {
        var hs = 1 + 0.05 * Math.sin(time * 2.4);
        ctx.save();
        ctx.translate(W * 0.78, 112);
        ctx.scale(hs, hs);
        ctx.fillStyle = th.heart;
        heartPath(40);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = th.sun;
        ctx.beginPath();
        ctx.arc(W * 0.78, 110, 46, 0, Math.PI * 2);
        ctx.fill();
      }
      if (th.storm) drawStorm();
      if (th.volcanoes) drawVolcanoes();

      if (th.city) {
        // tryb CEO: dwa rzędy wieżowców zamiast wzgórz
        city(th.city[0], 0);
        city(th.city[1], 1);
      } else {
        // dwa pasma wzgórz (paralaksa)
        hills(0.15, H - T.ground - 120, 40, th.hills[0], 0.011, th.ridge && th.ridge[0]);
        hills(0.35, H - T.ground - 60, 34, th.hills[1], 0.017, th.ridge && th.ridge[1]);
      }

      // liście herbaty w tle (sakura: płatki; tryby: iskry, serca, kwezale)
      leaves.forEach(function (l, li) {
        if (th.bits === "ember") { ember(l); return; }
        if (th.bits === "heart") { heartBit(l, li, th); return; }
        if (th.bits === "quetzal" && li % 3 === 0) { quetzal(l, li); return; }
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.scale(l.s, l.s);
        ctx.fillStyle = th.leaf;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (th.leafLine) {
          ctx.strokeStyle = th.leafLine;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(10, 0);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    function hills(par, base, amp, color, freq, ridge) {
      var off = hillX * par;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var x = 0; x <= W + 10; x += 10) {
        var X = x + off;
        var y = base - Math.sin(X * freq) * amp - Math.sin(X * freq * 2.3 + 1.7) * amp * 0.35;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      if (ridge) { // neon: świecąca linia grzbietu
        ctx.strokeStyle = ridge;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var x2 = 0; x2 <= W + 10; x2 += 10) {
          var X2 = x2 + off;
          var y2 = base - Math.sin(X2 * freq) * amp - Math.sin(X2 * freq * 2.3 + 1.7) * amp * 0.35;
          if (x2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }
    }

    /* ---------- tryby z nicków (js/tryby.js): rysowane tylko przy tych tłach ---------- */
    // stała liczba 0..1 z numeru (ten sam budynek wygląda zawsze tak samo)
    function hash1(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

    function heartPath(s) { // serce o szerokości ok. 2s, środek w (0, 0)
      ctx.beginPath();
      ctx.moveTo(0, s * 0.75);
      ctx.bezierCurveTo(-s * 1.25, -s * 0.05, -s * 0.65, -s * 1.05, 0, -s * 0.4);
      ctx.bezierCurveTo(s * 0.65, -s * 1.05, s * 1.25, -s * 0.05, 0, s * 0.75);
      ctx.closePath();
    }

    function bloodMoon() { // tryb CEO: nisko wiszący czerwony księżyc
      var mx = W * 0.78, my = 118;
      ctx.fillStyle = "rgba(200, 24, 40, 0.12)";
      ctx.beginPath();
      ctx.arc(mx, my, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(160, 16, 30, 0.95)";
      ctx.beginPath();
      ctx.arc(mx, my, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(80, 0, 10, 0.35)";
      [[-11, -8, 8], [12, 9, 6], [2, 18, 4]].forEach(function (c) {
        ctx.beginPath();
        ctx.arc(mx + c[0], my + c[1], c[2], 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawStorm() { // tryb CEO: co kilka sekund błyskawica (podwójny błysk nieba)
      if (time - storm.t > storm.next) {
        storm.t = time;
        storm.next = 3.5 + fx() * 6;
        var x = W * (0.12 + fx() * 0.76), y = 0, pts = [[x, y]];
        while (y < H * 0.48) { y += 16 + fx() * 26; x += (fx() - 0.5) * 48; pts.push([x, y]); }
        storm.pts = pts;
      }
      var age = time - storm.t;
      if (age >= 0.55 || !storm.pts) return;
      var a = age < 0.07 ? 1 : age < 0.14 ? 0.3 : age < 0.22 ? 0.85 : Math.max(0, 1 - (age - 0.22) / 0.33);
      ctx.fillStyle = "rgba(255, 215, 215, " + (0.17 * a) + ")";
      ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      [[8, "rgba(255, 70, 70, " + (0.3 * a) + ")"], [2.2, "rgba(255, 240, 240, " + a + ")"]].forEach(function (s) {
        ctx.lineWidth = s[0];
        ctx.strokeStyle = s[1];
        ctx.beginPath();
        storm.pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.stroke();
      });
    }

    function city(L, idx) { // rząd wieżowców z oknami (część się świeci) i migającymi światłami na antenach
      var base = H - T.ground, sw = L[3], off = hillX * L[1];
      var i0 = Math.floor(off / sw) - 1, i1 = Math.floor((off + W) / sw) + 1;
      for (var i = i0; i <= i1; i++) {
        var seed = i * 3 + idx * 1013;
        var bw = sw * (0.7 + 0.28 * hash1(seed + 1)), h = L[2] * (0.42 + 0.58 * hash1(seed));
        var x = i * sw - off + (sw - bw) / 2, top = base - h, ant = hash1(seed + 2) > 0.5;
        ctx.fillStyle = L[0];
        ctx.fillRect(x, top, bw, h);
        if (ant) ctx.fillRect(x + bw * 0.4, top - 14, 2, 14);
        ctx.fillStyle = L[4];
        var cols = Math.max(1, Math.floor((bw - 6) / 9));
        for (var ry = top + 8, row = 0; ry < base - 10; ry += 12, row++) {
          for (var c = 0; c < cols; c++) {
            if (hash1(seed * 31 + row * 7.7 + c * 3.1) > 0.64) ctx.fillRect(x + 5 + c * 9, ry, 4, 6);
          }
        }
        if (ant) {
          ctx.fillStyle = "rgba(255, 40, 40, " + (0.3 + 0.7 * Math.max(0, Math.sin(time * 2.2 + i))) + ")";
          ctx.beginPath();
          ctx.arc(x + bw * 0.4 + 1, top - 15, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function ember(l) { // tryb CEO: żarzące się iskry (po trzy przy każdym "liściu")
      [[0, 0, 0], [15, -10, 2.1], [-12, 13, 4.2]].forEach(function (o) {
        var a = 0.55 + 0.45 * Math.sin(time * 6 + l.rot * 5 + o[2]);
        var r = 0.9 + l.s * 1.3;
        ctx.fillStyle = "rgba(255, 80, 50, " + (0.15 * a) + ")";
        ctx.beginPath();
        ctx.arc(l.x + o[0], l.y + o[1], r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 150, 90, " + a + ")";
        ctx.beginPath();
        ctx.arc(l.x + o[0], l.y + o[1], r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function heartBit(l, i, th) { // tryb Hanny: różowe i zielone serduszka jak na plakacie
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(Math.sin(l.rot) * 0.35);
      ctx.scale(l.s, l.s);
      ctx.fillStyle = i % 2 ? th.leaf2 : th.leaf;
      heartPath(9);
      ctx.fill();
      ctx.restore();
    }

    function quetzal(l, i) { // tryb gwatemalski: kwezal (ptak z flagi Gwatemali) leci w lewo
      var f = Math.sin(time * 9 + i * 2);
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.scale(l.s * 1.05, l.s * 1.05);
      ctx.strokeStyle = "#11804a";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(7, 1);
      ctx.quadraticCurveTo(20, 3 + f, 33, 9 + f * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7, 2);
      ctx.quadraticCurveTo(19, 7 + f, 29, 14 + f * 2);
      ctx.stroke();
      ctx.fillStyle = "#1f9d55";
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.5, 5.5, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d7263d";
      ctx.beginPath();
      ctx.ellipse(1, 3, 6, 2.8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f9d55";
      ctx.beginPath();
      ctx.arc(-8.5, -3, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-11.5, -6);
      ctx.quadraticCurveTo(-9.5, -10.5, -5.5, -7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2c230";
      ctx.beginPath();
      ctx.moveTo(-12.8, -3.6);
      ctx.lineTo(-15.8, -2.4);
      ctx.lineTo(-12.6, -1.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#101010";
      ctx.beginPath();
      ctx.arc(-9.6, -3.9, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#17874a";
      ctx.beginPath();
      ctx.moveTo(-3, -2);
      ctx.quadraticCurveTo(3, -4 - 9 * f, 9, -3 - 6 * f);
      ctx.quadraticCurveTo(6, 0, -1, 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawVolcanoes() { // tryb gwatemalski: wulkany daleko w tle (przesuwają się bardzo wolno)
      var P = 1000, off = hillX * 0.05, base = H - T.ground - 100;
      VOLCANOES.forEach(function (v) {
        var x0 = ((v[0] - off) % P + P) % P;
        for (var k = -1; k <= 1; k++) {
          var x = x0 + k * P;
          if (x + v[1] / 2 > 0 && x - v[1] / 2 < W) cone(x, base, v[1], v[2], v[3], v[4]);
        }
      });
    }
    function cone(x, base, w, h, col, smoke) {
      var top = base - h, cw = w * 0.06;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, base + 30);
      ctx.lineTo(x - w / 2, base);
      ctx.quadraticCurveTo(x - w * 0.16, top + h * 0.18, x - cw, top);
      ctx.lineTo(x + cw, top + 2);
      ctx.quadraticCurveTo(x + w * 0.16, top + h * 0.18, x + w / 2, base);
      ctx.lineTo(x + w / 2, base + 30);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(30, 40, 80, 0.13)"; // cień po prawej
      ctx.fillRect(x + w * 0.02, top - 2, w / 2, h + 34);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)"; // żleby
      ctx.lineWidth = 2;
      for (var g = -2; g <= 2; g++) {
        ctx.beginPath();
        ctx.moveTo(x + g * cw * 0.6, top + 4);
        ctx.quadraticCurveTo(x + g * w * 0.05, top + h * 0.35, x + g * w * 0.11, top + h * 0.75);
        ctx.stroke();
      }
      ctx.restore();
      if (smoke) { // Fuego dymi
        for (var k = 0; k < 6; k++) {
          var ph = (time * 0.12 + k / 6) % 1;
          ctx.fillStyle = "rgba(240, 236, 230, " + (0.6 * (1 - ph)) + ")";
          ctx.beginPath();
          ctx.arc(x + ph * 46 + Math.sin(ph * 5 + k) * 4, top - 6 - ph * 80, 5 + ph * 20, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    /* tryb Hanny: falista różowa ramka na zielonym tle, jak na plakacie */
    function rrPoint(x, y, w, h, r, s) { // punkt na obwodzie zaokrąglonego prostokąta i kierunek do środka
      var a = w - 2 * r, b = h - 2 * r, q = Math.PI * r / 2, t;
      if (s < a) return [x + r + s, y, 0, 1];
      s -= a;
      if (s < q) { t = -Math.PI / 2 + s / r; return [x + w - r + r * Math.cos(t), y + r + r * Math.sin(t), -Math.cos(t), -Math.sin(t)]; }
      s -= q;
      if (s < b) return [x + w, y + r + s, -1, 0];
      s -= b;
      if (s < q) { t = s / r; return [x + w - r + r * Math.cos(t), y + h - r + r * Math.sin(t), -Math.cos(t), -Math.sin(t)]; }
      s -= q;
      if (s < a) return [x + w - r - s, y + h, 0, -1];
      s -= a;
      if (s < q) { t = Math.PI / 2 + s / r; return [x + r + r * Math.cos(t), y + h - r + r * Math.sin(t), -Math.cos(t), -Math.sin(t)]; }
      s -= q;
      if (s < b) return [x, y + h - r - s, 1, 0];
      s -= b;
      t = Math.PI + Math.min(s, q) / r;
      return [x + r + r * Math.cos(t), y + r + r * Math.sin(t), -Math.cos(t), -Math.sin(t)];
    }
    function drawFrame(th) {
      if (!window.Path2D) return;
      if (frameW !== W) {
        frameW = W;
        var ins = 4, r = 20, thick = 9, amp = 3;
        var L = 2 * (W - 2 * ins - 2 * r) + 2 * (H - 2 * ins - 2 * r) + 2 * Math.PI * r;
        var waves = Math.max(8, Math.round(L / 28)), n = Math.ceil(L / 3);
        var outer = new Path2D(), inner = new Path2D();
        for (var k = 0; k <= n; k++) {
          var s = k * L / n, p = rrPoint(ins, ins, W - 2 * ins, H - 2 * ins, r, s);
          var o = Math.sin(s / L * waves * Math.PI * 2) * amp;
          if (k) { outer.lineTo(p[0] + p[2] * o, p[1] + p[3] * o); inner.lineTo(p[0] + p[2] * (o + thick), p[1] + p[3] * (o + thick)); }
          else { outer.moveTo(p[0] + p[2] * o, p[1] + p[3] * o); inner.moveTo(p[0] + p[2] * (o + thick), p[1] + p[3] * (o + thick)); }
        }
        outer.closePath();
        inner.closePath();
        frameGreen = new Path2D();
        frameGreen.rect(0, 0, W, H);
        frameGreen.addPath(outer);
        framePink = new Path2D();
        framePink.addPath(outer);
        framePink.addPath(inner);
      }
      ctx.fillStyle = th.frame[0];
      ctx.fill(frameGreen, "evenodd");
      ctx.fillStyle = th.frame[1];
      ctx.fill(framePink, "evenodd");
    }

    /* bambus w trybie CEO: stalowa kolumna z czerwonym światłem i pasami ostrzegawczymi */
    function drawSteel(x, y0, y1, seed, capAt) {
      var w = T.pipeW;
      var g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "#111115");
      g.addColorStop(0.3, "#3a3a44");
      g.addColorStop(0.65, "#22222a");
      g.addColorStop(1, "#0b0b0e");
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, w, y1 - y0);
      var step = 64, startN = Math.floor(seed * step);
      for (var y = y0 + startN; y < y1; y += step) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(x, y, w, 3);
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(x, y + 3, w, 1);
        ctx.fillStyle = "rgba(200, 200, 210, 0.35)";
        for (var rx = 8; rx < w - 4; rx += 15) ctx.fillRect(x + rx, y + 8, 2.5, 2.5);
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(x + w * 0.2, y0, 5, y1 - y0);
      ctx.fillStyle = "rgba(225, 29, 52, 0.6)";
      ctx.fillRect(x + w * 0.78, y0, 2, y1 - y0);
      var capH = 14, cy = capAt === "bottom" ? y1 - capH : y0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 5, cy, w + 10, capH);
      ctx.clip();
      ctx.fillStyle = "#b3121f";
      ctx.fillRect(x - 5, cy, w + 10, capH);
      ctx.fillStyle = "#0b0b0e";
      for (var sx = x - 19; sx < x + w + 10; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx, cy + capH);
        ctx.lineTo(sx + 7, cy + capH);
        ctx.lineTo(sx + 7 + capH, cy);
        ctx.lineTo(sx + capH, cy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.fillRect(x - 5, capAt === "bottom" ? y1 - capH : y0 + capH - 2, w + 10, 2);
    }

    /* bambus w trybie Hanny: różowa słomka w białe kropki, jak na plakacie */
    function drawStraw(x, y0, y1, seed, capAt) {
      var w = T.pipeW;
      var g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "#ec8fb2");
      g.addColorStop(0.35, "#fbc9da");
      g.addColorStop(0.7, "#f4a6c2");
      g.addColorStop(1, "#e27aa1");
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, w, y1 - y0);
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      var step = 26, startN = Math.floor(seed * step);
      for (var y = y0 + startN, k = 0; y < y1; y += step, k++) {
        ctx.beginPath();
        ctx.arc(x + w * (k % 2 ? 0.3 : 0.64), y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(x + w * 0.2, y0, 5, y1 - y0);
      var capH = 14, cy = capAt === "bottom" ? y1 - capH : y0;
      ctx.fillStyle = "#e4739c";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - 5, cy, w + 10, capH, 6); else ctx.rect(x - 5, cy, w + 10, capH);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fillRect(x + 1, capAt === "bottom" ? y1 - capH + 3 : y0 + capH - 5, w - 2, 2);
    }

    /* kubek w trybie CEO nosi krawat */
    function tie() {
      ctx.fillStyle = "#0b0b0e";
      ctx.beginPath();
      ctx.moveTo(-3.4, -24);
      ctx.lineTo(3.4, -24);
      ctx.lineTo(2.3, -19);
      ctx.lineTo(-2.3, -19);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2.3, -19);
      ctx.lineTo(2.3, -19);
      ctx.lineTo(4.6, 7);
      ctx.lineTo(0, 11.5);
      ctx.lineTo(-4.6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "rgba(214, 40, 57, 0.95)";
      ctx.lineWidth = 1.3;
      for (var ty = -22; ty < 14; ty += 5) {
        ctx.beginPath();
        ctx.moveTo(-6, ty);
        ctx.lineTo(6, ty + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBamboo(x, y0, y1, seed, capAt) {
      var w = T.pipeW;
      var g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "#7f9f3a");
      g.addColorStop(0.35, "#b5cc6a");
      g.addColorStop(0.7, "#93b04a");
      g.addColorStop(1, "#6b8a2e");
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, w, y1 - y0);

      // węzły bambusa
      ctx.fillStyle = "rgba(70, 95, 25, 0.55)";
      var step = 64;
      var startN = Math.floor(seed * step);
      for (var y = y0 + startN; y < y1; y += step) {
        ctx.fillRect(x - 2, y, w + 4, 5);
        ctx.fillStyle = "rgba(230, 240, 190, 0.5)";
        ctx.fillRect(x, y + 5, w, 2);
        ctx.fillStyle = "rgba(70, 95, 25, 0.55)";
      }
      // pionowy połysk
      ctx.fillStyle = "rgba(255, 255, 230, 0.22)";
      ctx.fillRect(x + w * 0.22, y0, 6, y1 - y0);

      // zakończenie przy przerwie
      ctx.fillStyle = "#6b8a2e";
      var capH = 14;
      var cy = capAt === "bottom" ? y1 - capH : y0;
      ctx.fillRect(x - 5, cy, w + 10, capH);
      ctx.fillStyle = "rgba(230, 240, 190, 0.55)";
      ctx.fillRect(x - 5, capAt === "bottom" ? y1 - capH : y0 + capH - 3, w + 10, 3);
    }

    function drawPipes(th) {
      var groundY = H - T.ground;
      var draw = th.pipe === "steel" ? drawSteel : th.pipe === "straw" ? drawStraw : drawBamboo;
      pipes.forEach(function (p) {
        draw(p.x, -10, p.gapY - p.gap / 2, p.seed, "bottom");
        draw(p.x, p.gapY + p.gap / 2, groundY, p.seed * 0.7, "top");
      });
    }

    function drawGround(th) {
      var y = H - T.ground;
      if (th.checker) { groundChecker(th, y); return; }
      if (th.textile) { groundTextile(th, y); return; }
      ctx.fillStyle = th.ground;
      ctx.fillRect(0, y, W, T.ground);
      ctx.fillStyle = th.groundTop;
      ctx.fillRect(0, y, W, 5);
      ctx.strokeStyle = th.groundLine;
      ctx.lineWidth = 2;
      for (var x = -groundX; x < W + 48; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, y + 5);
        ctx.lineTo(x + 18, H);
        ctx.stroke();
      }
    }
    // tryb Hanny: ziemia w różową kratkę (jak rękaw kubka z plakatu); wzór przesuwa się razem z ziemią
    function groundChecker(th, y) {
      var sq = 16, ox = hillX % (2 * sq);
      ctx.fillStyle = th.ground;
      ctx.fillRect(0, y, W, T.ground);
      ctx.fillStyle = th.checker;
      for (var r = 0; y + 5 + r * sq < H; r++) {
        for (var c = -2; c * sq - ox < W; c++) {
          if (((c + r) & 1) === 0) ctx.fillRect(c * sq - ox, y + 5 + r * sq, sq, sq);
        }
      }
      ctx.fillStyle = th.groundTop;
      ctx.fillRect(0, y, W, 5);
    }
    // tryb gwatemalski: ziemia jak tkana tkanina (pasy, zygzak, romby)
    function groundTextile(th, y) {
      var o16 = hillX % 16, o24 = hillX % 24;
      [[0, 5, th.groundTop], [5, 8, "#d7263d"], [13, 3, "#f4c20d"], [16, 16, "#0f8b80"], [32, 3, "#f4c20d"],
        [35, 15, th.ground], [50, 3, "#2e9e5b"], [53, 17, "#b5174d"]].forEach(function (b) {
        ctx.fillStyle = b[2];
        ctx.fillRect(0, y + b[0], W, b[1]);
      });
      ctx.strokeStyle = "#f4c20d";
      ctx.lineWidth = 3;
      ctx.lineJoin = "miter";
      ctx.beginPath();
      for (var x = -o16 - 16, k = 0; x < W + 16; x += 8, k++) {
        if (k) ctx.lineTo(x, y + (k % 2 ? 19 : 29)); else ctx.moveTo(x, y + 29);
      }
      ctx.stroke();
      for (var x2 = -o24 - 24; x2 < W + 24; x2 += 24) {
        [[8, 6, "#f28c28"], [3, 2.3, "#ffffff"]].forEach(function (d) {
          ctx.fillStyle = d[2];
          ctx.beginPath();
          ctx.moveTo(x2 + 12, y + 42.5 - d[1]);
          ctx.lineTo(x2 + 12 + d[0], y + 42.5);
          ctx.lineTo(x2 + 12, y + 42.5 + d[1]);
          ctx.lineTo(x2 + 12 - d[0], y + 42.5);
          ctx.closePath();
          ctx.fill();
        });
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (var x3 = -o16 - 16; x3 < W + 16; x3 += 16) ctx.fillRect(x3 + 4, y + 60, 8, 3);
    }

    /* obrys kubka; w kulisach także butelka, czarka i puszka (ten sam hitbox) */
    function cupPath() {
      var shape = look.shape;
      ctx.beginPath();
      if (shape === "bottle") {
        ctx.moveTo(-6, -29);
        ctx.lineTo(6, -29);
        ctx.lineTo(6, -21);
        ctx.quadraticCurveTo(15, -18, 15, -8);
        ctx.lineTo(15, 21);
        ctx.quadraticCurveTo(15, 25, 11, 25);
        ctx.lineTo(-11, 25);
        ctx.quadraticCurveTo(-15, 25, -15, 21);
        ctx.lineTo(-15, -8);
        ctx.quadraticCurveTo(-15, -18, -6, -21);
      } else if (shape === "bowl") {
        ctx.moveTo(-25, -7);
        ctx.lineTo(25, -7);
        ctx.bezierCurveTo(25, 10, 15, 18, 10, 18);
        ctx.lineTo(11, 24);
        ctx.lineTo(-11, 24);
        ctx.lineTo(-10, 18);
        ctx.bezierCurveTo(-15, 18, -25, 10, -25, -7);
      } else if (shape === "can") {
        ctx.moveTo(-16, -20);
        ctx.quadraticCurveTo(-16, -25, -11, -25);
        ctx.lineTo(11, -25);
        ctx.quadraticCurveTo(16, -25, 16, -20);
        ctx.lineTo(16, 20);
        ctx.quadraticCurveTo(16, 25, 11, 25);
        ctx.lineTo(-11, 25);
        ctx.quadraticCurveTo(-16, 25, -16, 20);
      } else {
        ctx.moveTo(-20, -25);
        ctx.lineTo(20, -25);
        ctx.lineTo(15, 22);
        ctx.quadraticCurveTo(14.5, 25, 11, 25);
        ctx.lineTo(-11, 25);
        ctx.quadraticCurveTo(-14.5, 25, -15, 22);
      }
      ctx.closePath();
    }

    /* ---------- skórki kubka (rekord 11-20, 21-30, ...) ---------- */
    // za kubkiem, bez obrotu: smugi pędu (od poziomu 2) i cień-powidok (od poziomu 4)
    function drawSkinBehind(tier, col) {
      if (tier < 2) return;
      ctx.save();
      ctx.translate(player.x, player.y);
      if (tier >= 4) {
        ctx.save();
        ctx.translate(-16, -player.vy * 0.02);
        ctx.rotate(player.angle);
        ctx.scale(1.35, 1.35);
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = col;
        cupPath();
        ctx.fill();
        ctx.restore();
      }
      var n = tier >= 3 ? 4 : 3, wob = Math.sin(time * 18);
      ctx.strokeStyle = tier >= 5 ? col : "rgba(255,255,255,0.85)";
      ctx.lineCap = "round";
      for (var i = 0; i < n; i++) {
        var y = -18 + i * (36 / (n - 1));
        var len = 16 + ((i * 7 + Math.floor(time * 12)) % 3) * 6 + tier * 2;
        ctx.globalAlpha = 0.55 - i * 0.05;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-34 - wob * 2, y);
        ctx.lineTo(-34 - len, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    // na kubku (po obrysie): paski, kask-wieczko, płetwa na słomce, skrzydełka
    function drawSkinOn(tier, col) {
      if (tier < 1) return;
      // paski wyścigowe na opasce (od 1), podwójne od 3
      ctx.save();
      cupPath();
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      var k = tier >= 3 ? 2 : 1;
      for (var i = 0; i < k; i++) {
        ctx.beginPath();
        ctx.moveTo(-4 + i * 9, 4); ctx.lineTo(1 + i * 9, 4); ctx.lineTo(-3 + i * 9, 15); ctx.lineTo(-8 + i * 9, 15);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (tier >= 3 && look.shape === "cup") {
        // wieczko-kask z daszkiem do tyłu
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-23, -27);
        ctx.quadraticCurveTo(-2, -40, 22, -27);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.fillRect(-6, -33, 10, 2.5);
        // płetwa na słomce
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(7.5, -34); ctx.lineTo(-1, -30); ctx.lineTo(6.6, -27);
        ctx.closePath();
        ctx.fill();
      }
      if (tier >= 5) {
        // skrzydełka po bokach
        ctx.fillStyle = col;
        [-1, 1].forEach(function (sd) {
          ctx.beginPath();
          ctx.moveTo(sd * 16, -6);
          ctx.lineTo(sd * 27, -14 + Math.sin(time * 20) * 2);
          ctx.lineTo(sd * 25, -4);
          ctx.lineTo(sd * 15, 2);
          ctx.closePath();
          ctx.fill();
        });
      }
    }

    function drawCup(th) {
      var col = cupColor();
      var tier = Math.max(0, Math.floor(+skinTier() || 0));
      drawSkinBehind(tier, col);
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);
      ctx.scale(1.35, 1.35);

      var shape = look.shape;
      if (shape === "cup") {
        // słomka
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(8, -38);
        ctx.lineTo(3, -6);
        ctx.stroke();
      } else if (shape === "bowl") {
        // bambusowa miotełka w czarce
        ctx.strokeStyle = "#cdb57a";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(10, -36);
        ctx.lineTo(4, -12);
        ctx.stroke();
        ctx.strokeStyle = "#e2d3a4";
        ctx.lineWidth = 1.4;
        for (var tn = -3; tn <= 3; tn++) {
          ctx.beginPath();
          ctx.moveTo(4.5, -14);
          ctx.lineTo(3 + tn * 1.8, -3);
          ctx.stroke();
        }
      }

      ctx.save();
      cupPath();
      ctx.clip();
      if (shape === "can") {
        // puszka: nieprzezroczysta, z etykietą
        ctx.fillStyle = col;
        ctx.fillRect(-30, -30, 60, 60);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fillRect(-30, -8, 60, 20);
        ctx.fillStyle = "#7a9a3a";
        ctx.beginPath();
        ctx.ellipse(0, 2, 7, 3.6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(-11, -25, 4, 50);
      } else {
        // szkło
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.fillRect(-30, -30, 60, 60);
        // matcha (powierzchnia zostaje pozioma, jak prawdziwy płyn)
        var lvl = shape === "bowl" ? -1 : -9;
        ctx.save();
        ctx.rotate(-player.angle + player.slosh);
        ctx.fillStyle = "#7a9a3a";
        ctx.fillRect(-45, lvl, 90, 70);
        ctx.fillStyle = "#cfe0a0";
        ctx.fillRect(-45, lvl - 2, 90, 5);
        ctx.restore();
        // przezroczysty kolor kubka
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(-30, -30, 60, 60);
        ctx.globalAlpha = 1;
        // opaska w kolorze kubka
        ctx.fillStyle = col;
        ctx.fillRect(-30, 4, 60, 11);
        if (th.sleeve) { // tryb Hanny: opaska w kratkę i serduszko, jak kubek z plakatu
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          for (var sx = -30, sk = 0; sx < 30; sx += 5.5, sk++) ctx.fillRect(sx, sk % 2 ? 4 : 9.5, 5.5, 5.5);
          ctx.save();
          ctx.translate(2, -12);
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          heartPath(5.5);
          ctx.fill();
          ctx.restore();
        }
        // odblask
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.fillRect(-13, -22, 4, 40);
      }
      ctx.restore();
      if (th.tie && shape === "cup") tie();

      // obrys i rant
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      cupPath();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      if (shape === "bottle") {
        if (ctx.roundRect) ctx.roundRect(-8, -36, 16, 8, 2); else ctx.rect(-8, -36, 16, 8); // nakrętka
      } else if (shape === "bowl") {
        if (ctx.roundRect) ctx.roundRect(-27, -9, 54, 4, 2); else ctx.rect(-27, -9, 54, 4);
      } else if (shape === "can") {
        ctx.fillStyle = "#c9ccd1"; // wieczko z otwieraczem
        if (ctx.roundRect) ctx.roundRect(-14, -28, 28, 4, 2); else ctx.rect(-14, -28, 28, 4);
        ctx.fill();
        ctx.strokeStyle = "#9aa0a8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(4, -30, 5, 2.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
      } else {
        if (ctx.roundRect) ctx.roundRect(-22, -28, 44, 4, 2); else ctx.rect(-22, -28, 44, 4);
      }
      ctx.fill();
      drawSkinOn(tier, col);

      ctx.restore();
    }

    function drawParticles() {
      particles.forEach(function (q) {
        ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
        ctx.fillStyle = q.c;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function outlinedText(str, x, y, size, fill) {
      ctx.font = "700 " + size + "px Fraunces, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(3, size / 9);
      ctx.strokeStyle = "rgba(31, 42, 27, 0.85)";
      ctx.lineJoin = "round";
      ctx.strokeText(str, x, y);
      ctx.fillStyle = fill || "#ffffff";
      ctx.fillText(str, x, y);
    }

    /* ciemna obwódka pod napisem (tylko tła z halo, np. zmierzch w kulisach) */
    function halo(str, x, y, color) {
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      ctx.strokeText(str, x, y);
    }

    function panel(x, y, w, h, cd) {
      ctx.fillStyle = cd ? cd.bg : "rgba(255, 253, 247, 0.94)";
      ctx.strokeStyle = cd ? cd.line : "rgba(31, 42, 27, 0.15)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 18); else ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
    }

    function drawHUD(th) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (state === "play") {
        outlinedText(String(score), W / 2, 62, 52);
      }
      if (state === "ready") {
        outlinedText(text("game.title"), W / 2, 110, 40, th.title || "#e6edc9");
        var pulse = 0.6 + 0.4 * Math.sin(time * 4);
        ctx.globalAlpha = pulse;
        ctx.font = "600 18px Inter, system-ui, sans-serif";
        ctx.fillStyle = th.ink;
        if (th.halo) halo(text("game.start"), W / 2, H * 0.42 + 70, th.halo);
        ctx.fillText(text("game.start"), W / 2, H * 0.42 + 70);
        ctx.globalAlpha = 1;
        if (best > 0) {
          ctx.font = "500 15px Inter, system-ui, sans-serif";
          ctx.fillStyle = th.soft;
          if (th.halo) halo(text("game.best") + ": " + best, W / 2, H * 0.42 + 98, th.halo);
          ctx.fillText(text("game.best") + ": " + best, W / 2, H * 0.42 + 98);
        }
      }
      if (state === "hold") { // Salamat: wynik zostaje, stuknięcie leci dalej
        outlinedText(String(score), W / 2, 62, 52);
        var pulse2 = 0.6 + 0.4 * Math.sin(time * 4);
        ctx.globalAlpha = pulse2;
        ctx.font = "600 18px Inter, system-ui, sans-serif";
        ctx.fillStyle = th.ink;
        ctx.fillText(text("salamat.go"), W / 2, H * 0.42 + 70);
        ctx.globalAlpha = 1;
      }
      if (state === "pause") outlinedText(String(score), W / 2, 62, 52);
      if (state === "dead") {
        var pw = Math.min(280, W - 40), ph = 190;
        var px = (W - pw) / 2, py = H * 0.18;
        var cd = th.card; // tryby z nicków: inne kolory tablicy (zwykła gra: jasna jak zawsze)
        panel(px, py, pw, ph, cd);
        ctx.fillStyle = cd ? cd.ink : "#1f2a1b";
        ctx.font = "700 28px Fraunces, Georgia, serif";
        ctx.fillText(text("game.over"), W / 2, py + 38);
        ctx.font = "500 15px Inter, system-ui, sans-serif";
        ctx.fillStyle = cd ? cd.soft : "#4b5745";
        ctx.fillText(text("game.score"), W / 2 - pw / 4, py + 78);
        ctx.fillText(text("game.best"), W / 2 + pw / 4, py + 78);
        ctx.font = "700 34px Fraunces, Georgia, serif";
        ctx.fillStyle = cd ? cd.ink : "#1f2a1b";
        ctx.fillText(String(score), W / 2 - pw / 4, py + 110);
        ctx.fillText(String(best), W / 2 + pw / 4, py + 110);
        if (newBest) {
          ctx.font = "700 14px Inter, system-ui, sans-serif";
          ctx.fillStyle = cd ? cd.accent : "#4f6b22";
          ctx.fillText(text("game.newBest"), W / 2, py + 142);
        }
        if (time - deadTime > 0.6 && canRestart()) {
          ctx.font = "600 15px Inter, system-ui, sans-serif";
          ctx.fillStyle = cd ? cd.ink : "#1f2a1b";
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);
          ctx.fillText(text("game.again"), W / 2, py + 170);
          ctx.globalAlpha = 1;
        }
      }
      if (flash > 0) {
        ctx.fillStyle = "rgba(" + (th.flash || "255,255,255") + "," + (flash * 0.7) + ")";
        ctx.fillRect(0, 0, W, H);
      }
    }

    function readLook() {
      var l = lookFn ? (lookFn() || {}) : {};
      look.theme = THEMES[l.theme] ? l.theme : "day";
      look.shape = SHAPES[l.shape] ? l.shape : "cup";
      look.color = /^#[0-9a-f]{6}$/i.test(l.color || "") ? l.color : null;
    }

    function render() {
      if (lookFn) readLook();
      var th = THEMES[look.theme];
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawBackground(th);
      drawPipes(th);
      drawGround(th);
      drawParticles();
      drawCup(th);
      if (th.frame) drawFrame(th);
      drawHUD(th);
    }

    /* ---------- pętla ---------- */
    var acc = 0, last = 0, running = true;
    function frame(ts) {
      if (!running) return;
      if (!last) last = ts;
      var dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      acc += dt;
      while (acc >= STEP) { update(STEP); acc -= STEP; }
      render();
      requestAnimationFrame(frame);
    }

    /* ---------- sterowanie ---------- */
    canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      // klik w grę zabiera fokus z przycisku (np. EN/PL), żeby spacja dalej sterowała kubkiem
      var a = document.activeElement;
      if (a && a !== document.body && a.blur) a.blur();
      flapAction();
    });
    window.addEventListener("keydown", function (e) {
      // nie przeszkadzaj w wpisywaniu nicku ani w klikaniu przycisków klawiaturą
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable || (t.tagName === "BUTTON" && t.form))) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) flapAction();
      }
    });
    document.addEventListener("visibilitychange", function () { last = 0; acc = 0; });

    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    window.addEventListener("resize", resize);

    time = 0; groundX = 0; hillX = 0;
    resize();
    reset();
    initLeaves();
    requestAnimationFrame(frame);

    return {
      setColors: function (c) { if (c && c.length) palette = c; },
      flap: flapAction,
      // Salamat: po pauzie usuń bambus, w który kubek uderzył, i czekaj na stuknięcie
      resume: function () {
        if (state !== "pause") return;
        pipes = pipes.filter(function (p) { return p.x > player.x + 120; });
        player.y = H * 0.42; player.vy = 0; player.angle = 0;
        readyBob = 0;
        state = "hold";
      },
      // Salamat: nowa runda od zera (przycisk „Od nowa”)
      restart: function () { reset(); hits = 0; },
      _debug: function () {
        var next = pipes.filter(function (p) { return p.x + T.pipeW > player.x - 20; })[0];
        return { state: state, score: score, y: player.y, vy: player.vy, pipes: pipes.length, gapY: next ? next.gapY : null };
      }
    };
  }

  window.MatchaFlap = { start: start, TUNING: TUNING, THEMES: THEMES };
})();
