/* ==========================================================================
   Tandem Studio — contact form
   Custom validation, accessible feedback and submission handling.
   ========================================================================== */

(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var formView = document.getElementById("form-view");
  var successPanel = document.getElementById("success-panel");
  var submitBtn = document.getElementById("submit-btn");
  var submitLabel = submitBtn.querySelector(".submit-label");
  var againBtn = document.getElementById("again-btn");
  var formAlert = document.getElementById("form-alert");
  var formAlertText = document.getElementById("form-alert-text");
  var messageInput = document.getElementById("message");
  var counter = document.getElementById("message-counter");
  var successName = document.getElementById("success-name");
  var successEmail = document.getElementById("success-email");

  /*
   * Optional: add a URL to the form's data-endpoint attribute in index.html
   * (for example data-endpoint="/api/contact") to POST the validated payload
   * as JSON. With no endpoint set, the form runs in demo mode and simulates
   * a short network request so the full success flow can be previewed.
   */
  var FORM_ENDPOINT = (form.dataset.endpoint || "").trim();
  var MESSAGE_MAX = 1000;
  var MESSAGE_MIN = 10;
  var DEMO_DELAY_MS = 900;

  var submitted = false;
  var submitting = false;

  var fields = {
    name: {
      el: document.getElementById("name"),
      validate: validateName,
    },
    email: {
      el: document.getElementById("email"),
      validate: validateEmail,
    },
    message: {
      el: messageInput,
      validate: validateMessage,
    },
  };

  var fieldList = Object.keys(fields).map(function (key) {
    return fields[key];
  });

  /* Let our custom validation handle everything while JS is running.
     Without JS, the native `required` and `type` attributes still apply. */
  form.noValidate = true;

  /* ------------------------------------------------------------------------
     Validators — each returns { valid: boolean, message: string }
     ------------------------------------------------------------------------ */

  function ok() {
    return { valid: true, message: "Looks good." };
  }

  function fail(message) {
    return { valid: false, message: message };
  }

  function normalizeName(value) {
    return value.trim().replace(/\s+/g, " ");
  }

  function validateName(value) {
    var name = normalizeName(value);

    if (!name) {
      return fail("Please enter your name.");
    }
    if (name.length < 2) {
      return fail("Enter at least 2 characters.");
    }
    if (name.length > 80) {
      return fail("Name must be 80 characters or fewer.");
    }
    if (!/[\p{L}\p{M}]/u.test(name)) {
      return fail("Please enter a valid name.");
    }
    return ok();
  }

  /**
   * Practical email check:
   * - exactly one @, a non-empty local part and a dotted domain
   * - no leading/trailing/consecutive dots in the local part
   * - valid domain labels (letters, digits, hyphens; no leading/trailing hyphen)
   * - an alphabetic top-level domain of at least two characters
   */
  function isValidEmail(email) {
    if (email.length > 254) return false;

    var atIndex = email.indexOf("@");
    if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return false;

    var local = email.slice(0, atIndex);
    var domain = email.slice(atIndex + 1);

    if (local.length > 64 || domain.length === 0 || domain.length > 253)
      return false;
    if (
      local.charAt(0) === "." ||
      local.charAt(local.length - 1) === "." ||
      local.indexOf("..") !== -1
    ) {
      return false;
    }
    if (!/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+$/.test(local)) return false;

    var labels = domain.split(".");
    if (labels.length < 2) return false;

    var labelPattern = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
    for (var i = 0; i < labels.length; i += 1) {
      if (!labelPattern.test(labels[i])) return false;
    }

    var tld = labels[labels.length - 1];
    return /^[A-Za-z]{2,}$/.test(tld);
  }

  function validateEmail(value) {
    var email = value.trim();

    if (!email) {
      return fail("Email address is required.");
    }
    if (!isValidEmail(email)) {
      return fail("That email doesn’t look right.");
    }
    return ok();
  }

  function validateMessage(value) {
    var message = value.trim();

    if (!message) {
      return fail("Please tell us a little about your project.");
    }
    if (message.length < MESSAGE_MIN) {
      return fail("A little more detail, please (at least 10 characters).");
    }
    if (message.length > MESSAGE_MAX) {
      return fail("Please keep your message under 1,000 characters.");
    }
    return ok();
  }

  /* ------------------------------------------------------------------------
     Rendering field state
     ------------------------------------------------------------------------ */

  function getFieldParts(field) {
    var wrapper = field.el.closest(".field");
    return {
      wrapper: wrapper,
      feedbackText: wrapper.querySelector(".feedback-text"),
    };
  }

  function renderField(field, result) {
    var parts = getFieldParts(field);

    parts.wrapper.classList.toggle("is-invalid", !result.valid);
    parts.wrapper.classList.toggle("is-valid", result.valid);
    field.el.setAttribute("aria-invalid", result.valid ? "false" : "true");

    if (parts.feedbackText.textContent !== result.message) {
      parts.feedbackText.textContent = result.message;
    }
  }

  function clearField(field) {
    var parts = getFieldParts(field);

    parts.wrapper.classList.remove("is-invalid", "is-valid");
    field.el.removeAttribute("aria-invalid");
    parts.feedbackText.textContent = "";
  }

  function validateAndRender(field) {
    var result = field.validate(field.el.value);
    renderField(field, result);
    return result.valid;
  }

  function isChecked(field) {
    var wrapper = getFieldParts(field).wrapper;
    return (
      wrapper.classList.contains("is-valid") ||
      wrapper.classList.contains("is-invalid")
    );
  }

  /* ------------------------------------------------------------------------
     Live feedback
     - Blur: validate once the visitor has typed something (or after a submit)
     - Input: re-check live only after a field has been validated already
     ------------------------------------------------------------------------ */

  fieldList.forEach(function (field) {
    field.el.addEventListener("blur", function () {
      if (field.el.value.length > 0 || submitted || isChecked(field)) {
        validateAndRender(field);
      }
    });

    field.el.addEventListener("input", function () {
      if (field.el === messageInput) updateCounter();
      if (submitted || isChecked(field)) {
        validateAndRender(field);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Message counter
     ------------------------------------------------------------------------ */

  function updateCounter() {
    var length = messageInput.value.length;

    counter.textContent = length.toLocaleString("en-US") + " / 1,000";
    counter.classList.toggle(
      "is-warning",
      length >= 900 && length < MESSAGE_MAX,
    );
    counter.classList.toggle("is-limit", length >= MESSAGE_MAX);
  }

  /* ------------------------------------------------------------------------
     Form-level alert + loading state
     ------------------------------------------------------------------------ */

  function showFormAlert(message) {
    formAlertText.textContent = message;
    formAlert.hidden = false;
    formAlert.focus({ preventScroll: false });
  }

  function hideFormAlert() {
    formAlert.hidden = true;
    formAlertText.textContent = "";
  }

  form.addEventListener("input", function () {
    if (!formAlert.hidden) hideFormAlert();
  });

  function setLoading(isLoading) {
    submitting = isLoading;
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    form.setAttribute("aria-busy", isLoading ? "true" : "false");
    submitLabel.textContent = isLoading ? "Sending…" : "Send message";
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  /* ------------------------------------------------------------------------
     Submission
     ------------------------------------------------------------------------ */

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (submitting) return;

    hideFormAlert();
    submitted = true;

    var firstInvalid = null;

    fieldList.forEach(function (field) {
      var result = field.validate(field.el.value);
      renderField(field, result);
      if (!result.valid && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      firstInvalid.el.focus({ preventScroll: false });
      return;
    }

    handleSubmit();
  });

  function handleSubmit() {
    setLoading(true);

    var payload = {
      name: normalizeName(fields.name.el.value),
      email: fields.email.el.value.trim(),
      message: fields.message.el.value.trim(),
    };

    var request;

    if (FORM_ENDPOINT) {
      request = fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      }).then(function (response) {
        if (!response.ok) {
          throw new Error("Request failed with status " + response.status);
        }
      });
    } else {
      request = wait(DEMO_DELAY_MS);
    }

    request
      .then(function () {
        showSuccess(payload);
      })
      .catch(function (error) {
        if (window.console && console.error) {
          console.error("Contact form submission failed:", error);
        }
        setLoading(false);
        showFormAlert(
          "Something went wrong on our end. Please try again, or email us directly at hello@tandem.studio.",
        );
      });
  }

  /* ------------------------------------------------------------------------
     Success state + reset
     ------------------------------------------------------------------------ */

  function showSuccess(payload) {
    var firstName = payload.name.split(/\s+/)[0] || payload.name;

    successName.textContent = firstName;
    successEmail.textContent = payload.email;

    formView.hidden = true;
    successPanel.hidden = false;
    successPanel.focus({ preventScroll: false });
  }

  function resetForm() {
    form.reset();
    hideFormAlert();

    fieldList.forEach(clearField);

    submitted = false;
    setLoading(false);
    updateCounter();

    successPanel.hidden = true;
    formView.hidden = false;

    successName.textContent = "friend";
    successEmail.textContent = "";

    fields.name.el.focus({ preventScroll: false });
  }

  againBtn.addEventListener("click", resetForm);

  /* Keep the counter correct if the browser restores form values on reload
     or when navigating back from the bfcache. */
  updateCounter();
  window.addEventListener("pageshow", updateCounter);
})();
