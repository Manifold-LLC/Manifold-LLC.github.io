/* Manifold LLC - a small moving drawing for each piece of work in "Selected work".
   Each is an illustration of the idea, drawn from code in the site's own line and
   colours; none of it is data from the work itself. A drawing runs only while it is
   on screen, and with reduced motion it is a single still frame. No dependencies. */
(function () {
  "use strict";
  if (!window.HTMLCanvasElement || !window.requestAnimationFrame) return;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INK = "#142133", BLUE = "#1d4b8b", WARN = "#a8481f", GREY = "#868e9b", LINE = "#c3c8d1", FAINT = "#e7eaef", PAPER = "#ffffff";
  var W = 320, H = 180, FS = 10.5; // every drawing is laid out on a 320 by 180 sheet and scaled to its frame

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ph(t, a, b) { return cl((t - a) / (b - a)); }      // 0 before a, 1 after b
  function ez(x) { return x * x * (3 - 2 * x); }
  function mix(a, b, f) { return a + (b - a) * f; }
  function tint(a) { return "rgba(29,75,139," + a + ")"; }
  function quad(a, b, c, f) { var g = 1 - f; return [g * g * a[0] + 2 * g * f * b[0] + f * f * c[0], g * g * a[1] + 2 * g * f * b[1] + f * f * c[1]]; }
  function line(c, pts, col, lw, f, dash) { // a polyline, drawn as far as fraction f of its length
    f = f === undefined ? 1 : f; if (f <= 0) return;
    var i, len = 0, seg = [];
    for (i = 1; i < pts.length; i++) { seg.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); len += seg[i - 1]; }
    var left = len * f;
    c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = "round"; c.lineCap = "round"; if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length && left > 0; i++) {
      var g = Math.min(1, left / seg[i - 1]);
      c.lineTo(mix(pts[i - 1][0], pts[i][0], g), mix(pts[i - 1][1], pts[i][1], g)); left -= seg[i - 1];
    }
    c.stroke(); c.restore();
  }
  function curve(a, b, c2, n) { var out = [], i; for (i = 0; i <= n; i++) out.push(quad(a, b, c2, i / n)); return out; }
  function dot(c, x, y, r, col) { if (r <= 0) return; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  function ring(c, x, y, r, col, lw) { if (r <= 0) return; c.strokeStyle = col; c.lineWidth = lw || 1.2; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); }
  function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function diamond(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); }
  function label(c, s, x, y, col, align, a) { // a word with a halo in the paper colour, so it reads over lines
    if (a !== undefined && a <= 0) return;
    c.save(); if (a !== undefined) c.globalAlpha *= a;
    c.font = "600 " + c.fs + "px 'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif"; c.textAlign = align || "left"; c.textBaseline = "middle";
    c.lineJoin = "round"; c.lineWidth = 3.2; c.strokeStyle = PAPER; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore();
  }
  function out(t) { return 1 - ez(ph(t, 0.94, 1)); } // everything that moves fades before the loop restarts

  var ART = {};

  // A ship reports its position, then stops. A satellite pass later sees several
  // unidentified ships; one of them is linked back to the track.
  ART.dark = { T: 12, still: 0.9, draw: function (c, t) {
    var a = out(t), i;
    c.fillStyle = FAINT; c.strokeStyle = LINE; c.lineWidth = 1; // a coast
    c.beginPath(); c.moveTo(196, 0); c.quadraticCurveTo(214, 26, 252, 30); c.quadraticCurveTo(290, 36, 320, 62); c.lineTo(320, 0); c.closePath(); c.fill(); c.stroke();
    var other = curve([24, 158], [120, 172], [214, 150], 14), k = Math.floor(ph(t, 0, 0.9) * 14); // a ship that keeps reporting
    for (i = 0; i <= k; i++) dot(c, other[i][0], other[i][1], 1.3, LINE);
    c.globalAlpha = a;
    var track = curve([26, 124], [92, 122], [146, 90], 9), last = track[9], shown = Math.floor(ph(t, 0.02, 0.22) * 9.99);
    line(c, track, tint(0.35), 1, ph(t, 0.02, 0.22));
    for (i = 0; i <= shown; i++) dot(c, track[i][0], track[i][1], 2.3, BLUE);
    var off = ph(t, 0.23, 0.3);
    if (off > 0) { ring(c, last[0], last[1], 3 + 5 * ez(off), WARN, 1.3); label(c, "AIS off", last[0] - 14, last[1] - 16, WARN, "center", off); }
    var fan = ez(ph(t, 0.3, 0.52)), R = 128 * fan, dir = -0.42, half = 0.62; // where it could be by now
    if (fan > 0) {
      c.save(); c.beginPath(); c.moveTo(last[0], last[1]); c.arc(last[0], last[1], R, dir - half, dir + half); c.closePath();
      c.fillStyle = tint(0.06); c.fill(); c.setLineDash([3, 3]); c.strokeStyle = GREY; c.lineWidth = 1; c.stroke(); c.restore();
    }
    var sweep = ph(t, 0.46, 0.66), sx = mix(-70, 360, sweep), seen = [[204, 66], [238, 82], [230, 106], [276, 144]], hit = 1; // the pass, and what it sees
    if (sweep > 0 && sweep < 1) {
      c.save(); c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + 62, 0); c.lineTo(sx + 30, H); c.lineTo(sx - 32, H); c.closePath();
      c.fillStyle = tint(0.09); c.fill(); c.restore();
      line(c, [[sx + 62, 0], [sx + 30, H]], tint(0.45), 1);
    }
    var pick = ez(ph(t, 0.78, 0.86)), cand = ph(t, 0.67, 0.76);
    for (i = 0; i < 3; i++) if (i !== hit) line(c, [last, seen[i]], GREY, 1, ez(cand) * (1 - pick * 0.999), [2, 3]);
    line(c, [last, seen[hit]], pick > 0 ? BLUE : GREY, pick > 0 ? 1.6 : 1, ez(cand), pick > 0 ? null : [2, 3]);
    for (i = 0; i < seen.length; i++) {
      var s = seen[i], lead = sx + 62 - (s[1] / H) * 32, on = sweep >= 1 ? 1 : ph(lead - s[0], 0, 14);
      if (on <= 0) continue;
      diamond(c, s[0], s[1], 4.4 * ez(on));
      if (i === hit && pick > 0) { c.fillStyle = BLUE; c.fill(); } else { c.fillStyle = PAPER; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); }
    }
    label(c, "re-found", seen[hit][0] + 9, seen[hit][1] + 1, BLUE, "left", pick);
    c.globalAlpha = 1;
  } };

  // A track up to now, then the forecast: a probability over the cells of a map that
  // moves on, spreads and splits with the time ahead. The vessel then goes where it goes.
  ART.forecast = { T: 11, still: 0.9, draw: function (c, t) {
    var a = out(t), i, j, S = 20, now = [104, 118];
    c.strokeStyle = FAINT; c.lineWidth = 1; c.beginPath();
    for (i = 1; i < W / S; i++) { c.moveTo(i * S, 0); c.lineTo(i * S, H); }
    for (j = 1; j < H / S; j++) { c.moveTo(0, j * S); c.lineTo(W, j * S); }
    c.stroke();
    c.globalAlpha = a;
    var h = ez(ph(t, 0.24, 0.62));
    if (h > 0) {
      var A = quad(now, [190, 104], [282, 78], h), B = quad(now, [164, 96], [204, 26], h), s = 7 + 25 * h, amp = 0.62 * Math.pow(7 / s, 0.55);
      for (i = 0; i < W / S; i++) for (j = 0; j < H / S; j++) {
        var x = i * S + S / 2, y = j * S + S / 2;
        var d = 0.6 * Math.exp(-((x - A[0]) * (x - A[0]) + (y - A[1]) * (y - A[1])) / (2 * s * s)) + 0.4 * Math.exp(-((x - B[0]) * (x - B[0]) + (y - B[1]) * (y - B[1])) / (2 * s * s * 0.8));
        var al = Math.min(0.7, d * amp * 1.9) * ez(ph(h, 0, 0.12));
        if (al > 0.02) { c.fillStyle = tint(al.toFixed(3)); c.fillRect(i * S + 0.75, j * S + 0.75, S - 1.5, S - 1.5); }
      }
    }
    var past = curve([-8, 160], [52, 150], now, 8), n = Math.floor(ph(t, 0.02, 0.2) * 8.99);
    line(c, past, INK, 1.2, ph(t, 0.02, 0.2));
    for (i = 0; i <= n; i++) dot(c, past[i][0], past[i][1], 2.2, BLUE);
    var went = ph(t, 0.66, 0.86), ahead = curve(now, [190, 104], [282, 78], 8), m = Math.floor(went * 8.99); // what it then did
    if (went > 0) { line(c, ahead, INK, 1.2, went); for (i = 1; i <= m; i++) dot(c, ahead[i][0], ahead[i][1], 2.2, INK); }
    var here = ph(t, 0.2, 0.26);
    if (here > 0) { ring(c, now[0], now[1], 5.5, BLUE, 1.3); label(c, "now", now[0] - 2, now[1] + 15, INK, "center", here); }
    label(c, "forecast", 214, 132, BLUE, "left", ph(t, 0.4, 0.5));
    c.globalAlpha = 1;
  } };

  // Documents, a question and an answer drawn from marked passages, all inside one boundary.
  ART.enclave = { T: 11, still: 0.9, draw: function (c, t) {
    var a = out(t), i;
    c.save(); c.setLineDash([3, 3]); c.strokeStyle = GREY; c.lineWidth = 1; box(c, 10, 14, 300, 154, 10); c.stroke(); c.restore();
    label(c, "controlled network", 24, 14, GREY, "left");
    c.strokeStyle = LINE; c.lineWidth = 1; c.fillStyle = PAPER; // three documents, the front one readable
    for (i = 2; i >= 0; i--) { box(c, 32 + i * 7, 46 - i * 6, 76, 104, 3); c.fill(); c.strokeStyle = i ? LINE : GREY; c.stroke(); }
    var rows = [52, 40, 58, 50, 56, 34, 54, 46, 30], marked = { 2: 1, 3: 1, 6: 1 }, found = ph(t, 0.18, 0.36);
    line(c, [[56, 56], [84, 56]], GREY, 2.2);
    c.globalAlpha = a;
    for (i = 0; i < rows.length; i++) {
      var y = 68 + i * 8.4, on = marked[i] ? ez(ph(found, (i - 2) * 0.12, (i - 2) * 0.12 + 0.4)) : 0;
      if (on > 0) { c.fillStyle = tint(0.14 * on); c.fillRect(38, y - 3.6, 64, 7.2); }
      line(c, [[42, y], [42 + rows[i], y]], on > 0.5 ? BLUE : LINE, 1.7);
    }
    var ask = ph(t, 0.03, 0.15); // the question
    if (ask > 0) {
      c.save(); c.globalAlpha *= ez(ph(ask, 0, 0.3)); c.fillStyle = FAINT; box(c, 196, 34, 96, 26, 6); c.fill(); c.restore();
      line(c, [[206, 43], [280, 43]], INK, 1.7, ph(ask, 0.2, 0.7)); line(c, [[206, 51], [252, 51]], INK, 1.7, ph(ask, 0.6, 1));
    }
    var link = ez(ph(t, 0.36, 0.5)); // passages to answer
    line(c, curve([104, 89], [136, 86], [164, 94], 12), tint(0.6), 1.2, link);
    line(c, curve([104, 118.4], [136, 124], [164, 116], 12), tint(0.6), 1.2, link);
    var ans = [118, 104, 122, 96, 70], w = ph(t, 0.48, 0.8);
    for (i = 0; i < ans.length; i++) {
      var f = ph(w, i * 0.19, i * 0.19 + 0.24), ay = 82 + i * 11;
      line(c, [[170, ay], [170 + ans[i], ay]], INK, 1.7, f);
      if ((i === 1 || i === 3) && f >= 1) dot(c, 170 + ans[i] + 7, ay, 2.4, BLUE); // where it cites
    }
    c.globalAlpha = 1;
  } };

  // One overhead scene read for one thing after another, then for all of them at once.
  ART.tasks = { T: 13, still: 0.88, draw: function (c, t) {
    var a = out(t), i;
    var river = curve([-10, 34], [150, 46], [330, 150], 24), roadA = curve([-6, 132], [150, 126], [326, 88], 16), roadB = [[92, 186], [128, 96], [150, -6]];
    var fields = [[[188, 12], [246, 6], [258, 40], [200, 48]], [[262, 10], [312, 14], [308, 52], [270, 44]], [[16, 62], [62, 66], [56, 104], [10, 100]]];
    var blds = [[150, 136, 12, 8], [168, 132, 9, 9], [182, 130, 14, 7], [158, 150, 10, 10], [176, 146, 8, 8], [192, 142, 12, 9], [206, 126, 9, 8], [222, 122, 12, 8], [214, 138, 10, 9], [236, 132, 9, 9],
      [40, 140, 10, 8], [56, 138, 9, 9], [44, 154, 12, 8], [64, 152, 9, 8], [118, 144, 9, 9], [70, 112, 10, 8], [88, 108, 9, 9], [104, 84, 9, 8], [116, 78, 10, 8], [106, 98, 9, 9], [254, 148, 12, 9], [272, 142, 10, 9]];
    var b = ph(t, 0.05, 0.3), r = ph(t, 0.33, 0.58), wt = ph(t, 0.61, 0.82), all = ph(t, 0.82, 0.86);
    function hold(x) { return all > 0 ? 1 : ez(ph(x, 0, 0.14)) * (1 - ez(ph(x, 0.86, 1))); } // each lights up for its turn, then all stay lit
    var hb = hold(b), hr = hold(r), hw = hold(wt);
    c.lineJoin = "round";
    for (i = 0; i < fields.length; i++) { c.beginPath(); fields[i].forEach(function (q, k) { if (k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.strokeStyle = FAINT; c.lineWidth = 1.2; c.stroke(); }
    c.globalAlpha = 1;
    line(c, river, LINE, 15); line(c, river, PAPER, 13);
    if (hw > 0) { c.save(); c.globalAlpha = a * hw; line(c, river, BLUE, 15); line(c, river, PAPER, 13); line(c, river, tint(0.2), 13, all > 0 ? 1 : ph(wt, 0, 0.5)); c.restore(); }
    line(c, roadA, PAPER, 5); line(c, roadB, PAPER, 5); line(c, roadA, LINE, 1.6); line(c, roadB, LINE, 1.6);
    if (hr > 0) { c.save(); c.globalAlpha = a * hr; line(c, roadA, BLUE, 2.2, all > 0 ? 1 : ph(r, 0, 0.5)); line(c, roadB, BLUE, 2.2, all > 0 ? 1 : ph(r, 0.25, 0.7)); c.restore(); }
    for (i = 0; i < blds.length; i++) {
      var q = blds[i], on = all > 0 ? 1 : hb * ez(ph(b, i * 0.016, i * 0.016 + 0.12));
      c.fillStyle = PAPER; c.fillRect(q[0], q[1], q[2], q[3]);
      if (on > 0) { c.save(); c.globalAlpha = a * on; c.fillStyle = tint(0.2); c.fillRect(q[0], q[1], q[2], q[3]); c.restore(); }
      c.strokeStyle = LINE; c.lineWidth = 1.1; c.strokeRect(q[0], q[1], q[2], q[3]);
      if (on > 0) { c.save(); c.globalAlpha = a * on; c.strokeStyle = BLUE; c.lineWidth = 1.3; c.strokeRect(q[0], q[1], q[2], q[3]); c.restore(); }
    }
    c.globalAlpha = a;
    label(c, "buildings", 14, 16, INK, "left", all > 0 ? 0 : hb); label(c, "roads", 14, 16, INK, "left", all > 0 ? 0 : hr); label(c, "water", 14, 16, INK, "left", all > 0 ? 0 : hw);
    label(c, "one model", 14, 16, INK, "left", ez(ph(t, 0.84, 0.88)));
    c.globalAlpha = 1;
  } };

  // Competing proposals scored against the same factors, one after another; one stands out.
  ART.review = { T: 11, still: 0.9, draw: function (c, t) {
    var a = out(t), i, j, rows = ["Technical", "Past performance", "Schedule", "Cost"], cols = [176, 226, 276], ys = [62, 90, 118, 146];
    var mark = [[2, 1, 0, 1], [2, 2, 1, 2], [1, 0, 2, 0]], best = 1; // 2 strong, 1 partial, 0 weak
    c.strokeStyle = FAINT; c.lineWidth = 1; c.beginPath();
    for (i = 0; i < 4; i++) { c.moveTo(22, ys[i] - 14); c.lineTo(302, ys[i] - 14); }
    c.moveTo(22, ys[3] + 14); c.lineTo(302, ys[3] + 14); c.stroke();
    for (i = 0; i < 4; i++) label(c, rows[i], 24, ys[i], GREY, "left");
    c.globalAlpha = a;
    var chosen = ez(ph(t, 0.7, 0.8));
    if (chosen > 0) { c.save(); c.globalAlpha *= chosen; c.fillStyle = tint(0.08); box(c, cols[best] - 21, 14, 42, 152, 8); c.fill(); c.strokeStyle = BLUE; c.lineWidth = 1.4; c.stroke(); c.restore(); }
    for (j = 0; j < 3; j++) {
      var open = ez(ph(t, 0.03 + j * 0.2, 0.09 + j * 0.2)), x = cols[j], col = j === best && chosen > 0.5 ? BLUE : INK;
      if (open > 0) { // the proposal
        c.save(); c.globalAlpha *= open; c.fillStyle = PAPER; c.strokeStyle = col; c.lineWidth = 1.2; box(c, x - 7, 22, 14, 18, 2); c.fill(); c.stroke();
        line(c, [[x - 3.5, 28], [x + 3.5, 28]], col, 1.1); line(c, [[x - 3.5, 32], [x + 3.5, 32]], col, 1.1); line(c, [[x - 3.5, 36], [x + 1, 36]], col, 1.1); c.restore();
      }
      for (i = 0; i < 4; i++) {
        var p = ez(ph(t, 0.08 + j * 0.2 + i * 0.035, 0.12 + j * 0.2 + i * 0.035)), v = mark[j][i];
        if (p <= 0) continue;
        if (v === 2) dot(c, x, ys[i], 5 * p, col);
        else { c.fillStyle = PAPER; c.beginPath(); c.arc(x, ys[i], 4.4 * p, 0, 6.2832); c.fill(); ring(c, x, ys[i], 4.4 * p, v ? col : GREY, 1.4); if (v) dot(c, x, ys[i], 1.9 * p, col); }
      }
    }
    c.globalAlpha = 1;
  } };

  function mount(el) {
    var art = ART[el.getAttribute("data-art")];
    if (!art || el.querySelector("canvas")) return;
    var canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    if (!c) return;
    canvas.setAttribute("aria-hidden", "true"); el.appendChild(canvas);
    var k = 1, dpr = 1, start = 0, visible = false, running = false;
    function size() {
      var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2); k = Math.min(w / W, h / H);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      paint(reduced ? art.still : last);
    }
    var last = art.still;
    function paint(t) {
      last = t;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
      c.translate((el.clientWidth - W * k) / 2, (el.clientHeight - H * k) / 2); c.scale(k, k);
      c.fs = k < 1.1 ? 11.5 / k : Math.max(6.8, Math.min(FS, 13 / k)); c.globalAlpha = 1; // words stay between about 11.5 and 13 px on screen
      art.draw(c, t);
    }
    function frame(now) {
      running = false;
      if (!visible) return;
      if (!start) start = now;
      paint(((now - start) / 1000 % art.T) / art.T);
      running = true; requestAnimationFrame(frame);
    }
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(el); else window.addEventListener("resize", size);
    size();
    if (reduced || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (en) {
      if (!el.isConnected) { io.disconnect(); if (ro) ro.disconnect(); visible = false; return; } // its sheet was rebuilt
      visible = en[en.length - 1].isIntersecting;
      if (visible && !running) { running = true; requestAnimationFrame(frame); }
    }, { threshold: 0.15 });
    io.observe(el);
  }
  window.manifoldArt = mount; // site.js gives the case-note sheet its own copy
  [].forEach.call(document.querySelectorAll(".work-art[data-art]"), mount);
})();
