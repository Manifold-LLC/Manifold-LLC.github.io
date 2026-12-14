/* Manifold LLC - the hero drawing as a live model, with a four-step lesson. No dependencies. */
(function () {
  "use strict";
  var fig = document.getElementById("manifold");
  if (!fig || !window.HTMLCanvasElement) return;
  var stage = fig.querySelector(".manifold-stage");
  var img = stage && stage.querySelector("img");
  var caption = fig.querySelector("figcaption");
  if (!stage || !img || !caption) return;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ink = "#16181d", accent = "#1e3a5f", warn = "#8a3b1f", tint = "rgba(30,58,95,0.10)", paper = "#ffffff"; // the page colour behind the drawing, for label halos

  // The same surface as scripts/surface.py, so the still drawing and the live one agree.
  function z(u, v) { return 0.70 * Math.sin(1.15 * u) * Math.cos(0.85 * v) + 0.20 * Math.sin(2.1 * u + 0.7 * v) - 0.10 * u * v; }
  var U0 = -2.4, U1 = 2.4, V0 = -1.9, V1 = 1.9;
  var view = { elev: 1.12, azim: 0.50, zoom: 1, focus: null };
  var ZOOM = 2.6;
  // One camera per step: azimuth, elevation, zoom. The zoom centres on the highlighted sample, or on the stray point in step 4.
  var CAM = [
    { a: 0.50, e: 1.12, z: 1.0 },
    { a: 0.85, e: 1.00, z: 1.25 },
    { a: 0.70, e: 1.05, z: ZOOM },
    { a: 0.10, e: 0.48, z: 1.0 },
    { a: 0.00, e: 0.30, z: 1.1 },
    { a: 0.22, e: 0.70, z: 1.0 }
  ];
  function rot(x, y, zz) {
    var ca = Math.cos(view.azim), sa = Math.sin(view.azim);
    var x1 = x * ca - y * sa, y1 = x * sa + y * ca;
    var ce = Math.cos(view.elev), se = Math.sin(view.elev);
    return [x1, y1 * ce - zz * se, y1 * se + zz * ce]; // [screen x, depth, screen y]
  }

  var steps = [
    { label: "Why the name Manifold?", text: "A manifold is a mathematical term for a smooth surface of any dimension, and the idea is central to Artificial Intelligence. Press the arrow to find out why." },
    { label: "Data", text: "Real data lives on a manifold. Images, signals and text are high-dimensional, but real examples sit near a thin, curved surface inside that space. Modern AI is, in large part, the attempt to learn that manifold from samples." },
    { label: "Up close", text: "Up close, it looks flat. Move in on any sample and the surface is nearly a plane, so a model interpolates well between examples it has seen. Most demos live here." },
    { label: "Beyond the data", text: "The surface curves, but the model's flat approximation continues in a straight line. Beyond the training samples, the two diverge. The model can still produce confident predictions, even where it has little evidence to support them. This is extrapolation, and it is a critical source of operational risk." },
    { label: "Off the surface", text: "An input can fall near the training data without following the patterns the model learned. Sensor drift, pipeline changes, and corrupted imagery can push observations off the learned manifold, even when they appear familiar. The model may still respond confidently. Evaluating against unseen operational data and testing these failure modes reveals where its predictions become unreliable." },
    { label: "Why this matters", text: "It is easy, inside an AI program, to see only the flat patch you stand on. Seeing the curve takes someone who has experience seeing outside it. That is what Manifold does, as independent advisors or as the team doing the research and development.", link: { href: "#contact", label: "Start a conversation." } }
  ];
  var step = 0, fadeT = null;

  // Build the stage: canvas replaces the still image; buttons and a live caption follow it.
  var canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("tabindex", "0");
  canvas.setAttribute("aria-label", "Wire-grid drawing of a curved surface. Drag to turn it, or use shift with the left and right arrow keys and the up and down keys.");
  stage.appendChild(canvas);
  img.hidden = true; img.style.display = "none";
  // A hint above the drawing, until the visitor has turned it once.
  var hint = document.createElement("p");
  hint.className = "manifold-hint";
  hint.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9M13.5 8a5.5 5.5 0 0 1-9.4 3.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12.3 1.6v2.8H9.5M3.7 14.4v-2.8h2.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Grab the surface and turn it</span>';
  fig.insertBefore(hint, stage);
  var turned = false;
  function noteTurn() { if (turned) return; turned = true; hint.classList.add("is-done"); }
  var ctx = canvas.getContext("2d");

  // A stepper: previous and next arrows with the step name between them. Left and right keys step too.
  var nav = document.createElement("div");
  nav.className = "lesson";
  nav.setAttribute("aria-label", "A short lesson on the data manifold");
  function arrow(dir, label) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "lesson-arrow"; b.setAttribute("aria-label", label);
    b.innerHTML = dir < 0 ? "&larr;" : "&rarr;";
    b.addEventListener("click", function () { setStep(step + dir); });
    return b;
  }
  var prev = arrow(-1, "Previous step"), next = arrow(1, "Next step");
  var title = document.createElement("span"); title.className = "lesson-title";
  var num = document.createElement("span"); num.className = "n";
  var name = document.createElement("span");
  title.appendChild(num); title.appendChild(name);
  nav.appendChild(prev); nav.appendChild(title); nav.appendChild(next);
  caption.textContent = "";
  var text = document.createElement("p");
  text.className = "lesson-text";
  text.setAttribute("aria-live", "polite");
  caption.appendChild(nav); caption.appendChild(text);
  fig.addEventListener("keydown", function (e) {
    if (e.target === canvas && e.shiftKey) return; // shift plus arrows turns the surface, below
    if (e.key === "ArrowRight") { setStep(step + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { setStep(step - 1); e.preventDefault(); }
  });

  function setStep(i) {
    if (i < 0 || i >= steps.length) return;
    step = i;
    num.textContent = i ? ("0" + i + " / 0" + (steps.length - 1)) : "";
    name.textContent = steps[i].label;
    prev.disabled = i === 0; next.disabled = i === steps.length - 1;
    // Cross-fade the text under the arrows in step with the camera move.
    text.classList.add("is-fading");
    clearTimeout(fadeT);
    fadeT = setTimeout(function () {
      text.textContent = steps[i].text;
      if (steps[i].link) { var a = document.createElement("a"); a.href = steps[i].link.href; a.textContent = steps[i].link.label; text.appendChild(document.createTextNode(" ")); text.appendChild(a); }
      text.classList.remove("is-fading");
    }, reduced ? 0 : 200);
    var c = CAM[i];
    go(c.a, c.e, c.z, i === 4 ? [TOP[0], TOP[1], z(TOP[0], TOP[1]) + 0.45] : [P[0], P[1], z(P[0], P[1])]);
  }

  // Deterministic sample points on the surface.
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  // Samples cover only part of the surface (u up to SAMPLED_TO); the rest is where the model has no data.
  var SAMPLED_TO = 0.9;
  var samples = []; for (var k = 0; k < 48; k++) { var su = U0 + 0.3 + (SAMPLED_TO - U0 - 0.3) * rnd(), sv = V0 + 0.3 + (V1 - V0 - 0.6) * rnd(); samples.push([su, sv, z(su, sv)]); }
  var P = [0.35, -0.25]; // the sample we zoom in on
  var DU = 1.45, DV = 0.4;
  var FAR, TOP;
  function tangent(u, v, du, dv) { var h = 1e-3; var zu = (z(u + h, v) - z(u - h, v)) / (2 * h), zv = (z(u, v + h) - z(u, v - h)) / (2 * h); return [u + du, v + dv, z(u, v) + zu * du + zv * dv]; }

  FAR = tangent(P[0], P[1], DU, DV); TOP = [-0.55, 0.35, z(-0.55, 0.35) + 1.7]; // inside the sampled region, lifted off the sheet
  var W, H, sc, ox, oy, dpr;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = stage.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.round(W * 620 / 760);
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function proj(p) { var r = rot(p[0], p[1], p[2]); return [ox + r[0] * sc, oy - r[2] * sc, r[1]]; }

  function draw() {
    // Fit the rotated grid into the canvas on every frame.
    var lines = [], i, j, n = 44, nu = 22, nv = 15;
    for (i = 0; i <= nu; i++) { var u = U0 + (U1 - U0) * i / nu, L = []; for (j = 0; j <= n; j++) { var v = V0 + (V1 - V0) * j / n; L.push(rot(u, v, z(u, v))); } lines.push(L); }
    for (j = 0; j <= nv; j++) { var vv = V0 + (V1 - V0) * j / nv, M = []; for (i = 0; i <= n; i++) { var uu = U0 + (U1 - U0) * i / n; M.push(rot(uu, vv, z(uu, vv))); } lines.push(M); }
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9;
    lines.forEach(function (L) { L.forEach(function (p) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[2] < y0) y0 = p[2]; if (p[2] > y1) y1 = p[2]; if (p[1] < d0) d0 = p[1]; if (p[1] > d1) d1 = p[1]; }); });
    var extra = step === 3 ? [FAR, tangent(P[0], P[1], DU + 0.1, DV + 0.2), tangent(P[0], P[1], DU + 0.1, -DV - 0.2)] : step === 4 ? [TOP] : [];
    extra.forEach(function (q) { var r = rot(q[0], q[1], q[2]); if (r[0] < x0) x0 = r[0]; if (r[0] > x1) x1 = r[0]; if (r[2] < y0) y0 = r[2]; if (r[2] > y1) y1 = r[2]; });
    var fit = extra.length ? 0.84 : 0.92;
    sc = Math.min(W * fit / (x1 - x0), H * fit / (y1 - y0)); ox = W / 2 - (x0 + x1) / 2 * sc; oy = H / 2 + (y0 + y1) / 2 * sc;
    if (view.zoom > 1) { // zoom toward the highlighted sample, keeping it at the centre
      var fp = view.focus || [P[0], P[1], z(P[0], P[1])];
      var f = rot(fp[0], fp[1], fp[2]), t = Math.min(1, (view.zoom - 1) / (ZOOM - 1) * 1.6);
      var fx = ox + f[0] * sc, fy = oy - f[2] * sc;
      sc *= view.zoom; ox = fx + (ox - fx) * view.zoom; oy = fy + (oy - fy) * view.zoom;
      ox += (W / 2 - fx) * t; oy += (H / 2 - fy) * t;
    }
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    lines.map(function (L) { var d = 0; L.forEach(function (p) { d += p[1]; }); return { d: d / L.length, L: L }; })
      .sort(function (a, b) { return b.d - a.d; })
      .forEach(function (o) {
        var t = (o.d - d0) / (d1 - d0 + 1e-9);
        ctx.globalAlpha = 0.95 - 0.67 * t; ctx.lineWidth = 1.15 - 0.65 * t; ctx.strokeStyle = ink;
        ctx.beginPath(); o.L.forEach(function (p, k) { var X = ox + p[0] * sc, Y = oy - p[2] * sc; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
      });
    ctx.globalAlpha = 1;
    if (step >= 1) { ctx.globalAlpha = (step === 3 || step === 5) ? 0.35 : 1; samples.forEach(function (s) { dot(proj(s), 2.6, accent); }); ctx.globalAlpha = 1; }
    if (step === 2) { patch(0.32, 0.26); dot(proj([P[0], P[1], z(P[0], P[1])]), 4.5, accent); }
    if (step === 3) {
      patch(DU + 0.1, DV + 0.2);
      var far = FAR, truth = [far[0], far[1], z(far[0], far[1])];
      var p0 = proj([P[0], P[1], z(P[0], P[1])]);
      dashed(proj(far), proj(truth), warn);
      var pt = proj(truth), pf = proj(far);
      ctx.strokeStyle = accent; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(pf[0], pf[1]); ctx.stroke(); // the flat guess, carried out from the sample
      dot(pt, 8, paper); dot(pt, 5, ink);
      dot(pf, 9, paper); ring(pf, 5.5, warn); dot(pf, 2, warn);
      tag(pf, "what the model says", warn, -12); tag(pt, "what is true", ink, 0, true);
      dot(proj([P[0], P[1], z(P[0], P[1])]), 4.5, accent);
    }
    if (step === 4) {
      var top = TOP, base = [top[0], top[1], z(top[0], top[1])];
      var pp = proj(top), pb = proj(base); dashed(pp, pb, warn); dot(pb, 6, paper); dot(pb, 3, ink); dot(pp, 9, paper); ring(pp, 6, warn); dot(pp, 2, warn); tag(pp, "not on the surface", warn, -12);
    }
    if (step === 5) {
      // The whole picture at once: where the data ends, the guess beyond it, and the input off the surface.
      edge();
      var far5 = FAR, truth5 = [far5[0], far5[1], z(far5[0], far5[1])], pt5 = proj(truth5), pf5 = proj(far5), p05 = proj([P[0], P[1], z(P[0], P[1])]);
      ctx.strokeStyle = accent; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(p05[0], p05[1]); ctx.lineTo(pf5[0], pf5[1]); ctx.stroke();
      dashed(pf5, pt5, warn); dot(pt5, 6, paper); dot(pt5, 3.5, ink); dot(pf5, 8, paper); ring(pf5, 5, warn); dot(pf5, 1.8, warn);
      var top5 = proj(TOP), base5 = proj([TOP[0], TOP[1], z(TOP[0], TOP[1])]);
      dashed(top5, base5, warn); dot(base5, 5, paper); dot(base5, 2.6, ink); dot(top5, 8, paper); ring(top5, 5, warn); dot(top5, 1.8, warn);
      dot(p05, 7, paper); ring(p05, 4.5, accent); dot(p05, 2.2, accent);
    }
    canvas.setAttribute("aria-label", "Wire-grid drawing of a curved surface. " + steps[step].text);
  }
  function edge() {
    var u0 = U0 + 0.3, u1 = SAMPLED_TO, v0 = V0 + 0.3, v1 = V1 - 0.3, pts = [], k;
    for (k = 0; k <= 24; k++) pts.push([u0 + (u1 - u0) * k / 24, v0]);
    for (k = 0; k <= 24; k++) pts.push([u1, v0 + (v1 - v0) * k / 24]);
    for (k = 0; k <= 24; k++) pts.push([u1 - (u1 - u0) * k / 24, v1]);
    for (k = 0; k <= 24; k++) pts.push([u0, v1 - (v1 - v0) * k / 24]);
    ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]); ctx.beginPath();
    pts.forEach(function (q, i) { var r = proj([q[0], q[1], z(q[0], q[1]) + 0.02]); if (i) ctx.lineTo(r[0], r[1]); else ctx.moveTo(r[0], r[1]); });
    ctx.closePath(); ctx.stroke(); ctx.restore();
    var lab = proj([u1 + 0.1, v0 + 0.05, z(u1 + 0.1, v0 + 0.05)]); tag(lab, "where the data ends", accent, 18);
  }
  function dot(p, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.2832); ctx.fill(); }
  function ring(p, r, c) { ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.2832); ctx.stroke(); }
  function dashed(a, b, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
  function tag(p, s, c, dy, below) {
    ctx.font = "500 11px 'IBM Plex Mono', ui-monospace, monospace"; ctx.fillStyle = c;
    var w = ctx.measureText(s).width, left = p[0] + 10 + w > W - 4;
    var y = p[1] + (dy || -8); if (y < 14) y = p[1] + 18;
    var x = left ? p[0] - 12 : p[0] + 12;
    if (below) { // centred under the point, kept inside the canvas
      x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, p[0])); y = p[1] + 22;
      ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.strokeStyle = paper; ctx.lineWidth = 4; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); ctx.textAlign = "left"; return;
    }
    ctx.textAlign = left ? "right" : "left";
    ctx.lineJoin = "round"; ctx.strokeStyle = paper; ctx.lineWidth = 4; ctx.strokeText(s, x, y); // a paper-coloured halo so the label reads over the grid
    ctx.fillText(s, x, y); ctx.textAlign = "left";
  }
  function patch(du, dv) {
    var c = [tangent(P[0], P[1], -0.3, -dv), tangent(P[0], P[1], du, -dv), tangent(P[0], P[1], du, dv), tangent(P[0], P[1], -0.3, dv)].map(proj);
    ctx.fillStyle = tint; ctx.strokeStyle = accent; ctx.lineWidth = 1;
    ctx.beginPath(); c.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Turning: pointer drag, arrow keys, and short animated moves between steps.
  var drag = null, anim = null;
  canvas.style.touchAction = "none";
  canvas.addEventListener("pointerdown", function (e) { stopAnim(); drag = { x: e.clientX, y: e.clientY, a: view.azim, el: view.elev }; canvas.setPointerCapture(e.pointerId); canvas.classList.add("is-dragging"); });
  canvas.addEventListener("pointermove", function (e) { if (!drag) return; noteTurn(); view.azim = drag.a + (e.clientX - drag.x) * 0.008; view.elev = clamp(drag.el + (e.clientY - drag.y) * 0.006); draw(); });
  function end() { drag = null; canvas.classList.remove("is-dragging"); }
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("keydown", function (e) {
    var k = e.key;
    if (k === "ArrowUp") view.elev = clamp(view.elev - 0.06); else if (k === "ArrowDown") view.elev = clamp(view.elev + 0.06);
    else if (e.shiftKey && k === "ArrowLeft") view.azim -= 0.08; else if (e.shiftKey && k === "ArrowRight") view.azim += 0.08; else return;
    stopAnim(); e.preventDefault(); e.stopPropagation(); noteTurn(); draw();
  });
  function clamp(x) { return Math.max(0.25, Math.min(1.5, x)); }
  function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
  function go(a, el, zm, focus) {
    stopAnim();
    if (focus) view.focus = focus;
    if (reduced) { view.azim = a; view.elev = clamp(el); view.zoom = zm; draw(); return; }
    // Take the shortest way round, so the surface never spins however far it has been dragged.
    var TAU = Math.PI * 2; a = view.azim + ((((a - view.azim) % TAU) + TAU * 1.5) % TAU - Math.PI);
    var a0 = view.azim, e0 = view.elev, z0 = view.zoom, t0 = null;
    function frame(ts) { if (!t0) t0 = ts; var t = Math.min(1, (ts - t0) / 1100), s = t * t * (3 - 2 * t); view.azim = a0 + (a - a0) * s; view.elev = clamp(e0 + (el - e0) * s); view.zoom = z0 + (zm - z0) * s; draw(); if (t < 1) anim = requestAnimationFrame(frame); }
    anim = requestAnimationFrame(frame);
  }

  window.addEventListener("resize", size);
  size(); setStep(0);
})();
