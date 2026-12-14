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

  // Sections fade up as they come into view, one item after another (see "Things that
  // arrive" in site.css). Groups already on screen are shown at once, in the same frame,
  // so nothing that was visible blinks out. No JavaScript or reduced motion: no effect.
  if (!reducedMotion && "IntersectionObserver" in window) {
    var groups = [].slice.call(document.querySelectorAll("[data-reveal]"));
    var vh = window.innerHeight || document.documentElement.clientHeight;
    groups.forEach(function (g) { if (g.getBoundingClientRect().top < vh * 0.92) g.classList.add("in"); });
    document.documentElement.classList.add("rv");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    groups.forEach(function (g) { if (!g.classList.contains("in")) io.observe(g); });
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

  function validate() {
    var first = null;
    var problems = {
      name: value("name") ? "" : "Please add your name.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")) ? "" : "Please add a valid email address.",
      message: value("message") ? "" : "Please add a message."
    };
    Object.keys(problems).forEach(function (n) {
      setError(n, problems[n]);
      if (problems[n] && !first) first = field(n);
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
