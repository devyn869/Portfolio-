}

function formatRoundedNumber(value, suffix = "") {
  return typeof value === "number" && Number.isFinite(value)
    ? `${Math.round(value)}${suffix}`
    : "N/A";
}

function initMobileNav() {
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  if (!navToggle || !navMenu) return;

  function setExpanded(expanded) {
    navToggle.setAttribute("aria-expanded", String(expanded));
    navMenu.classList.toggle("is-open", expanded);
  }

  navToggle.addEventListener("click", () => {
    const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navMenu.classList.toggle("is-open", !isExpanded);
    setExpanded(!isExpanded);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      setExpanded(false);
      navToggle.focus();
    }
  });
}

function initContactDetailsToggle() {
  const toggleBtn = document.querySelector("#toggle-details-btn");
  const extraInfo = document.querySelector("#extra-contact-info");
  if (!toggleBtn || !extraInfo) return;

  toggleBtn.addEventListener("click", () => {
    const isCurrentlyHidden = extraInfo.hasAttribute("hidden");
    if (isCurrentlyHidden) {
      extraInfo.removeAttribute("hidden");
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      extraInfo.setAttribute("hidden", "");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });
}

@@ -25,20 +59,23 @@ function initContactFormValidation() {

  const fields = Array.from(form.querySelectorAll("input, textarea, select"));

  function showError(field, message) {
    const errorEl =
  function getErrorElement(field) {
    return (
      field.parentElement?.querySelector(".error-message") ||
      document.querySelector(`#${field.id}-error`);
      (field.id ? document.querySelector(`#${field.id}-error`) : null)
    );
  }

  function showError(field, message) {
    const errorEl = getErrorElement(field);
    field.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearError(field) {
    const errorEl =
      field.parentElement?.querySelector(".error-message") ||
      document.querySelector(`#${field.id}-error`);
    const errorEl = getErrorElement(field);
    field.removeAttribute("aria-invalid");
    if (errorEl) {
      errorEl.textContent = "";
@@ -47,6 +84,7 @@ function initContactFormValidation() {

  function validateField(field) {
    const value = field.value.trim();

    if (field.hasAttribute("required") && !value) {
      showError(field, "This field is required.");
      return false;
@@ -82,13 +120,21 @@ function initContactFormValidation() {
    }
  });
}

async function initGitHubProfileCard() {
  const container = document.querySelector("#github-profile-card");
  if (!container) return;

  const username = container.dataset.username || "devyn869";
  const username = (container.dataset.username || "devyn869").trim() || "devyn869";
  const safeUsername = escapeHTML(username);
  const profileUrl = `https://github.com/${encodeURIComponent(username)}`;

  container.classList.add("card");
  container.setAttribute("aria-live", "polite");
  container.innerHTML = `<p class="status-message">Loading GitHub profile for @${escapeHTML(username)}...</p>`;
  container.innerHTML = `
    <h2>GitHub Profile</h2>
    <p class="status-message">Loading GitHub profile for @${safeUsername}...</p>
  `;

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
@@ -97,7 +143,7 @@ async function initGitHubProfileCard() {
    }

    const data = await response.json();
    const safeName = escapeHTML(data.name || data.login);
    const safeName = escapeHTML(data.name || data.login || username);
    const safeBio = escapeHTML(
      data.bio || "Front-end developer building accessible web experiences."
    );
@@ -106,17 +152,30 @@ async function initGitHubProfileCard() {
      : "";

    container.innerHTML = `
      <h2>GitHub Profile</h2>
      <div class="github-card">
        <h3>${safeName}</h3>
        <p class="github-handle">@${safeUsername}</p>
        <p class="github-bio">${safeBio}</p>
        ${safeLocation}
        <p>
          <a href="${escapeHTML(profileUrl)}" target="_blank" rel="noopener noreferrer">
            Open GitHub Profile
          </a>
        </p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `
      <h2>GitHub Profile</h2>
      <div class="github-error" role="alert">
        <p>Unable to load GitHub profile right now.</p>
        <p class="error-detail">${escapeHTML(error.message)}</p>
        <p>
          <a href="${escapeHTML(profileUrl)}" target="_blank" rel="noopener noreferrer">
            View @${safeUsername} on GitHub
          </a>
        </p>
      </div>
    `;
  }
@@ -128,9 +187,10 @@ function initDynamicList() {
  const dynamicList = document.getElementById("dynamic-list");
  const emptyMessage = document.getElementById("empty-message");

  if (!listForm || !listInput || !dynamicList || !emptyMessage) return;
  if (!listForm || !listInput || !dynamicList) return;

  function updateEmptyState() {
    if (!emptyMessage) return;
    const hasItems = dynamicList.children.length > 0;
    emptyMessage.classList.toggle("hidden", hasItems);
  }
@@ -169,16 +229,23 @@ function initDynamicList() {
    if (!removeButton) return;

    const listItem = removeButton.closest(".list-item");
    if (listItem) {
      listItem.remove();
      updateEmptyState();
    }
    if (!listItem) return;

    const nextItem = listItem.nextElementSibling;
    const prevItem = listItem.previousElementSibling;
    listItem.remove();
    updateEmptyState();

    const nextFocusTarget =
      nextItem?.querySelector(".remove-btn") ||
      prevItem?.querySelector(".remove-btn") ||
      listInput;
    nextFocusTarget?.focus();
  });

  updateEmptyState();
}

initDynamicList();
const WEATHER_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
@@ -228,15 +295,20 @@ async function initWeatherWidget() {

    const data = await response.json();
    const current = data.current || {};
    const condition = WEATHER_LABELS[current.weather_code] || `Code ${current.weather_code ?? "N/A"}`;
    const condition =
      WEATHER_LABELS[current.weather_code] ||
      `Code ${escapeHTML(current.weather_code ?? "N/A")}`;
    const tempText = formatRoundedNumber(current.temperature_2m, "°F");
    const feelsLikeText = formatRoundedNumber(current.apparent_temperature, "°F");
    const windText = formatRoundedNumber(current.wind_speed_10m, " mph");

    container.innerHTML = `
      <h2>Current Weather</h2>
      <div class="weather-card">
        <p class="weather-location"><strong>${escapeHTML(label)}</strong></p>
        <p class="weather-temp">${escapeHTML(Math.round(current.temperature_2m))}°F (feels like ${escapeHTML(Math.round(current.apparent_temperature))}°F)</p>
        <p class="weather-temp">${escapeHTML(tempText)} (feels like ${escapeHTML(feelsLikeText)})</p>
        <p class="weather-condition">${escapeHTML(condition)}</p>
        <p class="weather-wind">Wind: ${escapeHTML(Math.round(current.wind_speed_10m))} mph</p>
        <p class="weather-wind">Wind: ${escapeHTML(windText)}</p>
      </div>
    `;
  } catch (error) {
@@ -249,42 +321,12 @@ async function initWeatherWidget() {
    `;
  }
}
document.addEventListener("DOMContentLoaded", () => {
  if (typeof initMobileNav === "function") initMobileNav();
  if (typeof initContactFormValidation === "function") initContactFormValidation();
  if (typeof initGitHubProfileCard === "function") initGitHubProfileCard();
  if (typeof initWeatherWidget === "function") initWeatherWidget();
});
function initContactDetailsToggle() {
  const toggleBtn = document.querySelector("#toggle-details-btn");
  const extraInfo = document.querySelector("#extra-contact-info");
  if (!toggleBtn || !extraInfo) return;

  toggleBtn.addEventListener("click", () => {
    const isHidden = extraInfo.hasAttribute("hidden");
    if (isHidden) {
      extraInfo.removeAttribute("hidden");
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      extraInfo.setAttribute("hidden", "");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });
}
document.addEventListener("DOMContentLoaded", () => {
  if (typeof initMobileNav === "function") initMobileNav();
  if (typeof initContactFormValidation === "function") initContactFormValidation();
  if (typeof initContactDetailsToggle === "function") initContactDetailsToggle();
  if (typeof initGitHubProfileCard === "function") initGitHubProfileCard();
  if (typeof initWeatherWidget === "function") initWeatherWidget();
  initMobileNav();
  initContactDetailsToggle();
  initContactFormValidation();
  initDynamicList();
  initGitHubProfileCard();
  initWeatherWidget();
});
const profileCard = document.getElementById("github-profile-card");
if (profileCard) {
  const username = profileCard.dataset.username || "devyn869";
  profileCard.classList.add("card");
  profileCard.innerHTML = `
    <h2>GitHub Profile</h2>
    <p><strong>@${username}</strong></p>
    <p><a href="https://github.com/${username}" target="_blank" rel="noopener noreferrer">Open GitHub Profile</a></p>
  `;
}
