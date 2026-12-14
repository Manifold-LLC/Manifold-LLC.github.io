/* Manifold LLC - the surface, drawn live. In the hero it is an object to pick up and
   turn. In "Why the name Manifold?" the same surface follows the scroll position
   through a short lesson, one step to a swipe on a touch screen. No dependencies. */
(function () {
  "use strict";
  if (!window.HTMLCanvasElement || !window.requestAnimationFrame) return;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The same surface as scripts/surface.py, so the still drawing and the live one agree.
  function zf(u, v) { return 0.70 * Math.sin(1.15 * u) * Math.cos(0.85 * v) + 0.20 * Math.sin(2.1 * u + 0.7 * v) - 0.10 * u * v; }
  var U0 = -2.4, U1 = 2.4, V0 = -1.9, V1 = 1.9;
  // The grid is 22 by 15 cells. Each cell is filled as well as outlined, so the near
  // side of the surface hides what is behind it, and each cell edge bends through a
  // midpoint so the lines stay smooth.
  var CU = 22, CV = 15, NU = CU * 2, NV = CV * 2, ROW = NV + 1, NVERT = (NU + 1) * ROW, NQ = CU * CV;
  var GU = new Float32Array(NVERT), GV = new Float32Array(NVERT), GZ = new Float32Array(NVERT);
  var ZU = new Float32Array(NQ), ZV = new Float32Array(NQ);
  var RING = [0, ROW, 2 * ROW, 2 * ROW + 1, 2 * ROW + 2, ROW + 2, 2, 1]; // a cell's outline, as offsets from its first corner
  (function () {
    var i, j, h = 1e-3;
    for (i = 0; i <= NU; i++) for (j = 0; j <= NV; j++) {
      var k = i * ROW + j, u = U0 + (U1 - U0) * i / NU, v = V0 + (V1 - V0) * j / NV;
      GU[k] = u; GV[k] = v; GZ[k] = zf(u, v);
    }
    for (i = 0; i < CU; i++) for (j = 0; j < CV; j++) {
      var q = i * CV + j, uc = U0 + (U1 - U0) * (i + 0.5) / CU, vc = V0 + (V1 - V0) * (j + 0.5) / CV;
      ZU[q] = (zf(uc + h, vc) - zf(uc - h, vc)) / (2 * h);
      ZV[q] = (zf(uc, vc + h) - zf(uc, vc - h)) / (2 * h);
    }
  })();

  // The lesson: sample points on part of the surface, one sample to move in on, a flat
  // guess carried out past the data, and one input that is not on the surface at all.
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var SAMPLED_TO = 0.9, samples = [];
  for (var n = 0; n < 48; n++) { var su = U0 + 0.3 + (SAMPLED_TO - U0 - 0.3) * rnd(), sv = V0 + 0.3 + (V1 - V0 - 0.6) * rnd(); samples.push([su, sv, zf(su, sv)]); }
  var P = [0.35, -0.25], DU = 1.45, DV = 0.4, ZOOM = 2.6;
  function tangent(u, v, du, dv) { var h = 1e-3, zu = (zf(u + h, v) - zf(u - h, v)) / (2 * h), zv = (zf(u, v + h) - zf(u, v - h)) / (2 * h); return [u + du, v + dv, zf(u, v) + zu * du + zv * dv]; }
  var PZ = [P[0], P[1], zf(P[0], P[1])];
  var TOP = [-0.55, 0.35, zf(-0.55, 0.35) + 1.7], TOPF = [TOP[0], TOP[1], zf(TOP[0], TOP[1]) + 0.45];
  var E3 = [tangent(P[0], P[1], DU, DV), tangent(P[0], P[1], DU + 0.1, DV + 0.2), tangent(P[0], P[1], DU + 0.1, -DV - 0.2)], E4 = [TOP];
  // One camera per step: azimuth, elevation, zoom, and the point the zoom closes on.
  var CAM = [
    { a: 0.50, e: 1.12, z: 1.0, f: PZ },
    { a: 0.85, e: 1.00, z: 1.12, f: PZ },
    { a: 0.70, e: 1.05, z: ZOOM, f: PZ },
    { a: 0.10, e: 0.48, z: 1.0, f: PZ },
    { a: 0.00, e: 0.30, z: 1.1, f: TOPF },
    { a: 0.22, e: 0.70, z: 1.0, f: PZ }
  ];

  var TH = { paper: "#ffffff", fill0: [255, 255, 255], fill1: [222, 229, 239], line: [22, 24, 29], near: 0.92, far: 0.34, ink: "#16181d", accent: "#1e3a5f", warn: "#a8481f", tint: "rgba(30,58,95,0.12)" };
  var LABEL = "600 12.5px 'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif";

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function ramp(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function near(p, c) { return clamp(1.5 - Math.abs(p - c) * 2.5, 0, 1); } // 1 within 0.2 of c, 0 beyond 0.6
  function mix(a, b, t) { return a + (b - a) * t; }

  function Surface(stage) {
    var th = TH;
    var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    var S = { canvas: canvas, azim: CAM[0].a, elev: CAM[0].e, zoom: 1, focus: PZ, rise: 1, p: 0 };
    var W = 1, H = 1, dpr = 1, k;
    var RX = new Float32Array(NVERT), RD = new Float32Array(NVERT), RY = new Float32Array(NVERT), QD = new Float32Array(NQ);
    var order = []; for (k = 0; k < NQ; k++) order.push(k);
    var SHADES = [], LINES = [];
    for (k = 0; k < 32; k++) { var t = k / 31; SHADES.push("rgb(" + Math.round(mix(th.fill0[0], th.fill1[0], t)) + "," + Math.round(mix(th.fill0[1], th.fill1[1], t)) + "," + Math.round(mix(th.fill0[2], th.fill1[2], t)) + ")"); }
    for (k = 0; k < 16; k++) LINES.push("rgba(" + th.line[0] + "," + th.line[1] + "," + th.line[2] + "," + mix(th.near, th.far, k / 15).toFixed(3) + ")");
    var ca, sa, ce, se, sc, ox, oy;
    function rot(x, y, zz) { var x1 = x * ca - y * sa, y1 = x * sa + y * ca; return [x1, y1 * ce - zz * se, y1 * se + zz * ce]; } // [screen x, depth, screen y]
    function proj(q) { var r = rot(q[0], q[1], q[2]); return [ox + r[0] * sc, oy - r[2] * sc]; }

    S.size = function () {
      var r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = W * dpr; canvas.height = H * dpr;
      S.draw();
    };

    S.draw = function () {
      var p = S.p, rise = S.rise, i, q;
      ca = Math.cos(S.azim); sa = Math.sin(S.azim); ce = Math.cos(S.elev); se = Math.sin(S.elev);
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9;
      for (i = 0; i < NVERT; i++) {
        var xx = GU[i] * ca - GV[i] * sa, yy = GU[i] * sa + GV[i] * ca, zz = GZ[i] * rise;
        var rx = xx, rd = yy * ce - zz * se, ry = yy * se + zz * ce;
        RX[i] = rx; RD[i] = rd; RY[i] = ry;
        if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry; if (rd < d0) d0 = rd; if (rd > d1) d1 = rd;
      }
      // How much of each part of the lesson is showing at this point in the scroll.
      var aData = ramp(p, 0.12, 0.95), dim = 1 - 0.62 * Math.max(near(p, 3), ramp(p, 4.4, 4.9));
      var aPatch = clamp(Math.min(p - 1.45, 3.55 - p) * 2.5, 0, 1), grow = smooth(ramp(p, 2.3, 2.9));
      var a3 = near(p, 3), a4 = near(p, 4), a5 = ramp(p, 4.5, 4.95), aGuess = Math.max(a3, a5), aStray = Math.max(a4, a5);
      // Keep the whole drawing in the frame, including whatever stands off the surface.
      var bx0 = x0, bx1 = x1, by0 = y0, by1 = y1;
      function include(pts, w) {
        if (w <= 0) return;
        var ex0 = x0, ex1 = x1, ey0 = y0, ey1 = y1;
        pts.forEach(function (t) { var r = rot(t[0], t[1], t[2]); if (r[0] < ex0) ex0 = r[0]; if (r[0] > ex1) ex1 = r[0]; if (r[2] < ey0) ey0 = r[2]; if (r[2] > ey1) ey1 = r[2]; });
        bx0 += (ex0 - x0) * w; bx1 += (ex1 - x1) * w; by0 += (ey0 - y0) * w; by1 += (ey1 - y1) * w;
      }
      include(E3, a3); include(E4, a4);
      var fit = 0.92 - 0.08 * Math.max(a3, a4);
      sc = Math.min(W * fit / (bx1 - bx0), H * fit / (by1 - by0)); ox = W / 2 - (bx0 + bx1) / 2 * sc; oy = H / 2 + (by0 + by1) / 2 * sc;
      if (S.zoom > 1) { // zoom toward the point in focus, bringing it to the centre
        var f = rot(S.focus[0], S.focus[1], S.focus[2]), zt = Math.min(1, (S.zoom - 1) / (ZOOM - 1) * 1.6);
        var fx = ox + f[0] * sc, fy = oy - f[2] * sc;
        sc *= S.zoom; ox = fx + (ox - fx) * S.zoom; oy = fy + (oy - fy) * S.zoom;
        ox += (W / 2 - fx) * zt; oy += (H / 2 - fy) * zt;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalAlpha = 1;
      // Cells from the back to the front. Each is lit from over the viewer's left shoulder.
      for (q = 0; q < NQ; q++) QD[q] = RD[((q / CV) | 0) * 2 * ROW + (q % CV) * 2 + ROW + 1];
      order.sort(function (m, o) { return QD[o] - QD[m]; });
      var dr = d1 - d0 + 1e-9, r;
      for (i = 0; i < NQ; i++) {
        q = order[i];
        var k0 = ((q / CV) | 0) * 2 * ROW + (q % CV) * 2, k;
        var nx = -ZU[q] * rise, ny = -ZV[q] * rise, len = Math.sqrt(nx * nx + ny * ny + 1);
        var n1 = nx * ca - ny * sa, n2 = nx * sa + ny * ca;
        var lam = Math.abs(n1 * -0.37 + (n2 * ce - se) * -0.47 + (n2 * se + ce) * 0.80) / len;
        var t = clamp((QD[q] - d0) / dr, 0, 1);
        ctx.beginPath();
        for (r = 0; r < 8; r++) { k = k0 + RING[r]; if (r) ctx.lineTo(ox + RX[k] * sc, oy - RY[k] * sc); else ctx.moveTo(ox + RX[k] * sc, oy - RY[k] * sc); }
        ctx.closePath();
        ctx.fillStyle = SHADES[Math.round(clamp((1 - lam) * 1.7, 0, 1) * 31)]; ctx.fill();
        ctx.strokeStyle = LINES[Math.round(t * 15)]; ctx.lineWidth = 1.2 - 0.5 * t; ctx.stroke();
      }

      if (aData > 0) { // samples settle onto the surface one after another
        samples.forEach(function (s, j) {
          var t = clamp((aData - j / samples.length * 0.6) / 0.4, 0, 1); if (t <= 0) return;
          var ease = 1 - Math.pow(1 - t, 3);
          ctx.globalAlpha = t * dim; dot(proj([s[0], s[1], s[2] * rise + (1 - ease) * 1.5]), 2.8, th.accent);
        });
      }
      if (aPatch > 0) { // the flat patch around one sample, small at first, then carried out past the data
        ctx.globalAlpha = aPatch * (1 - a5);
        patch(mix(0.32, DU + 0.1, grow), mix(0.26, DV + 0.2, grow));
        ctx.globalAlpha = aPatch; dot(proj(PZ), 4.5, th.accent);
      }
      if (aGuess > 0) {
        var g = a5 > 0 ? 1 : grow, far = tangent(P[0], P[1], DU * g, DV * g), truth = [far[0], far[1], zf(far[0], far[1])];
        var p0 = proj(PZ), pf = proj(far), pt = proj(truth);
        ctx.globalAlpha = aGuess;
        ctx.strokeStyle = th.accent; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(pf[0], pf[1]); ctx.stroke(); // the flat guess, carried out from the sample
        dashed(pf, pt, th.warn);
        dot(pt, 8, th.paper); dot(pt, 5, th.ink);
        dot(pf, 9, th.paper); ring(pf, 5.5, th.warn); dot(pf, 2, th.warn);
        dot(p0, 7, th.paper); ring(p0, 4.5, th.accent); dot(p0, 2.2, th.accent);
        ctx.globalAlpha = a3 * ramp(p, 2.75, 2.95);
        if (ctx.globalAlpha > 0) { tag(pf, "what the model says", th.warn, -12); tag(pt, "what is true", th.ink, 0, true); }
      }
      if (aStray > 0) {
        var hgt = a5 > 0 ? 0 : (1 - smooth(ramp(p, 3.4, 3.9))) * 1.1;
        var top = [TOP[0], TOP[1], TOP[2] + hgt], pp = proj(top), pb = proj([TOP[0], TOP[1], zf(TOP[0], TOP[1])]);
        ctx.globalAlpha = aStray;
        dashed(pp, pb, th.warn); dot(pb, 6, th.paper); dot(pb, 3, th.ink); dot(pp, 9, th.paper); ring(pp, 6, th.warn); dot(pp, 2, th.warn);
        ctx.globalAlpha = a4 * ramp(p, 3.75, 3.95);
        if (ctx.globalAlpha > 0) tag(pp, "not on the surface", th.warn, -12);
      }
      if (a5 > 0) { ctx.globalAlpha = a5; edge(); }
      ctx.globalAlpha = 1;
    };

    function edge() { // where the samples stop
      var u0 = U0 + 0.3, u1 = SAMPLED_TO, v0 = V0 + 0.3, v1 = V1 - 0.3, pts = [], k;
      for (k = 0; k <= 24; k++) pts.push([u0 + (u1 - u0) * k / 24, v0]);
      for (k = 0; k <= 24; k++) pts.push([u1, v0 + (v1 - v0) * k / 24]);
      for (k = 0; k <= 24; k++) pts.push([u1 - (u1 - u0) * k / 24, v1]);
      for (k = 0; k <= 24; k++) pts.push([u0, v1 - (v1 - v0) * k / 24]);
      ctx.save(); ctx.strokeStyle = th.accent; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.beginPath();
      pts.forEach(function (t, i) { var r = proj([t[0], t[1], zf(t[0], t[1]) + 0.02]); if (i) ctx.lineTo(r[0], r[1]); else ctx.moveTo(r[0], r[1]); });
      ctx.closePath(); ctx.stroke(); ctx.restore();
      tag(proj([u1 + 0.1, v0 + 0.05, zf(u1 + 0.1, v0 + 0.05)]), "where the data ends", th.accent, 18);
    }
    function dot(pt, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 6.2832); ctx.fill(); }
    function ring(pt, r, c) { ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 6.2832); ctx.stroke(); }
    function dashed(a, b, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
    function tag(pt, s, c, dy, below) { // a label with a halo in the page colour, so it reads over the grid
      ctx.font = LABEL; ctx.fillStyle = c; ctx.lineJoin = "round"; ctx.strokeStyle = th.paper; ctx.lineWidth = 4;
      var w = ctx.measureText(s).width, x, y;
      if (below) { x = clamp(pt[0], w / 2 + 4, W - w / 2 - 4); y = pt[1] + 23; ctx.textAlign = "center"; }
      else { var left = pt[0] + 12 + w > W - 4; x = left ? pt[0] - 12 : pt[0] + 12; y = pt[1] + (dy || -8); if (y < 14) y = pt[1] + 18; ctx.textAlign = left ? "right" : "left"; }
      ctx.strokeText(s, x, y); ctx.fillText(s, x, y); ctx.textAlign = "left";
    }
    function patch(du, dv) {
      var c = [tangent(P[0], P[1], -0.3, -dv), tangent(P[0], P[1], du, -dv), tangent(P[0], P[1], du, dv), tangent(P[0], P[1], -0.3, dv)].map(proj);
      ctx.fillStyle = th.tint; ctx.strokeStyle = th.accent; ctx.lineWidth = 1;
      ctx.beginPath(); c.forEach(function (t, i) { if (i) ctx.lineTo(t[0], t[1]); else ctx.moveTo(t[0], t[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    stage.appendChild(canvas);
    var img = stage.querySelector("img"); if (img) { img.hidden = true; img.style.display = "none"; }
    if (window.ResizeObserver) new ResizeObserver(function () { S.size(); }).observe(stage); else window.addEventListener("resize", S.size);
    return S;
  }

  function watch(el, cb) { // tell cb whether el is anywhere near the screen
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[en.length - 1].isIntersecting); }, { rootMargin: "20% 0px 20% 0px" }).observe(el);
  }

  // ---------- Hero: an object to pick up ----------
  (function () {
    var fig = document.getElementById("manifold"), stage = fig && fig.querySelector(".manifold-stage");
    if (!stage) return;
    var S = Surface(stage), canvas = S.canvas;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("tabindex", "0");
    canvas.setAttribute("aria-label", "Wire-grid drawing of a curved surface. Drag to turn it, or use the arrow keys.");
    var hint = document.createElement("p");
    hint.className = "manifold-hint";
    hint.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9M13.5 8a5.5 5.5 0 0 1-9.4 3.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12.3 1.6v2.8H9.5M3.7 14.4v-2.8h2.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Grab the surface and turn it</span>';
    fig.insertBefore(hint, stage);

    var EMIN = 0.25, EMAX = 1.5, GIVE = 0.3;
    var A0 = CAM[0].a, E0 = CAM[0].e;
    var touched = false, drag = null, track = [], va = 0, ve = 0;
    var riseX = reduced ? 1 : 0, riseV = 0, start = 0, running = false, visible = true, last = 0, odd = false;
    function band(x) { return (1 - 1 / (x * 0.55 / GIVE + 1)) * GIVE; } // past the limit the surface resists, like a rubber band

    function frame(now) {
      running = false;
      var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), busy = false; last = now;
      if (!start) start = now;
      if (riseX !== 1 || riseV !== 0) { // the flat grid springs up into its shape as the page opens
        if (now - start > 1150) {
          riseV += (-70 * (riseX - 1) - 10 * riseV) * dt; riseX += riseV * dt;
          if (Math.abs(riseX - 1) < 0.0006 && Math.abs(riseV) < 0.002) { riseX = 1; riseV = 0; }
        }
        busy = true;
      }
      S.rise = riseX;
      if (!touched) {
        if (!reduced) { S.azim = A0 + 0.2 * Math.sin((now - start) * 0.00032); S.elev = E0 + 0.05 * Math.sin((now - start) * 0.00047); busy = true; }
      } else if (!drag) { // let go: it keeps the speed it was thrown with, and springs back from past the limits
        va *= Math.exp(-dt * 3); S.azim += va * dt;
        if (S.elev > EMAX) ve += (-170 * (S.elev - EMAX) - 22 * ve) * dt;
        else if (S.elev < EMIN) ve += (-170 * (S.elev - EMIN) - 22 * ve) * dt;
        else ve *= Math.exp(-dt * 3);
        S.elev += ve * dt;
        if (Math.abs(va) > 0.004 || Math.abs(ve) > 0.004 || S.elev > EMAX + 0.001 || S.elev < EMIN - 0.001) busy = true;
        else { va = ve = 0; S.elev = clamp(S.elev, EMIN, EMAX); }
      }
      odd = !odd;
      if (touched || riseX !== 1 || odd) S.draw(); // the slow drift is smooth enough at half the frame rate
      if (busy && visible) kick();
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
    function take() { if (!touched) { touched = true; hint.classList.add("is-done"); } }

    canvas.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, on: false }; track = [];
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) return;
      if (!drag.on) {
        // It is taken on the first real movement: sideways for a finger, so a thumb
        // on its way down the page passes over the drawing without disturbing it.
        var dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
        if (e.pointerType === "touch" ? dx < 6 || dx < dy : dx + dy < 3) return;
        take(); va = ve = 0;
        drag = { x: e.clientX, y: e.clientY, a: S.azim, el: S.elev, on: true }; track = [];
        canvas.classList.add("is-dragging");
      }
      S.azim = drag.a + (e.clientX - drag.x) * 0.008;
      var el = drag.el + (e.clientY - drag.y) * 0.006;
      S.elev = el > EMAX ? EMAX + band(el - EMAX) : el < EMIN ? EMIN - band(EMIN - el) : el;
      track.push({ t: e.timeStamp, x: e.clientX, y: e.clientY }); if (track.length > 6) track.shift();
      kick();
    });
    function release(e) {
      if (!drag) return;
      var on = drag.on; drag = null; canvas.classList.remove("is-dragging");
      if (!on) return;
      var a = track[0], b = track[track.length - 1], ms = a ? b.t - a.t : 0;
      if (!reduced && e.type === "pointerup" && ms > 8 && e.timeStamp - b.t < 90) { // the speed of the last few moments of the drag
        va = clamp((b.x - a.x) / ms * 8, -7, 7);
        ve = S.elev > EMAX || S.elev < EMIN ? 0 : clamp((b.y - a.y) / ms * 6, -4, 4);
      }
      if (reduced) S.elev = clamp(S.elev, EMIN, EMAX);
      kick();
    }
    canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("keydown", function (e) {
      var k = e.key, da = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0, de = k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0;
      if (!da && !de) return;
      e.preventDefault(); take();
      if (reduced) { S.azim += da * 0.1; S.elev = clamp(S.elev + de * 0.07, EMIN, EMAX); } else { va += da * 1.3; ve += de * 0.9; }
      kick();
    });
    watch(fig, function (on) { visible = on; if (on) { last = 0; kick(); } });
    S.size(); kick();
  })();

  // ---------- Why the name Manifold? The scroll position drives the drawing ----------
  (function () {
    var sec = document.getElementById("why"), stage = sec && sec.querySelector(".manifold-stage"), pin = sec && sec.querySelector(".story-pin");
    if (!stage || !pin) return;
    var steps = [].slice.call(sec.querySelectorAll(".story-step")), N = steps.length;
    if (N !== CAM.length) return;
    var root = document.documentElement;
    var S = Surface(stage);
    S.canvas.setAttribute("role", "img");
    S.canvas.setAttribute("aria-label", "Wire-grid drawing of a curved surface that illustrates the text beside it.");
    var dots = sec.querySelector(".story-dots"), marks = [];
    if (dots) steps.forEach(function () { var m = document.createElement("span"); dots.appendChild(m); marks.push(m); });
    // The height of the screen with the browser's bars showing. Unlike innerHeight it does
    // not change as they slide away, so the layout is not swapped in the middle of a scroll.
    var probe = document.createElement("div"); probe.className = "story-probe"; sec.appendChild(probe);
    var coarse = window.matchMedia ? window.matchMedia("(hover: none) and (pointer: coarse)") : null;

    var live = false, paged = false, pinned = false, p = N - 1, riseC = 1, active = -1, visible = false, running = false, last = 0, drawnP = -1, drawnRise = -1, fresh = true;
    // The step on show always follows where the page is scrolled to. Two things keep a
    // finger from running through several steps at once. While the block is pinned on a
    // touch screen a swipe does not scroll the page: it moves it straight to the next
    // step (turn). Any other touch scroll, or a jump from a link, is "held": the step on
    // show stays between lo and hi until the page rests, and the page is then put on it.
    var held = false, lo = 0, hi = N - 1, fingers = 0, lastY = -1, moved = 0, swipe = null;
    function camera() {
      var i = Math.min(N - 2, Math.floor(p)), f = p - i, a = CAM[i], b = CAM[i + 1];
      S.azim = mix(a.a, b.a, f);
      S.elev = mix(a.e, b.e, f); S.zoom = mix(a.z, b.z, f);
      S.focus = [mix(a.f[0], b.f[0], f), mix(a.f[1], b.f[1], f), mix(a.f[2], b.f[2], f)];
      S.p = p;
    }
    function show(i) {
      if (i === active) return; active = i;
      steps.forEach(function (s, k) { s.classList.toggle("is-active", k === i); s.classList.toggle("is-before", k < i); });
      marks.forEach(function (m, k) { m.classList.toggle("is-on", k === i); m.classList.toggle("is-past", k < i); });
    }
    function setPinned(on) { if (on !== pinned) { pinned = on; root.classList.toggle("story-pinned", on); } }
    function mode() { // pinned and scroll-driven when there is room and motion is welcome; otherwise a plain list beside the finished drawing
      var want = !reduced && (probe.offsetHeight || window.innerHeight) >= 560, touchy = want && !!coarse && coarse.matches;
      if (touchy !== paged) { paged = touchy; sec.classList.toggle("is-paged", paged); }
      if (want === live) return;
      live = want; sec.classList.toggle("is-live", live);
      held = false; fresh = true; swipe = null; setPinned(false);
      if (live) { p = 0; riseC = 0; active = -1; drawnP = -1; kick(); }
      else { p = N - 1; riseC = 1; active = -1; steps.forEach(function (s) { s.classList.remove("is-active", "is-before"); }); camera(); S.rise = 1; S.size(); }
    }
    function at(k) { var r = sec.getBoundingClientRect(); return window.pageYOffset + r.top + Math.max(1, r.height - pin.offsetHeight) * k / (N - 1); } // where the page sits for step k
    function jump(y) { // at once, whatever smooth scrolling the page asks for elsewhere
      try { window.scrollTo({ left: 0, top: y, behavior: "instant" }); }
      catch (e) { root.style.scrollBehavior = "auto"; window.scrollTo(0, y); root.style.scrollBehavior = ""; }
    }
    function frame(now) {
      running = false;
      if (!live) return;
      var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
      var r = sec.getBoundingClientRect(), ph = pin.offsetHeight, span = Math.max(1, r.height - ph);
      var raw = clamp(-r.top / span, 0, 1) * (N - 1), enter = clamp(1 - r.top / ph, 0, 1);
      var onPin = r.top <= 1 && r.bottom >= ph - 1, zoomed = !!window.visualViewport && window.visualViewport.scale > 1.01;
      setPinned(paged && onPin && !zoomed);
      var y = window.pageYOffset; if (y !== lastY) { lastY = y; moved = now; }
      if (held) {
        if (!fingers && now - moved > 160) { // the page has come to rest
          held = false;
          // If it ran on past the step on show, bring it back to that step. The block is pinned, so nothing on screen moves.
          if (onPin && active >= 0 && !zoomed && Math.abs(at(active) - y) > 2) { jump(at(active)); raw = active; }
          else if (!onPin) fresh = true;
        } else raw = clamp(raw, lo, hi);
      }
      show(Math.round(raw));
      // Each step holds for a while, then the drawing moves on to the next.
      var i = Math.min(N - 2, Math.floor(raw)), target = i + smooth(clamp((raw - i - 0.22) / 0.56, 0, 1));
      if (fresh) { p = target; fresh = false; } else p += (target - p) * (1 - Math.exp(-dt * 6.5));
      riseC += (smooth(clamp((enter - 0.3) / 0.6, 0, 1)) - riseC) * (1 - Math.exp(-dt * 6));
      if (Math.abs(p - drawnP) > 0.0004 || Math.abs(riseC - drawnRise) > 0.0004) { // nothing is drawn while the page is still
        drawnP = p; drawnRise = riseC;
        camera(); S.rise = riseC; S.draw();
      }
      if (visible) kick();
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
    function hold(a, b) { lo = clamp(a, 0, N - 1); hi = clamp(b, 0, N - 1); held = true; moved = window.performance.now(); kick(); }
    function touch(e) {
      fingers = e.touches ? e.touches.length : 0;
      if (!live) return;
      if (e.type !== "touchstart") { moved = window.performance.now(); return; }
      var r = sec.getBoundingClientRect(), ph = pin.offsetHeight;
      if (r.top > ph * 0.3) hold(0, 0);                      // on the way down into the lesson: it opens on its first step
      else if (r.bottom < ph * 0.7) hold(N - 1, N - 1);      // on the way back up into it: on its last
      else hold(active - 1, active + 1);
    }
    ["touchstart", "touchend", "touchcancel"].forEach(function (t) { window.addEventListener(t, touch, { passive: true }); });
    // A swipe while the block is pinned turns one step, whatever its length or speed. Past the
    // last step, or back before the first, it carries the page out of the lesson.
    function turn(dir) {
      var k = active + dir, next = sec.nextElementSibling;
      held = false;
      if (k >= 0 && k < N) jump(at(k));
      else if (k < 0) window.scrollTo({ left: 0, top: Math.max(0, at(0) - pin.offsetHeight * 0.72), behavior: "smooth" });
      else if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
      kick();
    }
    // The swipe is read from the touch itself. Its moves are cancelled, so the browser
    // neither scrolls nor keeps any momentum from it (left alone, Chrome would treat the
    // next tap as a tap to stop that momentum, and a link would need two taps).
    function begin(e) {
      var f = e.touches[0];
      swipe = live && pinned && e.touches.length === 1 ? { x: f.clientX, y: f.clientY, axis: 0, done: false } : null;
    }
    function drag(e) {
      if (!swipe) return;
      if (e.touches.length !== 1) { swipe = null; return; }
      var dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y, ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax + ay < 10) return;                     // a tap that trembles is still a tap, and is left alone
      if (!swipe.axis) swipe.axis = ay >= ax ? 1 : 2;
      if (swipe.axis === 2) return;                 // sideways is left to the browser: the row of links in the header scrolls that way on a phone
      if (e.cancelable) e.preventDefault();
      if (!swipe.done && ay >= 24) { swipe.done = true; turn(dy < 0 ? 1 : -1); } // one step to a swipe: the rest of this one changes nothing
    }
    function end() { swipe = null; }
    [sec, document.querySelector(".site-header")].forEach(function (el) {
      if (!el) return;
      el.addEventListener("touchstart", begin, { passive: true });
      el.addEventListener("touchmove", drag, { passive: false });
      el.addEventListener("touchend", end, { passive: true });
      el.addEventListener("touchcancel", end, { passive: true });
    });
    // A link that jumps to another section carries the page straight through the lesson, which keeps still meanwhile.
    document.addEventListener("click", function (e) {
      if (live && active >= 0 && e.target.closest && e.target.closest('a[href^="#"]')) { fingers = 0; hold(active, active); }
    });
    watch(sec, function (on) { visible = on; if (on) { last = 0; fresh = true; kick(); } }); // back in view: the drawing starts where it should be, without catching up
    // A step that takes keyboard focus (the last one holds a link) is scrolled to, so focus is never on something out of sight.
    sec.addEventListener("focusin", function (e) {
      var k = steps.indexOf(e.target.closest ? e.target.closest(".story-step") : null);
      if (live && k >= 0 && k !== active) window.scrollTo(0, at(k));
    });
    window.addEventListener("resize", mode);
    if (coarse && coarse.addEventListener) coarse.addEventListener("change", mode);
    camera(); S.size(); mode();
  })();
})();
