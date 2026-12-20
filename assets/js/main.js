// Viento — small progressive enhancements. The site works without JS;
// this adds the mobile menu, the locked-hotel dialog and the footer year.
(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Header hairline once the page scrolls
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Locked hotels: explain instead of navigating
  var dialog = document.getElementById("locked-dialog");
  var lockedCards = document.querySelectorAll("[data-locked]");
  if (dialog && lockedCards.length) {
    var title = dialog.querySelector("[data-locked-title]");
    var lastTrigger = null;

    lockedCards.forEach(function (card) {
      card.addEventListener("click", function () {
        lastTrigger = card;
        if (title) {
          var name = card.getAttribute("data-hotel-name");
          title.textContent = name
            ? name + " is still under construction"
            : "This hotel is still under construction";
        }
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    });

    var close = function () {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    };

    dialog.addEventListener("click", function (event) {
      // Close on the close button or a click on the backdrop
      if (event.target.closest("[data-close]") || event.target === dialog) {
        close();
      }
    });

    dialog.addEventListener("close", function () {
      if (lastTrigger) lastTrigger.focus();
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
