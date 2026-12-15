/* Portfolio JS — no libraries. Mobile menu, theme, scroll-spy, reveal, project
   filter, shipped-apps tabs + carousel, screenshot lightbox, counters, contact form.
   Everything important is in the HTML, so the page still reads fine with JS off. */
(function () {
  "use strict";

  var reduceMotion = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Mobile menu */
  var menuBtn = $("#menu-btn");
  var nav = $("#nav");
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "✕ Close" : "☰ Menu";
    };
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* Theme toggle — persisted in localStorage; default is the system
     preference, applied by the small inline script in <head> so the
     first paint already uses the right theme. */
  var themeToggle = $("#theme-toggle");
  function syncThemeButton() {
    if (!themeToggle) return;
    var light = document.documentElement.getAttribute("data-theme") === "light";
    themeToggle.setAttribute("aria-pressed", light ? "true" : "false");
    themeToggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeButton();
    });
    syncThemeButton();
  }

  window.__fx = true; /* tells the <head> safety timer that the motion layer loaded */

  /* Role line: cycles through phrases with a text-scramble effect.
     Decorative only — the full sentence is in the HTML for screen readers and no-JS. */
  var typed = $("#typed");
  if (typed && !reduceMotion) {
    var roles = (typed.getAttribute("data-roles") || "").split("|").filter(Boolean);
    var glyphs = "!<>-_/[]{}=+*^?#01";
    var ri = 0;
    var scrambleTo = function (target, done) {
      var from = typed.textContent, len = Math.max(from.length, target.length), queue = [];
      for (var i = 0; i < len; i++) {
        var st = Math.floor(Math.random() * 18), en = st + Math.floor(Math.random() * 18);
        queue.push({ from: from[i] || "", to: target[i] || "", start: st, end: en, ch: "" });
      }
      var frame = 0;
      (function step() {
        var out = "", complete = 0;
        for (var j = 0; j < queue.length; j++) {
          var q = queue[j];
          if (frame >= q.end) { complete++; out += q.to; }
          else if (frame >= q.start) {
            if (!q.ch || Math.random() < 0.28) q.ch = glyphs[Math.floor(Math.random() * glyphs.length)];
            out += q.ch;
          } else out += q.from;
        }
        typed.textContent = out;
        if (complete === queue.length) { done(); } else { frame++; requestAnimationFrame(step); }
      })();
    };
    if (roles.length) {
      typed.textContent = roles[0];
      var loop = function () { ri = (ri + 1) % roles.length; scrambleTo(roles[ri], function () { setTimeout(loop, 2400); }); };
      setTimeout(loop, 2600);
    }
  }

  /* Count-up numbers. The real number is already in the HTML; we only animate it. */
  function countUp(el) {
    var end = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion || isNaN(end)) return;
    var t0 = performance.now(), dur = 1500;
    (function frame(t) {
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * e).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }

  /* Split headings into words so each word can slide up from a mask. */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement("span"); w.className = "w";
            var inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains("sr-only")) { walk(n); }
      });
    })(el);
    el.classList.add("split");
  }

  /* Reveal on scroll: headings (split words), single elements (.fx) and groups ([data-stagger]).
     Once an animation has finished the helper classes are removed, so hover effects work normally. */
  var settle = function (el, ms) {
    setTimeout(function () {
      el.removeAttribute("data-stagger");
      el.classList.remove("fx", "in");
    }, ms);
  };
  if (!reduceMotion && "IntersectionObserver" in window) {
    $$("main h1, main h2").forEach(splitWords);
    $$("main .eyebrow, main .lead, .hero .role, .hero .sum, .hero-cta, .socials, .status-badge, .about-photo, .about-grid > div > p, .rating, .cp-main, .arch, .contact-grid").forEach(function (el, k) {
      if (!el.closest("[data-stagger]")) el.classList.add("fx");
    });
    $$(".hero .fx").forEach(function (el, k) { el.style.setProperty("--d", (250 + k * 90) + "ms"); });
    $$("[data-stagger]").forEach(function (g) { Array.prototype.forEach.call(g.children, function (c, k) { c.style.setProperty("--i", k); }); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        $$("[data-count]", el).forEach(countUp);
        if (el.matches("[data-count]")) countUp(el);
        if (el.hasAttribute("data-stagger")) settle(el, 900 + el.children.length * 80);
        else if (el.classList.contains("fx")) settle(el, 1400);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    $$(".split, .fx, [data-stagger], .hero-visual").forEach(function (el) { io.observe(el); });
  } else {
    $$("[data-stagger]").forEach(function (g) { g.removeAttribute("data-stagger"); });
  }

  /* Pointer effects (fine pointers only): card spotlight, hero light + 3D tilt, magnetic buttons. */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest(".glass, .card");
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }
    }, { passive: true });

    var hero = $(".hero"), visual = $(".hero-visual");
    if (hero && visual) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        hero.style.setProperty("--hx", (x * 100) + "%");
        hero.style.setProperty("--hy", (y * 100) + "%");
        visual.style.transform = "perspective(1100px) rotateY(" + ((x - 0.5) * 10).toFixed(2) + "deg) rotateX(" + ((0.5 - y) * 8).toFixed(2) + "deg)";
      });
      hero.addEventListener("pointerleave", function () { visual.style.transform = ""; });
    }

    $$(".btn-primary, .socials a").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* Scroll progress line */
  var bar = $(".progress");
  if (bar) {
    var ticking = false;
    var upd = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* Rings and rating bar start empty only when JS can fill them. */
  $$(".ring[data-value]").forEach(function (ring) {
    var fg = $(".fg", ring);
    var target = 251.2 * (1 - parseFloat(ring.getAttribute("data-value")) / parseFloat(ring.getAttribute("data-max") || "4"));
    if (reduceMotion || !("IntersectionObserver" in window)) { fg.style.strokeDashoffset = target; return; }
    fg.style.strokeDashoffset = 251.2;
    new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting) { fg.style.strokeDashoffset = target; o.disconnect(); }
    }, { threshold: 0.4 }).observe(ring);
  });
  var cfBar = $(".bar i[data-width]");
  if (cfBar) {
    var w = cfBar.getAttribute("data-width");
    if (reduceMotion || !("IntersectionObserver" in window)) { cfBar.style.width = w; }
    else {
      cfBar.style.width = "0";
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting) { cfBar.style.width = w; o.disconnect(); }
      }, { threshold: 0.4 }).observe(cfBar);
    }
  }

  /* Project filter */
  var filterBtns = $$(".filter-btn");
  var cards = $$(".project-grid .card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var show = f === "*" || card.classList.contains(f);
        card.classList.toggle("is-hidden", !show);
        if (show) { card.classList.remove("animate-in"); void card.offsetWidth; card.classList.add("animate-in"); }
      });
    });
  });

  /* Shipped apps: tabs (WAI-ARIA tabs pattern) + per-panel carousel arrows.
     With JS off every panel is shown one after another. */
  var tablist = $("#app-tabs");
  if (tablist) {
    var tabs = $$("[role=tab]", tablist);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    tablist.hidden = false;
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      var p = panels[i];
      if (focus !== null) { p.classList.remove("animate-in"); void p.offsetWidth; p.classList.add("animate-in"); }
      var strip = $(".app-shots", p);
      if (strip) { strip.scrollLeft = 0; updateArrows(p); }
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, k = null;
        if (e.key === "ArrowRight") k = (i + 1) % n;
        if (e.key === "ArrowLeft") k = (i - 1 + n) % n;
        if (e.key === "Home") k = 0;
        if (e.key === "End") k = n - 1;
        if (k !== null) { e.preventDefault(); select(k, true); }
      });
    });
    select(0, null);
  }
  function updateArrows(panel) {
    var strip = $(".app-shots", panel), prev = $(".arrow.l", panel), next = $(".arrow.r", panel);
    if (!strip || !prev || !next) return;
    prev.disabled = strip.scrollLeft < 10;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 10;
  }
  $$(".app-panel").forEach(function (panel) {
    var strip = $(".app-shots", panel);
    if (!strip) return;
    var prev = $(".arrow.l", panel), next = $(".arrow.r", panel);
    if (prev) { prev.hidden = false; prev.addEventListener("click", function () { strip.scrollBy({ left: -strip.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }); }); }
    if (next) { next.hidden = false; next.addEventListener("click", function () { strip.scrollBy({ left: strip.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }); }); }
    strip.addEventListener("scroll", function () { requestAnimationFrame(function () { updateArrows(panel); }); }, { passive: true });
    updateArrows(panel);
  });
  window.addEventListener("resize", function () { $$(".app-panel").forEach(updateArrows); });

  /* Screenshot lightbox — used by the home page (grouped, with prev/next)
     and the project pages (.gallery-btn, single images). */
  var lightbox = $("#lightbox");
  if (lightbox) {
    var lbImg = $(".lightbox-img", lightbox);
    var lbCaption = $(".lightbox-caption", lightbox);
    var lbClose = $(".lightbox-close", lightbox);
    var lbPrev = $(".lb-prev", lightbox);
    var lbNext = $(".lb-next", lightbox);
    var group = [], idx = 0, lastFocus = null;
    var triggers = $$(".gallery-btn, [data-lightbox]");
    var render = function () {
      var btn = group[idx];
      var img = $("img", btn);
      lbImg.src = btn.getAttribute("data-full") || (img && img.currentSrc) || "";
      lbImg.alt = img ? img.alt : "";
      var cap = btn.getAttribute("data-caption");
      if (!cap) { var fig = btn.closest("figure"); var fc = fig && $("figcaption", fig); cap = fc ? fc.textContent : ""; }
      lbCaption.textContent = cap + (group.length > 1 ? "  ·  " + (idx + 1) + " / " + group.length : "");
      if (lbPrev) lbPrev.hidden = group.length < 2;
      if (lbNext) lbNext.hidden = group.length < 2;
    };
    var open = function (btn) {
      var g = btn.getAttribute("data-lightbox");
      group = g ? triggers.filter(function (t) { return t.getAttribute("data-lightbox") === g; }) : [btn];
      idx = Math.max(0, group.indexOf(btn));
      render();
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lbClose.focus();
    };
    var close = function () {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };
    var step = function (d) { if (group.length > 1) { idx = (idx + d + group.length) % group.length; render(); } };
    triggers.forEach(function (btn) { btn.addEventListener("click", function () { open(btn); }); });
    lbClose.addEventListener("click", close);
    if (lbPrev) lbPrev.addEventListener("click", function () { step(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { step(1); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    /* Keep Tab inside the dialog while it is open. */
    lightbox.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = $$("button", lightbox).filter(function (b) { return !b.hidden; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    });
    var tx = 0;
    lightbox.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
  }

  /* Scroll-spy for nav */
  var sections = $$("main section[id]");
  var links = $$(".nav a");
  function spy() {
    var y = window.scrollY + 140, current = "";
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current); });
  }
  if (sections.length && links.length) {
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* Contact form — real submit via fetch.
     Backend is Formspree form xeoagojg — VERIFIED 2026-12-09 17:25: a
     direct POST delivered the "Endpoint check" email to his Gmail. */
  var form = $(".contact-form");
  if (form) {
    var status = $("#form-status");
    var btn = $('button[type="submit"]', form);
    var fields = [
      { el: $("#name", form), err: $("#name-error"), test: function (v) { return v.trim().length >= 2; }, msg: "Please tell me your name." },
      { el: $("#email", form), err: $("#email-error"), test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: "Please enter a valid email address." },
      { el: $("#subject", form), err: $("#subject-error"), test: function (v) { return v.trim().length >= 2; }, msg: "Please add a subject." },
      { el: $("#message", form), err: $("#message-error"), test: function (v) { return v.trim().length >= 10; }, msg: "Please write a message of at least 10 characters." }
    ];
    var showError = function (f, show) {
      if (!f.err) return;
      f.err.textContent = show ? f.msg : "";
      f.err.hidden = !show;
      f.el.setAttribute("aria-invalid", show ? "true" : "false");
    };
    fields.forEach(function (f) {
      f.el.addEventListener("input", function () { if (f.el.value.trim()) showError(f, false); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) {
        var bad = !f.test(f.el.value);
        showError(f, bad);
        if (bad && !firstBad) firstBad = f;
      });
      if (firstBad) { firstBad.el.focus(); return; }
      if (btn.disabled) return;
      btn.disabled = true;
      var original = btn.textContent;
      btn.textContent = "Sending…";
      status.textContent = "";
      status.className = "form-status";
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { "Accept": "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("not ok");
          status.textContent = "Thanks — your message is sent. I usually reply within a day.";
          status.classList.add("ok");
          btn.textContent = "Message sent ✓";
          form.reset();
          setTimeout(function () { btn.disabled = false; btn.textContent = original; }, 4000);
        })
        .catch(function () {
          status.textContent = "Sorry, that did not send. Please email me directly at rasel341313@gmail.com.";
          status.classList.add("err");
          btn.disabled = false;
          btn.textContent = original;
        });
    });
  }

  /* Copy email button */
  var copyBtn = $("#copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      var original = copyBtn.textContent;
      var done = function () {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () { copyBtn.textContent = original; }, 2000);
      };
      var fallbackCopy = function (text) {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { fallbackCopy(email); done(); });
      } else { fallbackCopy(email); done(); }
    });
  }
})();
