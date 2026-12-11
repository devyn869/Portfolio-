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
  const errorEl = document.getElementById("list-error");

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

    if (!trimmed) {
      if (errorEl) {
        errorEl.textContent = "Please enter an item before clicking Add Item.";
      }
      inputEl.setAttribute("aria-invalid", "true");
      inputEl.focus();
      return;
    }

    if (errorEl) {
      errorEl.textContent = "";
    }
    inputEl.removeAttribute("aria-invalid");

    items.push(trimmed);
    inputEl.value = "";
    saveAndRender();
    inputEl.focus();
  });

  listEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("delete-item-btn")) return;

    const index = Number(target.dataset.index);
    if (!Number.isNaN(index)) {
      items.splice(index, 1);
      saveAndRender();
    }
  });

  saveAndRender();
}

function loadStoredItems(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function initContactDetailsToggle() {
  const toggleBtn = document.getElementById("toggle-contact-details");
  const detailsBox = document.getElementById("contact-details-box");
  if (!toggleBtn || !detailsBox) return;

  toggleBtn.addEventListener("click", () => {
    const isHidden = detailsBox.hasAttribute("hidden");
    if (isHidden) {
      detailsBox.removeAttribute("hidden");
      toggleBtn.textContent = "Hide Contact Details";
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      detailsBox.setAttribute("hidden", "");
      toggleBtn.textContent = "Show Contact Details";
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });
}

function initContactFormValidation() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const statusEl = document.getElementById("contact-form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let isValid = true;

    // Validate Name
    if (nameInput && nameError) {
      if (!nameInput.value.trim()) {
        nameError.textContent = "Please enter your name.";
        nameInput.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        nameError.textContent = "";
        nameInput.removeAttribute("aria-invalid");
      }
    }

    // Validate Email
    if (emailInput && emailError) {
      const emailVal = emailInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        emailError.textContent = "Please enter your email address.";
        emailInput.setAttribute("aria-invalid", "true");
        isValid = false;
      } else if (!emailPattern.test(emailVal)) {
        emailError.textContent = "Please enter a valid email address.";
        emailInput.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        emailError.textContent = "";
        emailInput.removeAttribute("aria-invalid");
      }
    }
const phoneInput = document.getElementById("phone");
const phoneError = document.getElementById("phone-error");

if (phoneInput && phoneError) {
  const phoneVal = phoneInput.value.trim();
  phoneError.textContent = "";
  phoneInput.classList.remove("input-error");
  phoneInput.setAttribute("aria-invalid", "false");

  // Validate if the user entered a phone number (or selected Phone as preferred contact)
  const phoneMethod = document.getElementById("method-phone");
  const isPhonePreferred = phoneMethod && phoneMethod.checked;
  const phonePattern = /^\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;

  if (phoneVal === "" && isPhonePreferred) {
    phoneError.textContent = "Please enter your phone number since Phone is selected.";
    phoneInput.classList.add("input-error");
    phoneInput.setAttribute("aria-invalid", "true");
    isValid = false;
  } else if (phoneVal !== "" && !phonePattern.test(phoneVal)) {
    phoneError.textContent = "Please enter a valid 10-digit phone number (e.g., 123-456-7890).";
    phoneInput.classList.add("input-error");
    phoneInput.setAttribute("aria-invalid", "true");
    isValid = false;
  }
}
    // Validate Message
    if (messageInput && messageError) {
      if (!messageInput.value.trim()) {
        messageError.textContent = "Please enter a message.";
        messageInput.setAttribute("aria-invalid", "true");
        isValid = false;
      } else {
        messageError.textContent = "";
        messageInput.removeAttribute("aria-invalid");
      }
    }

    if (!isValid) {
      if (statusEl) {
        statusEl.textContent = "Please fix the errors above before sending.";
      }
      return;
    }

    if (statusEl) {
      statusEl.textContent = "Thanks for reaching out! Your message has been validated.";
    }
    form.reset();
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

    weatherEl.innerHTML = `
      <span class="weather-temp">${temp}°F</span>
      <div class="weather-details">
        <span class="weather-condition">${condition}</span>
        <span class="weather-location">Independence, MO</span>
      </div>
    `;
  } catch (error) {
    console.error("Weather widget error:", error);
    weatherEl.textContent = "Weather updates available when connected.";
  }
}
