/* Homepage network field.
 * 1,200 dots laid out
 * on a golden-angle (sunflower) spiral centred behind the portrait, a quiet
 * picture of a network with introductions moving through it.
 * - Landing: the dots drop out of warp as light streaks aimed at the portrait,
 *   decelerate, and settle into the field.
 * - Ambient: it turns slowly and draws introductions between dots.
 * - Pointer: the neighbourhood around the cursor (or a finger) lights up and links.
 * - Tap (touch): a burst of introductions from the tapped spot.
 * Never touches scrolling (passive listeners only), pauses off screen and in
 * background tabs, and renders one still frame for reduced motion.
 */
(function () {
  "use strict";
  var root = document.documentElement;
  // The portrait waits for this class (site.css), so it fades in only after the warp.
  var warpDone = function () { root.classList.add("warp-done"); };
  var hero = document.querySelector(".hero");
  var canvas = hero && hero.querySelector(".hero-field");
  var photo = hero && hero.querySelector(".hero-photo");
  var copy = hero && hero.querySelector(".hero-copy");
  if (!canvas || !photo || !canvas.getContext) return warpDone();
  var ctx = canvas.getContext("2d");
  if (!ctx) return warpDone();

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var N = 1200;
  var GOLDEN = Math.PI * (3 - Math.sqrt(5));
  var TAU = Math.PI * 2;

  /* Dots: fixed spiral coordinates plus a little individual character. */
  var dots = new Array(N);
  for (var i = 0; i < N; i++) {
    var t = (i + 0.5) / N;
    dots[i] = {
      a: i * GOLDEN,               // spiral angle
      r: Math.pow(t, 0.55),        // normalised radius, slightly denser toward the centre
      ph: Math.random() * TAU,     // drift phase
      sp: 0.35 + Math.random() * 0.5,
      b: 0.4 + Math.random() * 0.6, // base brightness
      z: 0.55 + Math.random() * 0.9, // depth: nearer dots streak longer and land later
      wd: Math.random() * 400,       // warp arrival delay (ms, up to MAX_DELAY), so nothing lands in lockstep
      x: 0, y: 0, glow: 0, dim: 1, mx: 0, my: 0, tx: 0, ty: 0,
    };
  }

  /* Geometry, recomputed on resize. */
  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, RX = 0, RY = 0, copyBox = null, mobile = false, dotSize = 1.7, headerH = 0;
  function layout() {
    var c = canvas.getBoundingClientRect();
    var p = photo.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = c.width; H = c.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile = window.innerWidth <= 860;
    dotSize = mobile ? 1.5 : 1.7;
    headerH = hero.getBoundingClientRect().top - c.top; // canvas starts under the header
    cx = p.left - c.left + p.width * 0.5;
    cy = p.top - c.top + p.height * (mobile ? 0.34 : 0.4);
    RX = mobile ? Math.min(W * 0.78, 420) : Math.min(Math.max(p.width * 1.45, 420), 680);
    RY = mobile ? RX * 1.05 : Math.min(RX * 0.95, H * 0.5);
    if (copy) {
      var k = copy.getBoundingClientRect();
      copyBox = { l: k.left - c.left - 12, t: k.top - c.top - 12, r: k.right - c.left + 12, b: k.bottom - c.top + 12 };
    }
  }

  /* Pointer state (hero-relative to the canvas). */
  var pointer = { x: -9999, y: -9999, active: false };
  var RADIUS = 140;
  function setPointer(clientX, clientY) {
    var c = canvas.getBoundingClientRect();
    pointer.x = clientX - c.left; pointer.y = clientY - c.top; pointer.active = true;
  }

  /* Introductions: animated links between two dots. */
  var intros = [];
  var lastSpawn = 0;
  function nearestDot(x, y) {
    var best = -1, bd = Infinity;
    for (var i = 0; i < N; i++) {
      var d = dots[i]; var dx = d.x - x, dy = d.y - y; var q = dx * dx + dy * dy;
      if (q < bd && d.r > 0.28) { bd = q; best = i; }
    }
    return best;
  }
  function spawnIntro(now, from) {
    var a = from != null ? from : (Math.random() * N) | 0;
    var A = dots[a];
    if (from == null && (A.r < 0.32 || A.dim < 0.6)) return;
    for (var tries = 0; tries < 40; tries++) {
      var b = (Math.random() * N) | 0; var B = dots[b];
      if (b === a || B.r < 0.3) continue;
      var dx = B.x - A.x, dy = B.y - A.y; var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 50 && dist < (from != null ? 170 : 230)) { intros.push({ a: a, b: b, t0: now }); return; }
    }
  }

  /* Rendering. Dots are batched into brightness buckets: ten fills per frame. */
  var buckets = [], headSegs = [], tailSegs = [];
  for (var bI = 0; bI < 10; bI++) { buckets.push([]); headSegs.push([]); tailSegs.push([]); }
  var start = 0;
  var INTRO_DELAY = 4000; // first introductions wait until the portrait is in
  var ease = function (x) { return 1 - Math.pow(1 - x, 3); };

  /* Warp arrival: every dot drops out of "hyperspace" as a light streak aimed
     at the vanishing point behind the portrait. It glides to a stop (cubic-out),
     the streak retracts into the dot, and the field comes to rest. Only then
     does the portrait fade in (warp-done). */
  var WARP_MS = 2000, MAX_DELAY = 400;
  // When the last streaks have faded to near-invisible (cubic-out reaches 90% at t = 0.54).
  var SETTLED = MAX_DELAY + 0.54 * WARP_MS * (0.75 + 1.45 * 0.35);
  var WARP_END = MAX_DELAY + WARP_MS * (0.75 + 1.45 * 0.35) + 100;
  var warp = !reduce;

  function frame(now) {
    var elapsed = start ? now - start : 0;
    var rot = reduce ? 0 : elapsed * 0.000012; // about 0.7 degrees a second
    ctx.clearRect(0, 0, W, H);
    for (var k = 0; k < 10; k++) { buckets[k].length = 0; headSegs[k].length = 0; tailSegs[k].length = 0; }
    if (warp && elapsed > SETTLED) warpDone();
    if (warp && elapsed > WARP_END) warp = false;

    var glowing = [];
    for (var i = 0; i < N; i++) {
      var d = dots[i];
      // Warp progress: 0 = just arrived as a streak, 1 = at rest.
      var w = 1;
      if (warp) {
        var wt = (elapsed - d.wd) / (WARP_MS * (0.75 + d.z * 0.35));
        if (wt <= 0) continue;
        w = wt >= 1 ? 1 : 1 - Math.pow(1 - wt, 3);
      }
      var drift = reduce ? 0 : Math.sin(elapsed * 0.0006 * d.sp + d.ph) * 2.2;
      var rr = d.r * (0.88 + 0.12 * w); // the last stretch of travel, slowing to a stop
      d.x = cx + Math.cos(d.a + rot) * (rr * RX + drift);
      d.y = cy + Math.sin(d.a + rot) * (rr * RY + drift);

      // Fade the outer rim, and quiet the dots that sit behind the text.
      var rim = d.r > 0.72 ? 1 - (d.r - 0.72) / 0.28 : 1;
      // Quiet the dots behind the text, easing off with distance (no hard edge).
      var dim = 1;
      if (copyBox) {
        var ox = Math.max(copyBox.l - d.x, 0, d.x - copyBox.r);
        var oy = Math.max(copyBox.t - d.y, 0, d.y - copyBox.b);
        var out = Math.sqrt(ox * ox + oy * oy);
        dim = 0.18 + 0.82 * Math.min(1, out / 140);
      }
      // Keep the navigation strip clear.
      dim *= Math.min(1, Math.max(0.08, (d.y - headerH) / 70));
      d.dim = dim;

      if (pointer.active && !reduce) {
        var px = d.x - pointer.x, py = d.y - pointer.y;
        var dist = Math.sqrt(px * px + py * py);
        var target = dist < RADIUS ? 1 - dist / RADIUS : 0;
        d.glow += (target - d.glow) * 0.14;
      } else {
        d.glow *= 0.9;
      }

      // Streak behind the dot, pointing back at the vanishing point.
      var tail = 1 - w;
      if (tail > 0.012) {
        var vx = d.x - cx, vy = d.y - cy; var vd = Math.sqrt(vx * vx + vy * vy) || 1;
        var len = vd * 0.24 * d.z * tail;
        var ux = vx / vd, uy = vy / vd;
        d.mx = d.x - ux * len * 0.45; d.my = d.y - uy * len * 0.45;
        d.tx = d.x - ux * len; d.ty = d.y - uy * len;
        var sa = (0.12 + 0.18 * d.z) * tail * rim * dim;
        if (sa > 0.02) {
          headSegs[Math.min(9, (sa * 10) | 0)].push(i);
          tailSegs[Math.min(9, (sa * 4) | 0)].push(i); // fainter tail end
        }
      }

      var alpha = d.b * 0.72 * rim * dim * (0.3 + 0.7 * w) + d.glow * 0.6;
      if (alpha < 0.02) continue;
      var bucket = Math.min(9, (alpha * 10) | 0);
      buckets[bucket].push(i);
      if (d.glow > 0.22) glowing.push(i);
    }

    // Warp streaks: ten strokes per pass, head brighter than tail.
    ctx.lineCap = "round";
    ctx.lineWidth = mobile ? 0.8 : 1;
    for (var sb = 0; sb < 10; sb++) {
      var hs = headSegs[sb], ts = tailSegs[sb];
      var col = "rgba(250,250,250," + ((sb + 0.6) / 10).toFixed(2) + ")";
      if (hs.length) {
        ctx.beginPath();
        for (var h1 = 0; h1 < hs.length; h1++) { var D = dots[hs[h1]]; ctx.moveTo(D.mx, D.my); ctx.lineTo(D.x, D.y); }
        ctx.strokeStyle = col; ctx.stroke();
      }
      if (ts.length) {
        ctx.beginPath();
        for (var t1 = 0; t1 < ts.length; t1++) { var T = dots[ts[t1]]; ctx.moveTo(T.tx, T.ty); ctx.lineTo(T.mx, T.my); }
        ctx.strokeStyle = col; ctx.stroke();
      }
    }

    // Dots.
    for (var bk = 0; bk < 10; bk++) {
      var list = buckets[bk];
      if (!list.length) continue;
      ctx.beginPath();
      for (var j = 0; j < list.length; j++) {
        var q = dots[list[j]];
        var s = dotSize + q.glow * 1.4;
        ctx.rect(q.x - s / 2, q.y - s / 2, s, s);
      }
      ctx.fillStyle = "rgba(250,250,250," + ((bk + 0.6) / 10).toFixed(2) + ")";
      ctx.fill();
    }

    // Pointer constellation: link nearby lit dots.
    if (glowing.length > 1) {
      ctx.lineWidth = 0.6;
      for (var m = 0; m < glowing.length; m++) {
        var P = dots[glowing[m]];
        for (var n = m + 1; n < glowing.length; n++) {
          var Q = dots[glowing[n]];
          var lx = P.x - Q.x, ly = P.y - Q.y; var l = Math.sqrt(lx * lx + ly * ly);
          if (l < 64) {
            ctx.strokeStyle = "rgba(250,250,250," + (Math.min(P.glow, Q.glow) * (1 - l / 64) * 0.7).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(Q.x, Q.y); ctx.stroke();
          }
        }
      }
    }

    // Introductions: draw in, hold, fade.
    if (!reduce && start && elapsed > INTRO_DELAY) {
      var every = mobile ? 1100 : 850;
      if (now - lastSpawn > every && intros.length < 7) { spawnIntro(now); lastSpawn = now; }
    }
    for (var u = intros.length - 1; u >= 0; u--) {
      var it = intros[u]; var age = now - it.t0;
      if (age > 3000) { intros.splice(u, 1); continue; }
      if (age < 0) continue; // staggered burst, not started yet
      var A = dots[it.a], B = dots[it.b];
      var drawP = ease(Math.min(1, age / 750));
      var fade = age < 2100 ? 1 : 1 - (age - 2100) / 900;
      var ex = A.x + (B.x - A.x) * drawP, ey = A.y + (B.y - A.y) * drawP;
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(250,250,250," + (0.55 * fade).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = "rgba(250,250,250," + (0.9 * fade).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(A.x, A.y, 1.9, 0, TAU); ctx.fill();
      if (drawP >= 1) { ctx.beginPath(); ctx.arc(B.x, B.y, 1.9 + (1 - Math.min(1, (age - 750) / 500)) * 2, 0, TAU); ctx.fill(); }
    }
  }

  /* Loop control: run only while the hero is on screen and the tab is visible. */
  var running = false, visible = true, raf = 0;
  function loop(now) { frame(now); raf = running ? requestAnimationFrame(loop) : 0; }
  function update() {
    var should = visible && !document.hidden && start && !reduce;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
  }

  function begin() {
    layout();
    var arrivedByTransition = root.classList.contains("vt");
    if (arrivedByTransition || reduce) {
      warp = false;                       // the page slide (or a still frame) is the motion
      start = performance.now() - (reduce ? 0 : 1e6);
      warpDone();
    } else {
      start = performance.now() + 150;    // warp in right after the name sets
    }
    canvas.classList.add("is-on");
    if (reduce) { frame(performance.now()); return; }
    update();
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { layout(); if (reduce || !running) frame(performance.now()); }, 120);
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; update(); }).observe(hero);
  }
  document.addEventListener("visibilitychange", update);

  if (!reduce) {
    // Mouse and pen: the network lights up around the cursor.
    hero.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") setPointer(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") pointer.active = false; }, { passive: true });
    // Touch: dragging lights it up, a tap sends a burst of introductions. Scrolling is untouched.
    var touchStart = null;
    hero.addEventListener("touchstart", function (e) {
      var tt = e.touches[0]; touchStart = { x: tt.clientX, y: tt.clientY, t: performance.now() };
      setPointer(tt.clientX, tt.clientY);
    }, { passive: true });
    hero.addEventListener("touchmove", function (e) { var tt = e.touches[0]; setPointer(tt.clientX, tt.clientY); }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      pointer.active = false;
      if (!touchStart || e.target.closest("a, button")) return;
      var tt = e.changedTouches[0];
      var moved = Math.abs(tt.clientX - touchStart.x) + Math.abs(tt.clientY - touchStart.y);
      if (moved < 12 && performance.now() - touchStart.t < 400) {
        var c = canvas.getBoundingClientRect();
        var from = nearestDot(tt.clientX - c.left, tt.clientY - c.top);
        var now = performance.now();
        if (from >= 0) for (var b = 0; b < 6; b++) spawnIntro(now + b * 90, from);
      }
      touchStart = null;
    }, { passive: true });
  }

  // Start with the rest of the opening, once fonts and the portrait are ready.
  var ready = window.__landing || Promise.resolve();
  ready.then(begin, begin);
})();
