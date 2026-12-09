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

  /* Project filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-grid .card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        card.classList.toggle("is-hidden", !(f === "*" || card.classList.contains(f)));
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
    form.addEventListener("submit", function (e) {
      e.preventDefault();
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
})();
