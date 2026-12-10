/**
 * Escapes HTML special characters to prevent markup injection when rendering strings.
 * @param {unknown} value - Raw value to escape.
 * @returns {string} HTML-safe string.
 */
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Formats a numeric value with optional rounding and suffix, falling back safely.
 * @param {unknown} value - Candidate numeric value.
 * @param {string} [suffix=""] - Optional unit suffix (e.g., "°F", " mph").
 * @param {string} [fallback="N/A"] - Fallback text when value is not a finite number.
 * @returns {string}
 */
function formatRoundedNumber(value, suffix = "", fallback = "N/A") {
  return typeof value === "number" && Number.isFinite(value)
    ? `${Math.round(value)}${suffix}`
    : `${fallback}${suffix}`;
}

/**
 * Finds the error element associated with a form field.
 * @param {HTMLElement} field - Form control element.
 * @returns {HTMLElement | null}
 */
function getErrorElement(field) {
  if (!field) return null;
  const scopedError = field.parentElement?.querySelector(".error-message");
  if (scopedError) return scopedError;

  if (field.id) {
    return document.querySelector(`#${CSS.escape(field.id)}-error`);
  }
  return null;
}

/**
 * Displays a validation message for a form field and marks it invalid.
 * @param {HTMLElement} field - Form control element.
 * @param {string} message - Validation message to display.
 */
function showFieldError(field, message) {
  const errorEl = getErrorElement(field);
  field.setAttribute("aria-invalid", "true");
  field.classList.add("is-invalid");

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
}

/**
 * Clears validation state and message for a form field.
 * @param {HTMLElement} field - Form control element.
 */
function clearFieldError(field) {
  const errorEl = getErrorElement(field);
  field.removeAttribute("aria-invalid");
  field.classList.remove("is-invalid");

  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

/**
 * Initializes mobile navigation drawer/menu toggling and outside/Escape dismissal.
 */
function initMobileNav() {
  const toggleBtn = document.querySelector("[data-nav-toggle], .nav-toggle, #nav-toggle");
  const navMenu = document.querySelector("[data-nav-menu], .nav-menu, #nav-menu");
  if (!toggleBtn || !navMenu) return;

  const setExpanded = (isOpen) => {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
    navMenu.hidden = !isOpen && navMenu.hasAttribute("data-collapsible");
  };

  setExpanded(toggleBtn.getAttribute("aria-expanded") === "true");

  toggleBtn.addEventListener("click", () => {
    const currentlyOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setExpanded(!currentlyOpen);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
      setExpanded(false);
      toggleBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    if (!isOpen) return;

    const target = event.target;
    if (target instanceof Node && !navMenu.contains(target) && !toggleBtn.contains(target)) {
      setExpanded(false);
    }
  });
}

/**
 * Validates a single form control based on required status, type, and length.
 * @param {HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement} field
 * @returns {boolean} True when valid.
 */
function validateField(field) {
  const value = typeof field.value === "string" ? field.value.trim() : "";

  if (field.hasAttribute("required") && !value) {
    showFieldError(field, "This field is required.");
    return false;
  }

  if (field instanceof HTMLInputElement && field.type === "email" && value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      showFieldError(field, "Please enter a valid email address.");
      return false;
    }
  }

  if (field.minLength > 0 && value && value.length < field.minLength) {
    showFieldError(field, `Please enter at least ${field.minLength} characters.`);
    return false;
  }

  clearFieldError(field);
  return true;
}

/**
 * Initializes client-side validation and accessible feedback for #contact-form.
 */
function initContactFormValidation() {
  const form = document.getElementById("contact-form");
  if (!(form instanceof HTMLFormElement)) return;

  const fields = Array.from(form.querySelectorAll("input, textarea, select"));
  const statusEl = form.querySelector("#form-status, .form-status");

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });

    field.addEventListener("blur", () => {
      validateField(field);
    });
  });

  form.addEventListener("submit", (event) => {
    let firstInvalidField = null;
    let isFormValid = true;

    for (const field of fields) {
      if (field instanceof HTMLInputElement && ["submit", "button", "reset", "hidden"].includes(field.type)) {
        continue;
      }
      const valid = validateField(field);
      if (!valid && !firstInvalidField) {
        firstInvalidField = field;
      }
      if (!valid) {
        isFormValid = false;
      }
    }

    if (!isFormValid) {
      event.preventDefault();
      firstInvalidField?.focus();
      if (statusEl) {
        statusEl.textContent = "Please fix the highlighted fields before submitting.";
      }
    } else if (statusEl) {
      statusEl.textContent = "";
    }
  });
}

/**
 * Initializes toggle behavior for expandable contact details.
 */
function initContactDetailsToggle() {
  const button = document.querySelector(
    "[data-contact-toggle], #toggle-contact-details, .contact-toggle"
  );
  const panel = document.querySelector(
    "[data-contact-panel], #contact-details, .contact-details"
  );
  if (!button || !panel) return;

  const isInitiallyExpanded = button.getAttribute("aria-expanded") === "true";
  panel.hidden = !isInitiallyExpanded;

  button.addEventListener("click", () => {
    const nextExpanded = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(nextExpanded));
    panel.hidden = !nextExpanded;
  });
}

/**
 * Initializes dynamic list rendering/filtering if a target container is present.
 */
function initDynamicList() {
  const container = document.getElementById("dynamic-list");
  if (!container) return;

  const rawItems = container.dataset.items;
  if (!rawItems) return;

  try {
    const parsed = JSON.parse(rawItems);
    if (!Array.isArray(parsed)) return;

    const fragment = document.createDocumentFragment();
    parsed.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = typeof item === "string" ? item : String(item?.label ?? item?.name ?? "");
      if (li.textContent) {
        fragment.appendChild(li);
      }
    });

    container.replaceChildren(fragment);
  } catch (error) {
    console.warn("Unable to parse dynamic list items:", error);
  }
}

/**
 * Fetches and renders a GitHub user profile card with explicit rate-limit handling.
 */
async function initGitHubProfileCard() {
  const card = document.getElementById("github-profile");
  if (!card) return;

  const username = (card.dataset.username || "devyn869").trim();
  if (!username) return;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        card.innerHTML = `<p class="error-message">GitHub API rate limit reached. Please try again shortly.</p>`;
        return;
      }
      if (response.status === 404) {
        card.innerHTML = `<p class="error-message">GitHub profile not found.</p>`;
        return;
      }
      throw new Error(`GitHub request failed with status ${response.status}`);
    }

    const data = await response.json();
    const safeName = escapeHTML(data.name || data.login || username);
    const safeLogin = escapeHTML(data.login || username);
    const safeBio = escapeHTML(data.bio || "No bio provided.");
    const safeAvatar = escapeHTML(data.avatar_url || "");
    const safeUrl = escapeHTML(data.html_url || `https://github.com/${username}`);
    const publicRepos = formatRoundedNumber(data.public_repos, "", "0");
    const followers = formatRoundedNumber(data.followers, "", "0");

    card.innerHTML = `
      <div class="github-card">
        ${safeAvatar ? `<img src="${safeAvatar}" alt="${safeName} avatar" class="github-avatar" loading="lazy" />` : ""}
        <div class="github-info">
          <h3><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeName}</a></h3>
          <p class="github-handle">@${safeLogin}</p>
          <p class="github-bio">${safeBio}</p>
          <p class="github-stats">Repos: <strong>${publicRepos}</strong> · Followers: <strong>${followers}</strong></p>
        </div>
      </div>
    `;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      card.innerHTML = `<p class="error-message">GitHub profile request timed out.</p>`;
      return;
    }
    console.error("Failed to load GitHub profile:", error);
    card.innerHTML = `<p class="error-message">Unable to load GitHub profile right now.</p>`;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Fetches and renders current weather data from Open-Meteo using data-* coordinates or defaults.
 */
async function initWeatherWidget() {
  const widget = document.getElementById("weather-widget");
  if (!widget) return;

  const lat = widget.dataset.lat || "39.0911";
  const lon = widget.dataset.lon || "-94.4155";
  const locationLabel = widget.dataset.location || "Local Weather";

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", lat);
  url.searchParams.set("longitude", lon);
  url.searchParams.set("current", "temperature_2m,apparent_temperature,wind_speed_10m");
  url.searchParams.set("temperature_unit", "fahrenheit");
  url.searchParams.set("wind_speed_unit", "mph");

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url.toString(), { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Weather request failed with status ${response.status}`);
    }

    const payload = await response.json();
    const current = payload?.current ?? {};

    const tempText = escapeHTML(formatRoundedNumber(current.temperature_2m, "°F"));
    const feelsLikeText = escapeHTML(formatRoundedNumber(current.apparent_temperature, "°F"));
    const windText = escapeHTML(formatRoundedNumber(current.wind_speed_10m, " mph"));
    const safeLocation = escapeHTML(locationLabel);

    widget.innerHTML = `
      <div class="weather-summary">
        <h3>${safeLocation}</h3>
        <p class="weather-temp"><strong>${tempText}</strong> (Feels like ${feelsLikeText})</p>
        <p class="weather-wind">Wind: ${windText}</p>
      </div>
    `;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      widget.innerHTML = `<p class="error-message">Weather request timed out.</p>`;
      return;
    }
    console.error("Failed to load weather data:", error);
    widget.innerHTML = `<p class="error-message">Unable to load weather right now.</p>`;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initContactFormValidation();
  initContactDetailsToggle();
  initDynamicList();
  initGitHubProfileCard();
  initWeatherWidget();
});
const listEl = document.getElementById("dynamic-list");
const formEl = document.getElementById("list-form");
const inputEl = document.getElementById("list-input");

if (!listEl || !formEl || !inputEl) return;
