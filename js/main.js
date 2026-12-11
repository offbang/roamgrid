/* ==========================================================================
   RoamGrid Digital Studio — site engine
   Night mode, sticky header, mobile navigation, reveal motion, footer year.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var KEY = "rg-theme";
  var toggle = document.getElementById("theme-toggle");

  function savedTheme() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function systemPrefersDark() {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }

  function applyTheme(dark, save) {
    root.setAttribute("data-theme", dark ? "dark" : "light");

    if (toggle) {
      toggle.setAttribute("aria-checked", dark ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        dark ? "Switch to light mode" : "Switch to dark mode"
      );
      var label = toggle.querySelector(".theme-toggle__label");
      if (label) label.textContent = dark ? "Light" : "Dark";
    }

    if (save) {
      try {
        localStorage.setItem(KEY, dark ? "dark" : "light");
      } catch (e) {}
    }
  }

  /* Start in the saved mode. With no saved choice, follow the system. */
  var saved = savedTheme();
  applyTheme(saved ? saved === "dark" : systemPrefersDark(), false);

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") !== "dark", true);
    });
  }

  /* Keep following the system until the visitor picks a mode. */
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onSystemChange = function (event) {
      if (!savedTheme()) applyTheme(event.matches, false);
    };
    if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  /* Sticky header rule */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile navigation */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (navToggle && nav) {
    var setNav = function (open) {
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    };

    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });
  }

  /* Reveal blocks on scroll */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* WhatsApp links carry the page name */
  document.querySelectorAll("[data-wa]").forEach(function (link) {
    var template = link.getAttribute("data-wa-text");
    if (!template) return;
    var page = document.title.split("—")[0].trim();
    link.href =
      "https://wa.me/256744498583?text=" +
      encodeURIComponent(template.replace("{page}", page));
  });
})();
