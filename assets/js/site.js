/* Manifold LLC - site script. No dependencies. */
(function () {
  "use strict";

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  // In-page links scroll to their section without putting a hash in the address bar,
  // so a refresh returns to the top instead of the last section visited.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  var root = document.documentElement;
  var motion = !reducedMotion && "IntersectionObserver" in window;

  // Sections fade up as they come into view, one item after another (see "Things that
  // arrive" in site.css). Groups already on screen are shown at once, in the same frame,
  // so nothing that was visible blinks out. No JavaScript or reduced motion: no effect.
  if (motion) {
    var groups = [].slice.call(document.querySelectorAll("[data-reveal]"));
    var vh0 = window.innerHeight || root.clientHeight;
    groups.forEach(function (g) { if (g.getBoundingClientRect().top < vh0 * 0.92) g.classList.add("in"); });
    root.classList.add("rv");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    groups.forEach(function (g) { if (!g.classList.contains("in")) io.observe(g); });
  }

  // A statement fills in word by word as it is read. The words are wrapped here, so
  // without JavaScript, or with reduced motion, it is ordinary text.
  var statements = !motion ? [] : [].slice.call(document.querySelectorAll("[data-words]")).map(function (el) {
    var words = [];
    [].forEach.call(el.querySelectorAll("p"), function (p) {
      var parts = p.textContent.split(/\s+/).filter(Boolean);
      p.textContent = "";
      parts.forEach(function (w, i) {
        var span = document.createElement("span");
        span.className = "w"; span.textContent = w;
        p.appendChild(span);
        if (i < parts.length - 1) p.appendChild(document.createTextNode(" "));
        words.push(span);
      });
    });
    el.classList.add("is-split");
    return { el: el, words: words, shown: 0 };
  });

  // Things that follow the scroll position: the header's colours over a dark band, the
  // marker under the current section's link, dark bands widening to the full width as
  // they arrive, and the statements above.
  var header = document.querySelector(".site-header"), nav = document.querySelector(".site-nav");
  var darks = [].slice.call(document.querySelectorAll("[data-dark]"));
  var bands = motion ? [].slice.call(document.querySelectorAll("[data-expand]")) : [];
  var links = nav ? [].slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var marker = null, current = -2, onDark = null, ticking = false;
  if (nav && links.length) {
    marker = document.createElement("span");
    marker.className = "nav-ind"; marker.setAttribute("aria-hidden", "true");
    nav.appendChild(marker);
  }
  function place(i) {
    links.forEach(function (a, k) { if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (!marker) return;
    if (i < 0) { marker.classList.remove("is-on"); return; }
    var a = links[i], to = "translate(" + a.offsetLeft + "px," + (a.offsetTop + a.offsetHeight) + "px) scaleX(" + (a.offsetWidth / 100) + ")";
    if (!marker.classList.contains("is-on")) { marker.style.transition = "none"; marker.style.transform = to; void marker.offsetWidth; marker.style.transition = ""; }
    marker.style.transform = to; // moved with a transform, which the browser can do without laying the page out again
    marker.classList.add("is-on");
    if (nav.scrollWidth > nav.clientWidth + 1) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
  }
  function follow() {
    ticking = false;
    var vh = window.innerHeight || root.clientHeight, hh = header ? header.offsetHeight : 0;
    var dark = darks.some(function (el) { var r = el.getBoundingClientRect(); return r.top <= hh * 0.5 && r.bottom > hh * 0.5; });
    if (header && dark !== onDark) {
      // Switch every colour in the header in one frame; a staggered fade here looks like a glitch.
      onDark = dark;
      header.classList.add("is-switching"); header.classList.toggle("on-dark", dark);
      requestAnimationFrame(function () { requestAnimationFrame(function () { header.classList.remove("is-switching"); }); });
    }
    var cur = -1;
    targets.forEach(function (t, k) { if (t && t.getBoundingClientRect().top <= vh * 0.4) cur = k; });
    if (cur !== current) { current = cur; place(cur); }
    bands.forEach(function (el) {
      var r = el.getBoundingClientRect(), e = clamp((vh - r.top) / (vh * 0.85), 0, 1);
      if (e < 1 && r.bottom > 0) { el.style.setProperty("--enter", e.toFixed(4)); el.classList.add("is-entering"); }
      else if (el.classList.contains("is-entering")) { el.classList.remove("is-entering"); el.style.removeProperty("--enter"); }
    });
    statements.forEach(function (st) {
      var r = st.el.getBoundingClientRect(), n = Math.round(clamp((vh * 0.86 - r.top) / (r.height + vh * 0.34), 0, 1) * st.words.length);
      if (n === st.shown) return;
      st.words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
      st.shown = n;
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(follow); } }
  function measure() { if (header) root.style.setProperty("--header-h", header.offsetHeight + "px"); current = -2; request(); }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", measure);
  measure(); follow();

  // Panels that open do so at a steady pace instead of snapping. The browser cannot
  // animate to "height: auto" on its own everywhere yet, so the two heights are measured.
  [].forEach.call(document.querySelectorAll("details.cap, details.person-more"), function (d) {
    var summary = d.querySelector("summary"), anim = null;
    if (!summary || !d.animate) return;
    summary.addEventListener("click", function (e) {
      if (reducedMotion) return;
      e.preventDefault();
      var opening = !d.open || d.classList.contains("is-closing"), from = d.offsetHeight, to;
      if (anim) anim.cancel();
      if (opening) { d.open = true; to = d.offsetHeight; }
      else { d.open = false; to = d.offsetHeight; d.open = true; }
      d.classList.toggle("is-closing", !opening);
      d.classList.add("is-moving");
      anim = d.animate({ height: [from + "px", to + "px"] }, { duration: 320, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
      anim.onfinish = function () { anim = null; if (!opening) d.open = false; d.classList.remove("is-closing", "is-moving"); };
    });
  });

  // Case notes open in a sheet over the page. Without JavaScript, or in a browser with
  // no <dialog>, each one opens in place inside its card.
  var cards = [].slice.call(document.querySelectorAll(".work"));
  if (cards.length && window.HTMLDialogElement) {
    var sheet = document.createElement("dialog"), closing = null;
    sheet.className = "casenote"; sheet.setAttribute("aria-labelledby", "casenote-title");
    sheet.innerHTML = '<button class="casenote-close" type="button" aria-label="Close"></button><div class="casenote-body"></div>';
    document.body.appendChild(sheet);
    var sheetBody = sheet.querySelector(".casenote-body");
    var openSheet = function (card) {
      if (sheet.open) return;
      sheetBody.textContent = "";
      var title = document.createElement("h2");
      title.id = "casenote-title"; title.textContent = card.querySelector("h3").textContent;
      [card.querySelector(".eyebrow"), title, card.querySelector(".work-sum"), card.querySelector(".work-links"), card.querySelector(".work-more dl")].forEach(function (part) {
        if (part) sheetBody.appendChild(part === title ? part : part.cloneNode(true));
      });
      var bar = window.innerWidth - root.clientWidth; // keep the page from shifting when its scrollbar goes
      if (bar > 0) document.body.style.paddingRight = bar + "px";
      root.classList.add("has-casenote");
      sheet.classList.remove("is-closing");
      sheet.showModal(); sheet.scrollTop = 0;
    };
    var closeSheet = function () {
      if (!sheet.open || closing) return;
      if (reducedMotion) { sheet.close(); return; }
      sheet.classList.add("is-closing");
      closing = setTimeout(function () { closing = null; sheet.close(); sheet.classList.remove("is-closing"); }, 160);
    };
    sheet.addEventListener("close", function () { root.classList.remove("has-casenote"); document.body.style.paddingRight = ""; });
    sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeSheet(); });
    sheet.addEventListener("click", function (e) { // a click on the dimmed page behind the sheet
      var r = sheet.getBoundingClientRect();
      if (e.target === sheet && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeSheet();
    });
    sheet.querySelector(".casenote-close").addEventListener("click", closeSheet);
    cards.forEach(function (card) {
      var summary = card.querySelector(".work-more summary");
      if (!summary) return;
      card.classList.add("is-openable");
      summary.addEventListener("click", function (e) { e.preventDefault(); openSheet(card); });
      card.addEventListener("click", function (e) { if (!e.target.closest("a, summary")) openSheet(card); });
    });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute("href").slice(1), el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    history.replaceState(null, "", location.pathname + location.search);
  });

  // Contact form
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = form.querySelector(".status");
  var button = form.querySelector('button[type="submit"]');
  var key = (form.getAttribute("data-access-key") || "").trim();
  var endpoint = (form.getAttribute("data-endpoint") || "").trim();
  var keyConfigured = !!key && key.indexOf("REPLACE_WITH") !== 0 && !!endpoint;
  var TO = "info@manifold-llc.com";

  function say(msg, cls) {
    if (!status) return;
    status.textContent = msg;
    status.className = "status" + (cls ? " " + cls : "");
  }

  function field(name) {
    return form.elements[name] || null;
  }

  function value(name) {
    var el = field(name);
    return el ? String(el.value || "").trim() : "";
  }

  function setError(name, msg) {
    var el = field(name);
    if (!el) return;
    var err = document.getElementById(el.id + "-err");
    if (msg) {
      el.setAttribute("aria-invalid", "true");
      if (err) err.textContent = msg;
    } else {
      el.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
  }

  // A field that fails is shaken as well as outlined, so the problem is hard to miss.
  function shake(el) {
    if (reducedMotion || !el || !el.animate) return;
    el.animate({ transform: ["translateX(0)", "translateX(-10px)", "translateX(10px)", "translateX(-6px)", "translateX(6px)", "translateX(-3px)", "translateX(0)"] }, { duration: 360, easing: "ease-out" });
  }

  function validate() {
    var first = null;
    var problems = {
      name: value("name") ? "" : "Please add your name.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")) ? "" : "Please add a valid email address.",
      message: value("message") ? "" : "Please add a message."
    };
    Object.keys(problems).forEach(function (n) {
      setError(n, problems[n]);
      if (!problems[n]) return;
      if (!first) first = field(n);
      shake(field(n));
    });
    if (first) {
      say("Please fix the highlighted fields.", "err");
      first.focus();
      return false;
    }
    say("");
    return true;
  }

  ["name", "email", "message"].forEach(function (n) {
    var el = field(n);
    if (el) el.addEventListener("input", function () { setError(n, ""); });
  });

  function mailtoFallback() {
    var subject = "Inquiry from manifold-llc.com";
    var body =
      "Name: " + value("name") + "\r\n" +
      "Email: " + value("email") + "\r\n" +
      (value("organization") ? "Organization: " + value("organization") + "\r\n" : "") +
      "\r\n" + value("message") + "\r\n";
    window.location.href =
      "mailto:" + TO +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    say("Your mail client should open with the message filled in. If it does not, write to " + TO + ".", "ok");
  }

  function done() {
    button.disabled = false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (button.disabled) return;
    if (!validate()) return;

    // Honeypot: real visitors never see or tick this box.
    if (form.elements.botcheck && form.elements.botcheck.checked) {
      say("Thanks. Your message was sent.", "ok");
      return;
    }

    if (!keyConfigured || typeof window.fetch !== "function") {
      mailtoFallback();
      return;
    }

    var payload = {
      access_key: key,
      subject: value("subject") || "Inquiry from manifold-llc.com",
      from_name: value("from_name") || "manifold-llc.com contact form",
      name: value("name"),
      email: value("email"),
      organization: value("organization"),
      message: value("message"),
      botcheck: false
    };

    button.disabled = true;
    say("Sending…");

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, json: j }; });
      })
      .then(function (res) {
        done();
        if (res.ok && res.json && res.json.success !== false) {
          form.reset();
          say("Thanks. Your message was sent. A principal will reply by email.", "ok");
        } else {
          say("The form service did not accept the message. Please email " + TO + " directly.", "err");
        }
      }, function () {
        done();
        say("Could not reach the form service. Please email " + TO + " directly.", "err");
      });
  });
})();
