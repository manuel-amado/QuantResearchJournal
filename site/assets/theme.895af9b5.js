/* Theme bootstrap and toggle. Runs before CSS so a saved choice does not flash. */
(function () {
  "use strict";

  var storageKey = "qs-theme";
  var root = document.documentElement;

  function systemTheme() {
    return "dark";
  }

  function savedTheme() {
    try {
      var value = window.localStorage.getItem(storageKey);
      return value === "dark" || value === "light" ? value : null;
    } catch (_) {
      return null;
    }
  }

  function apply(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }

  apply(savedTheme() || systemTheme());

  document.addEventListener("DOMContentLoaded", function () {
    var langSwitch = document.querySelector(".lang-switch");
    if (langSwitch) {
      langSwitch.addEventListener("click", function () {
        var target = langSwitch.getAttribute("hreflang") || langSwitch.getAttribute("lang");
        if (target !== "es" && target !== "en") return;
        try {
          window.localStorage.setItem("qs_lang", target);
        } catch (_) {
          // The link still switches language for this navigation.
        }
      });
    }

    var button = document.getElementById("theme-toggle");
    var label = document.getElementById("theme-toggle-label");
    if (!button || !label) return;

    function update() {
      var dark = root.dataset.theme === "dark";
      label.textContent = dark ? button.dataset.labelLight : button.dataset.labelDark;
      button.setAttribute("aria-label", dark ? button.dataset.ariaLight : button.dataset.ariaDark);
      button.setAttribute("aria-pressed", dark ? "true" : "false");
    }

    button.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      apply(next);
      try {
        window.localStorage.setItem(storageKey, next);
      } catch (_) {
        // The theme still works for this page when storage is unavailable.
      }
      update();
    });

    update();
  });
})();
