function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initMobileNav() {
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  if (!navToggle || !navMenu) return;

  navToggle.addEventListener("click", () => {
    const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navMenu.classList.toggle("is-open", !isExpanded);
  });
}

function initContactFormValidation() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const fields = Array.from(form.querySelectorAll("input, textarea, select"));

  function showError(field, message) {
    const errorEl =
      field.parentElement?.querySelector(".error-message") ||
      document.querySelector(`#${field.id}-error`);
    field.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearError(field) {
    const errorEl =
      field.parentElement?.querySelector(".error-message") ||
      document.querySelector(`#${field.id}-error`);
    field.removeAttribute("aria-invalid");
    if (errorEl) {
      errorEl.textContent = "";
    }
  }

  function validateField(field) {
    const value = field.value.trim();
    if (field.hasAttribute("required") && !value) {
      showError(field, "This field is required.");
      return false;
    }

    if (field.type === "email" && value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        showError(field, "Please enter a valid email address.");
        return false;
      }
    }

    clearError(field);
    return true;
  }

  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    const isFormValid = fields.every((field) => validateField(field));
    if (!isFormValid) {
      event.preventDefault();
      const firstInvalid = fields.find((field) => field.getAttribute("aria-invalid") === "true");
      firstInvalid?.focus();
    }
  });
}
async function initGitHubProfileCard() {
  const container = document.querySelector("#github-profile-card");
  if (!container) return;

  const username = container.dataset.username || "devyn869";
  container.setAttribute("aria-live", "polite");
  container.innerHTML = `<p class="status-message">Loading GitHub profile for @${escapeHTML(username)}...</p>`;

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
    if (!response.ok) {
      throw new Error(`GitHub API responded with status ${response.status}`);
    }

    const data = await response.json();
    const safeName = escapeHTML(data.name || data.login);
    const safeBio = escapeHTML(
      data.bio || "Front-end developer building accessible web experiences."
    );
    const safeLocation = data.location
      ? `<p class="github-location">${escapeHTML(data.location)}</p>`
      : "";

    container.innerHTML = `
      <div class="github-card">
        <h3>${safeName}</h3>
        <p class="github-bio">${safeBio}</p>
        ${safeLocation}
      </div>
    `;
  } catch (error) {
    container.innerHTML = `
      <div class="github-error" role="alert">
        <p>Unable to load GitHub profile right now.</p>
        <p class="error-detail">${escapeHTML(error.message)}</p>
      </div>
    `;
  }
}

function initDynamicList() {
  const listForm = document.getElementById("list-form");
  const listInput = document.getElementById("list-input");
  const dynamicList = document.getElementById("dynamic-list");
  const emptyMessage = document.getElementById("empty-message");

  if (!listForm || !listInput || !dynamicList || !emptyMessage) return;

  function updateEmptyState() {
    const hasItems = dynamicList.children.length > 0;
    emptyMessage.classList.toggle("hidden", hasItems);
  }

  listForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const itemText = listInput.value.trim();
    if (!itemText) {
      listInput.focus();
      return;
    }

    const listItem = document.createElement("li");
    listItem.className = "list-item";

    const labelSpan = document.createElement("span");
    labelSpan.textContent = itemText;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${itemText}`);

    listItem.append(labelSpan, removeButton);
    dynamicList.appendChild(listItem);

    listInput.value = "";
    listInput.focus();
    updateEmptyState();
  });

  dynamicList.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-btn");
    if (!removeButton) return;

    const listItem = removeButton.closest(".list-item");
    if (listItem) {
      listItem.remove();
      updateEmptyState();
    }
  });

  updateEmptyState();
}

initDynamicList();
const WEATHER_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  85: "Snow showers",
  95: "Thunderstorm"
};

async function initWeatherWidget() {
  const container = document.querySelector("#weather-widget");
  if (!container) return;

  const lat = container.dataset.lat || "39.0911";
  const lon = container.dataset.lon || "-94.4155";
  const label = container.dataset.location || "Local Weather";

  container.setAttribute("aria-live", "polite");
  container.innerHTML = `
    <h2>Current Weather</h2>
    <p class="status-message">Loading weather for ${escapeHTML(label)}...</p>
  `;

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
      `&longitude=${encodeURIComponent(lon)}` +
      `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&temperature_unit=fahrenheit&wind_speed_unit=mph`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API responded with status ${response.status}`);
    }

    const data = await response.json();
    const current = data.current || {};
    const condition = WEATHER_LABELS[current.weather_code] || `Code ${current.weather_code ?? "N/A"}`;

    container.innerHTML = `
      <h2>Current Weather</h2>
      <div class="weather-card">
        <p class="weather-location"><strong>${escapeHTML(label)}</strong></p>
        <p class="weather-temp">${escapeHTML(Math.round(current.temperature_2m))}°F (feels like ${escapeHTML(Math.round(current.apparent_temperature))}°F)</p>
        <p class="weather-condition">${escapeHTML(condition)}</p>
        <p class="weather-wind">Wind: ${escapeHTML(Math.round(current.wind_speed_10m))} mph</p>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `
      <h2>Current Weather</h2>
      <div class="weather-error" role="alert">
        <p>Unable to load weather right now.</p>
        <p class="error-detail">${escapeHTML(error.message)}</p>
      </div>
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
fetch("https://api.github.com/users/devyn869")
  .then((response) => response.json())
  .then((data) => {
    const card = document.querySelector(".card, #github-profile-card");
    if (!card || !data.avatar_url) return;

    const img = document.createElement("img");
    img.src = data.avatar_url;
    img.alt = `${data.login} GitHub profile picture`;
    img.className = "github-avatar";
    card.prepend(img);
  })
  .catch((err) => console.error("Could not load GitHub avatar:", err));
