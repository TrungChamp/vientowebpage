// Viento: mobile menu, header state, locked hotels, table requests, footer year.
(function () {
  "use strict";

  var FACEBOOK = "https://www.facebook.com/share/1FUJtk5Huh/";

  // Header and mobile menu
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  }

  if (header && toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Dialogs close from their Close button or a click outside.
  // showModal() returns focus to the opening control by itself.
  document.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
    });
  });

  // Locked hotels: explain instead of navigating
  var locked = document.getElementById("locked-dialog");
  document.querySelectorAll("[data-locked]").forEach(function (button) {
    button.addEventListener("click", function () {
      var name = button.getAttribute("data-hotel-name");
      locked.querySelector("[data-locked-title]").textContent =
        (name || "This hotel") + " is still under construction";
      var view = button.closest(".hotel").querySelector("img");
      locked.querySelector("[data-locked-window]").src = view.getAttribute("src");
      locked.showModal();
    });
  });

  // Table request: writes the message, the guest sends it on Facebook
  var form = document.querySelector("[data-reserve]");
  var reserve = document.getElementById("reserve-dialog");
  if (form && reserve) {
    var date = form.elements.date;
    var message = reserve.querySelector("textarea");
    var status = reserve.querySelector("[data-status]");

    // Start from tomorrow; earlier than today can't be picked
    var iso = function (d) {
      return [d.getFullYear(), ("0" + (d.getMonth() + 1)).slice(-2), ("0" + d.getDate()).slice(-2)].join("-");
    };
    var day = new Date();
    date.min = iso(day);
    day.setDate(day.getDate() + 1);
    if (!date.value) date.value = iso(day);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var day = new Date(date.value + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      });
      message.value = "Hello Sofrá, I'd like to reserve a table for " +
        form.elements.guests.value + " on " + day + " at " + form.elements.time.value +
        ". Could you confirm if it's available? Thank you.";
      status.textContent = "";
      reserve.showModal();
    });

    reserve.querySelector("[data-send]").addEventListener("click", function () {
      // execCommand copies at once, before Facebook opens, and also works from disk
      message.select();
      var copied = false;
      try { copied = document.execCommand("copy"); } catch (error) { /* shown below */ }
      status.textContent = copied
        ? "Message copied. Paste it into a message on our Facebook page."
        : "Copy the message above, then paste it on our Facebook page.";
      window.open(FACEBOOK, "_blank", "noopener");
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
