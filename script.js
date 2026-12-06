/* ==========================================================================
   Eldrise – gemeinsames Skript für alle Seiten (ohne Abhängigkeiten)
   Alle Abläufe sind Attrappen: Es werden keine Daten gesendet und
   keine Tracking-Skripte geladen.
   Inhalt: 1 Navigation · 2 Cookie-Banner · 3 Demo-Kaufabschluss · 4 Kontaktformular
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Mobile Navigation ---------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("hauptnavigation");

  function setNav(open) {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navToggle.focus();
      }
    });
  }

  /* 2. Cookie-Banner (Attrappe) ---------------------------------------------- */
  var COOKIE_KEY = "eldrise-cookie-consent";
  var banner = document.getElementById("cookie-banner");

  function readConsent() {
    try {
      return JSON.parse(window.localStorage.getItem(COOKIE_KEY));
    } catch (error) {
      return null;
    }
  }

  function writeConsent(consent) {
    try {
      window.localStorage.setItem(COOKIE_KEY, JSON.stringify(consent));
    } catch (error) {
      /* Speicher nicht verfügbar: Auswahl gilt nur für diese Seite. */
    }
  }

  if (banner) {
    var prefs = document.getElementById("cookie-prefs");
    var prefsToggle = banner.querySelector('[data-cookie="toggle-prefs"]');
    var analytics = document.getElementById("cookie-analytics");
    var marketing = document.getElementById("cookie-marketing");
    var reopenButtons = document.querySelectorAll("[data-cookie-open]");
    var returnFocusTo = null;

    var reserveSpace = function () {
      var height = banner.hidden ? 0 : banner.offsetHeight;
      document.documentElement.style.setProperty("--cookie-height", height + "px");
    };

    var setPrefsOpen = function (open) {
      prefs.hidden = !open;
      prefsToggle.setAttribute("aria-expanded", String(open));
      reserveSpace();
    };

    var openBanner = function (moveFocus) {
      var saved = readConsent();
      analytics.checked = Boolean(saved && saved.analytics);
      marketing.checked = Boolean(saved && saved.marketing);
      banner.hidden = false;
      reserveSpace();
      if (moveFocus) {
        banner.focus();
      }
    };

    var closeBanner = function () {
      banner.hidden = true;
      setPrefsOpen(false);
      if (returnFocusTo) {
        returnFocusTo.focus();
        returnFocusTo = null;
      }
    };

    var saveAndClose = function (allowAnalytics, allowMarketing) {
      writeConsent({
        necessary: true,
        analytics: allowAnalytics,
        marketing: allowMarketing,
        savedAt: new Date().toISOString()
      });
      closeBanner();
    };

    banner.querySelector('[data-cookie="accept-all"]').addEventListener("click", function () {
      saveAndClose(true, true);
    });
    banner.querySelector('[data-cookie="necessary"]').addEventListener("click", function () {
      saveAndClose(false, false);
    });
    prefsToggle.addEventListener("click", function () {
      setPrefsOpen(prefs.hidden);
    });
    prefs.addEventListener("submit", function (event) {
      event.preventDefault();
      saveAndClose(analytics.checked, marketing.checked);
    });
    banner.addEventListener("keydown", function (event) {
      /* Escape schließt nur, wenn bereits eine Auswahl gespeichert ist. */
      if (event.key === "Escape" && readConsent()) {
        closeBanner();
      }
    });
    reopenButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        returnFocusTo = button;
        openBanner(true);
      });
    });
    window.addEventListener("resize", reserveSpace);

    if (!readConsent()) {
      openBanner(false);
    }
  }

  /* 3. Demo-Kaufabschluss (Startseite) --------------------------------------- */
  var dialog = document.getElementById("checkout-dialog");

  if (dialog && typeof dialog.showModal === "function") {
    var productName = dialog.querySelector("[data-checkout-name]");
    var productPrice = dialog.querySelector("[data-checkout-price]");
    var checkoutStatus = dialog.querySelector("[data-checkout-status]");
    var confirmButton = dialog.querySelector("[data-checkout-confirm]");
    var cancelButton = dialog.querySelector("[data-checkout-cancel]");

    document.querySelectorAll("[data-checkout]").forEach(function (button) {
      button.addEventListener("click", function () {
        productName.textContent = button.getAttribute("data-product");
        productPrice.textContent = button.getAttribute("data-price");
        checkoutStatus.textContent = "";
        confirmButton.hidden = false;
        cancelButton.textContent = cancelButton.getAttribute("data-label-cancel");
        dialog.showModal();
      });
    });

    confirmButton.addEventListener("click", function () {
      checkoutStatus.textContent = checkoutStatus.getAttribute("data-message");
      confirmButton.hidden = true;
      cancelButton.textContent = cancelButton.getAttribute("data-label-close");
      cancelButton.focus();
    });

    cancelButton.addEventListener("click", function () {
      dialog.close();
    });

    /* Klick auf den abgedunkelten Hintergrund schließt den Dialog. */
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  /* 4. Kontaktformular (Attrappe) -------------------------------------------- */
  var form = document.getElementById("contact-form");

  if (form) {
    var formStatus = document.getElementById("form-status");
    var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var validateField = function (field) {
      var errorBox = document.getElementById(field.id + "-error");
      var value = field.value.trim();
      var message = "";

      if (!value) {
        message = errorBox.getAttribute("data-error-required");
      } else if (field.type === "email" && !EMAIL_PATTERN.test(value)) {
        message = errorBox.getAttribute("data-error-invalid");
      }

      errorBox.textContent = message;
      if (message) {
        field.setAttribute("aria-invalid", "true");
      } else {
        field.removeAttribute("aria-invalid");
      }
      return !message;
    };

    var fields = Array.prototype.slice.call(form.querySelectorAll("input, textarea"));

    /* Bereits gemeldete Fehler beim Tippen aktualisieren (nicht beim Verlassen
       des Feldes, damit sich das Layout beim Klick auf „Senden“ nicht verschiebt). */
    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.hasAttribute("aria-invalid")) {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      formStatus.textContent = "";

      var invalid = fields.filter(function (field) {
        return !validateField(field);
      });

      if (invalid.length > 0) {
        invalid[0].focus();
        return;
      }

      /* Attrappe: Hier würde die Nachricht an einen Dienst gesendet werden. */
      form.reset();
      formStatus.textContent = formStatus.getAttribute("data-message");
    });
  }
})();
