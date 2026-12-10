document.addEventListener("DOMContentLoaded", () => {
  initFooterYear();
  initMobileNav();
  initImprovementList();
  initWeatherWidget();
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

function initWeatherWidget() {
  const weatherEl = document.getElementById("weather-widget");
  if (!weatherEl) return;
  weatherEl.innerHTML = "<p>Weather updates available when connected.</p>";
}
