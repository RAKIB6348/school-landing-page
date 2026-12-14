/* ============================================================
   SchoolPro — landing page interactions (vanilla JavaScript)
   - Pricing monthly / yearly toggle (20% yearly discount)
   - Role tabs (Admin / Teacher / Student / Parent)
   - "Get Free Demo" form validation
   - Smooth scrolling with sticky-navbar offset
   - Animated placeholder statistics counters
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------------- Sticky navbar shadow + back-to-top visibility ---------------- */
  var header = document.querySelector(".site-header");
  var backToTop = document.getElementById("backToTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 10);
    if (backToTop) backToTop.hidden = y < 600;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------- Smooth scroll (with navbar offset) ---------------- */
  var navbarCollapse = document.getElementById("navbarMenu");

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;

      var target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();

      var navHeight = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;

      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });

      if (history.pushState) {
        history.pushState(null, "", id);
      }

      // Close the mobile menu after choosing a link
      if (navbarCollapse && navbarCollapse.classList.contains("show") && window.bootstrap) {
        var collapse = window.bootstrap.Collapse.getInstance(navbarCollapse);
        if (collapse) collapse.hide();
      }
    });
  });

  /* ---------------- Pricing toggle: monthly / yearly ----------------
     Yearly = 20% discount.
     Basic:  ৳1,500/mo  -> ৳1,200/mo billed yearly (৳14,400/year)
     Standard: ৳3,500/mo -> ৳2,800/mo billed yearly (৳33,600/year)
     Premium: Custom (unchanged)
  --------------------------------------------------------------------- */
  var billingToggle = document.getElementById("billingToggle");
  var labelMonthly = document.getElementById("labelMonthly");
  var labelYearly = document.getElementById("labelYearly");

  function formatBDT(value) {
    return Number(value).toLocaleString("en-US");
  }

  function updatePricing() {
    var yearly = billingToggle && billingToggle.checked;

    document.querySelectorAll(".price-amount").forEach(function (el) {
      var monthly = el.getAttribute("data-monthly");
      var yearlyPrice = el.getAttribute("data-yearly");
      var value = yearly ? yearlyPrice : monthly;
      if (value !== null) el.textContent = formatBDT(value);
    });

    document.querySelectorAll(".billing-note").forEach(function (el) {
      var monthlyNote = el.getAttribute("data-monthly-note");
      var yearlyNote = el.getAttribute("data-yearly-note");
      if (yearly && yearlyNote) {
        el.textContent = yearlyNote;
      } else if (monthlyNote) {
        el.textContent = monthlyNote;
      }
    });

    if (labelMonthly) labelMonthly.classList.toggle("active", !yearly);
    if (labelYearly) labelYearly.classList.toggle("active", !!yearly);
    if (billingToggle) {
      billingToggle.setAttribute("aria-checked", yearly ? "true" : "false");
    }
  }

  if (billingToggle) {
    billingToggle.addEventListener("change", updatePricing);
    updatePricing();
  }

  /* ---------------- Role tabs (Admin / Teacher / Student / Parent) ---------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-role-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-role-panel]"));

  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var isActive = t === tab;
      t.classList.toggle("active", isActive);
      t.setAttribute("aria-selected", isActive ? "true" : "false");
      t.tabIndex = isActive ? 0 : -1;
    });

    panels.forEach(function (panel) {
      var isActive = panel.getAttribute("data-role-panel") === tab.getAttribute("data-role-tab");
      panel.classList.toggle("active", isActive);
      panel.hidden = !isActive;
    });

    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab, false);
    });

    // Arrow-key navigation between tabs (accessible tab pattern)
    tab.addEventListener("keydown", function (event) {
      var nextIndex = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }
      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });

  /* ---------------- Get Free Demo form validation ---------------- */
  var form = document.getElementById("demoForm");
  var phoneInput = document.getElementById("fieldPhone");
  var successBox = document.getElementById("demoSuccess");
  var successText = document.getElementById("demoSuccessText");

  // Bangladeshi mobile: 01XXX-XXXXXX (11 digits, prefixes 013–019),
  // also accepts international +8801XXXXXXXXX form.
  function isValidBanglaPhone(raw) {
    if (!raw) return false;
    var cleaned = raw.replace(/[\s-]/g, "");
    return /^(01[3-9]\d{8}|\+8801[3-9]\d{8}|8801[3-9]\d{8})$/.test(cleaned);
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      phoneInput.setCustomValidity(
        phoneInput.value.trim() && !isValidBanglaPhone(phoneInput.value)
          ? "Please enter a valid Bangladeshi mobile number, e.g. 01712345678."
          : ""
      );
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      // Re-check the phone field right before validating
      if (phoneInput) {
        phoneInput.setCustomValidity(
          isValidBanglaPhone(phoneInput.value) ? "" : phoneInput.validity.valueMissing
            ? "Please enter your mobile number."
            : "Please enter a valid Bangladeshi mobile number, e.g. 01712345678."
        );
      }

      form.classList.add("was-validated");

      if (!form.checkValidity()) {
        // Stop here and focus the first invalid field
        if (successBox) successBox.classList.add("d-none");
        var firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Valid — this is a front-end demo, so show a confirmation instead of
      // submitting anywhere. Wire this up to your backend/CRM before launch.
      var nameInput = document.getElementById("fieldName");
      var schoolInput = document.getElementById("fieldSchool");
      var who = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "there";
      var school = schoolInput && schoolInput.value.trim() ? schoolInput.value.trim() : "your school";

      if (successText) {
        successText.textContent =
          "Thank you, " + who + "! Your free demo request for " + school +
          " has been received. We will call you shortly to schedule a time.";
      }
      if (successBox) {
        successBox.classList.remove("d-none");
        successBox.focus({ preventScroll: true });
        successBox.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      form.reset();
      form.classList.remove("was-validated");
    });

    // Clear the success message as soon as the visitor starts typing again
    form.addEventListener("input", function () {
      if (successBox && !successBox.classList.contains("d-none")) {
        successBox.classList.add("d-none");
      }
    });
  }

  /* ---------------- Animated statistics counters ----------------
     Note: the figures in the hero are PLACEHOLDERS — replace the
     data-count values in index.html with your real numbers.
  ------------------------------------------------------------------ */
  var counters = document.querySelectorAll(".counter[data-count]");

  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString("en-US");
      }
    }
    window.requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && counters.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  } else {
    counters.forEach(function (counter) {
      var target = parseInt(counter.getAttribute("data-count"), 10) || 0;
      counter.textContent = target.toLocaleString("en-US");
    });
  }
});
