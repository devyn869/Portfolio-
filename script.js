document.addEventListener("DOMContentLoaded", () => {
  initFooterYear();
  initMobileNav();
  initImprovementList();
  initContactDetailsToggle();
  initContactFormValidation();
  updateWeather();
});

function initFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initMobileNav() {
  const toggleBtn = document.getElementById("menu-toggle");
  const navEl = document.getElementById("primary-nav");

  if (!toggleBtn || !navEl) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navEl.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

function initImprovementList() {
  const formEl = document.getElementById("list-form");
  const inputEl = document.getElementById("list-input");
  const listEl = document.getElementById("dynamic-list");

  if (!formEl || !inputEl || !listEl) return;

  const STORAGE_KEY = "devyn_portfolio_improvement_list";
  let items = loadStoredItems(STORAGE_KEY);

  function saveAndRender() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }

    listEl.replaceChildren();

    items.forEach((itemText, index) => {
      const li = document.createElement("li");
      li.className = "improvement-list-item";

      const span = document.createElement("span");
      span.textContent = itemText;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-item-btn";
      deleteBtn.dataset.index = String(index);
      deleteBtn.setAttribute("aria-label", `Delete ${itemText}`);
      deleteBtn.textContent = "Delete";

      li.append(span, deleteBtn);
      listEl.appendChild(li);
    });
  }

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const trimmed = inputEl.value.trim();
    if (!trimmed) return;

    items.push(trimmed);
    inputEl.value = "";
    inputEl.focus();
    saveAndRender();
  });

  listEl.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-item-btn");
    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= items.length) return;

    items.splice(index, 1);
    saveAndRender();
  });

  saveAndRender();
}

function loadStoredItems(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => String(entry ?? "").trim())
      .filter((entry) => entry.length > 0);
  } catch {
    return [];
  }
}

function initContactDetailsToggle() {
  const toggleBtn = document.getElementById("toggle-details-btn");
  const detailsSection = document.getElementById("extra-contact-info");

  if (!toggleBtn || !detailsSection) return;

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    const nextExpanded = !isExpanded;
    toggleBtn.setAttribute("aria-expanded", String(nextExpanded));
    detailsSection.hidden = !nextExpanded;
    toggleBtn.textContent = nextExpanded
      ? "Hide Response Time & Direct Info"
      : "Show Response Time & Direct Info";
  });
}

function initContactFormValidation() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const messageInput = document.getElementById("message");
  const statusEl = document.getElementById("form-status");

  const fields = [nameInput, emailInput, phoneInput, messageInput].filter(Boolean);

  function setFieldState(field, errorMessage) {
    if (!field) return;
    const errorId = field.getAttribute("aria-describedby") || `${field.id}-error`;
    const errorEl = errorId ? document.getElementById(errorId) : null;
    const hasError = Boolean(errorMessage);

    field.setAttribute("aria-invalid", String(hasError));
    field.classList.toggle("input-error", hasError);

    if (errorEl) {
      errorEl.textContent = errorMessage || "";
    }
  }

  function validateField(field) {
    if (!field) return true;
    const value = field.value.trim();

    if (field === nameInput) {
      if (!value) {
        setFieldState(field, "Please enter your full name.");
        return false;
      }
      setFieldState(field, "");
      return true;
    }

    if (field === emailInput) {
      if (!value) {
        setFieldState(field, "Please enter your email address.");
        return false;
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        setFieldState(field, "Please enter a valid email address.");
        return false;
      }
      setFieldState(field, "");
      return true;
    }

    if (field === phoneInput) {
      if (!value) {
        setFieldState(field, "Please enter your phone number.");
        return false;
      }
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length < 7) {
        setFieldState(field, "Please enter a valid phone number.");
        return false;
      }
      setFieldState(field, "");
      return true;
    }

    if (field === messageInput) {
      if (!value) {
        setFieldState(field, "Please enter a message.");
        return false;
      }
      setFieldState(field, "");
      return true;
    }

    return true;
  }

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true" || field.value.trim()) {
        validateField(field);
      }
    });

    field.addEventListener("blur", () => {
      validateField(field);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalidField = null;
    let allValid = true;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid && !firstInvalidField) {
        firstInvalidField = field;
      }
      if (!valid) {
        allValid = false;
      }
    });

    if (!allValid) {
      if (statusEl) {
        statusEl.textContent = "";
      }
      firstInvalidField?.focus();
      return;
    }

    const selectedMethod =
      form.querySelector('input[name="contact-method"]:checked')?.value || "email";

    if (statusEl) {
      statusEl.textContent = `Thanks, ${nameInput.value.trim()}! Your message is ready—we'll follow up via ${selectedMethod}.`;
    }

    form.reset();
    fields.forEach((field) => setFieldState(field, ""));
  });
}

async function updateWeather() {
  const weatherEl = document.getElementById("weather-status");
  if (!weatherEl) return;

  // Independence, MO coordinates
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=39.0911&longitude=-94.4155&current=temperature_2m,weather_code&temperature_unit=fahrenheit";

  const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    61: "Light rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Light snow",
    73: "Moderate snow",
    75: "Heavy snow",
    95: "Thunderstorm"
  };

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

    const data = await response.json();
    const temp = Math.round(data.current.temperature_2m);
    const code = data.current.weather_code;
    const condition = weatherDescriptions[code] || "Current conditions";
    weatherStatus.innerHTML = `
  <span class="weather-temp">${temp}°F</span>
  <div class="weather-details">
    <span class="weather-condition">${condition}</span>
    <span class="weather-location">Independence, MO</span>
  </div>
`;


    weatherEl.textContent = `${temp}°F — ${condition} (Independence, MO)`;
  } catch (error) {
    console.error("Weather widget error:", error);
    weatherEl.textContent = "Weather updates available when connected.";
  }
}
function initImprovementList() {
  const formEl = document.getElementById("list-form");
  const inputEl = document.getElementById("list-input");
  const listEl = document.getElementById("dynamic-list");
  const errorEl = document.getElementById("list-error");

  if (!formEl || !inputEl || !listEl) return;

  const STORAGE_KEY = "devyn_portfolio_improvement_list";
  let items = loadStoredItems(STORAGE_KEY);

  function setListError(message) {
    const hasError = Boolean(message);
    inputEl.setAttribute("aria-invalid", String(hasError));
    inputEl.classList.toggle("input-error", hasError);
    if (errorEl) {
      errorEl.textContent = message || "";
    }
  }

  function saveAndRender() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }

    listEl.replaceChildren();

    items.forEach((itemText, index) => {
      const li = document.createElement("li");
      li.className = "improvement-list-item";

      const span = document.createElement("span");
      span.textContent = itemText;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-item-btn";
      deleteBtn.dataset.index = String(index);
      deleteBtn.setAttribute("aria-label", `Delete ${itemText}`);
      deleteBtn.textContent = "Delete";

      li.append(span, deleteBtn);
      listEl.appendChild(li);
    });
  }

  inputEl.addEventListener("input", () => {
    if (inputEl.value.trim()) {
      setListError("");
    }
  });

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const trimmed = inputEl.value.trim();

    if (!trimmed) {
      setListError("Please enter an improvement item before adding.");
      inputEl.focus();
      return;
    }

    setListError("");
    items.push(trimmed);
    inputEl.value = "";
    inputEl.focus();
    saveAndRender();
  });

  listEl.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-item-btn");
    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= items.length) return;

    items.splice(index, 1);
    saveAndRender();
  });

  saveAndRender();
}
