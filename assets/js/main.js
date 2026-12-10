/* Portfolio JS — no libraries. Mobile menu, project filter, scroll-spy, contact form.
   Works with JS off except the form (which degrades to a plain POST) and the filter. */
(function () {
  "use strict";

  /* Mobile menu */
  var menuBtn = document.getElementById("menu-btn");
  var nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "✕ Close" : "☰ Menu";
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰ Menu";
      });
    });
  }

  /* Theme toggle — persisted in localStorage; default is the system
     preference, applied by the small inline script in <head> so the
     first paint already uses the right theme. */
  var themeToggle = document.getElementById("theme-toggle");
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

  /* Scroll reveal — skipped entirely under prefers-reduced-motion.
     The .reveal class is added here, so with JS off nothing is hidden. */
  if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll("main .section");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* Project filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-grid .card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var show = f === "*" || card.classList.contains(f);
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.remove("animate-in");
          void card.offsetWidth; /* restart the fade-in animation */
          card.classList.add("animate-in");
        }
      });
    });
  });

  /* Scroll-spy for nav */
  var sections = document.querySelectorAll("section[id]");
  var links = document.querySelectorAll(".nav a");
  function spy() {
    var y = window.scrollY + 120, current = "hero";
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  if (sections.length && links.length) {
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* Contact form — real submit via fetch.
     The old site faked this with a setTimeout and never sent anything.
     Backend is Formspree form xeoagojg — VERIFIED 2026-12-09 17:25: a
     direct POST delivered the "Endpoint check" email to his Gmail.
     (FormSubmit was tried and dropped the same day: its unactivated
     form errored on AJAX submit and sent no activation email.) */
  var form = document.querySelector(".contact-form");
  if (form) {
    var status = document.getElementById("form-status");
    var btn = form.querySelector('button[type="submit"]');
    /* Client-side validation with inline messages (the form has
       novalidate, so the browser bubble never shows instead). */
    var fields = [
      { el: form.querySelector("#name"), err: document.getElementById("name-error"),
        test: function (v) { return v.trim().length >= 2; }, msg: "Please tell me your name." },
      { el: form.querySelector("#email"), err: document.getElementById("email-error"),
        test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: "Please enter a valid email address." },
      { el: form.querySelector("#subject"), err: document.getElementById("subject-error"),
        test: function (v) { return v.trim().length >= 2; }, msg: "Please add a subject." },
      { el: form.querySelector("#message"), err: document.getElementById("message-error"),
        test: function (v) { return v.trim().length >= 10; }, msg: "Please write a message of at least 10 characters." }
    ];
    function showError(f, show) {
      if (!f.err) return;
      f.err.textContent = show ? f.msg : "";
      f.err.hidden = !show;
      f.el.setAttribute("aria-invalid", show ? "true" : "false");
    }
    fields.forEach(function (f) {
      f.el.addEventListener("input", function () { if (f.el.value.trim()) { showError(f, false); } });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) {
        var bad = !f.test(f.el.value);
        showError(f, bad);
        if (bad && !firstBad) { firstBad = f; }
      });
      if (firstBad) { firstBad.el.focus(); return; }
      if (btn.disabled) return;
      btn.disabled = true;
      var original = btn.textContent;
      btn.textContent = "Sending\u2026";
      status.textContent = "";
      status.className = "form-status";
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      }).then(function (res) {
        if (res.ok) {
          status.textContent = "Thanks \u2014 your message is sent. I usually reply within a day.";
          status.classList.add("ok");
          btn.textContent = "Message sent \u2713";
          form.reset();
          setTimeout(function () { btn.disabled = false; btn.textContent = original; }, 4000);
        } else {
          throw new Error("not ok");
        }
      }).catch(function () {
        status.textContent = "Sorry, that did not send. Please email me directly at rasel341313@gmail.com.";
        status.classList.add("err");
        btn.disabled = false;
        btn.textContent = original;
      });
    });
  }

  /* Copy email button */
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      var original = copyBtn.textContent;
      function done() {
        copyBtn.textContent = "Copied \u2713";
        setTimeout(function () { copyBtn.textContent = original; }, 2000);
      }
      function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { fallbackCopy(email); done(); });
      } else {
        fallbackCopy(email);
        done();
      }
    });
  }
})();

  /* Screenshot lightbox (project case-study pages) */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector(".lightbox-img");
    var lbCaption = lightbox.querySelector(".lightbox-caption");
    var lbClose = lightbox.querySelector(".lightbox-close");
    var lastFocus = null;
    function openLightbox(btn) {
      var img = btn.querySelector("img");
      lbImg.src = btn.getAttribute("data-full");
      lbImg.alt = img ? img.alt : "";
      var fig = btn.closest("figure");
      var cap = fig ? fig.querySelector("figcaption") : null;
      lbCaption.textContent = cap ? cap.textContent : "";
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lbClose.focus();
    }
    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) { lastFocus.focus(); }
    }
    document.querySelectorAll(".gallery-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { openLightbox(btn); });
    });
    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) { closeLightbox(); } });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lightbox.hidden) { closeLightbox(); }
    });
    /* Only one focusable control in the dialog — keep Tab on it while open. */
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { e.preventDefault(); lbClose.focus(); }
    });
  }
