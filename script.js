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
  if (!field) return;
  field.setAttribute("aria-invalid", "true");
  field.classList.add("is-invalid");

  const errorEl = getErrorElement(field);
  if (errorEl) {
    errorEl.textContent = message;
  }
}

/**
 * Clears validation state and message for a form field.
 * @param {HTMLElement} field - Form control element.
 */
function clearFieldError(field) {
  if (!field) return;
  field.removeAttribute("aria-invalid");
  field.classList.remove("is-invalid");

  const errorEl = getErrorElement(field);
  if (errorEl) {
    errorEl.textContent = "";
  }
}

/**
 * Initializes add, delete, and localStorage persistence for the improvement list.
 */
function initDynamicList() {
  const listEl = document.getElementById("dynamic-list");
  const formEl = document.getElementById("list-form");
  const inputEl = document.getElementById("list-input");

  if (!listEl || !formEl || !inputEl) return;

  const STORAGE_KEY = "devyn_portfolio_improvement_list_v1";

  function parseListItems(raw) {
    if (!raw || typeof raw !== "string") return null;
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed
        .map((entry) => String(entry ?? "").trim())
        .filter((entry) => entry.length > 0);
    } catch {
      return null;
    }
  }

  function loadInitialItems() {
    let savedRaw = null;
    try {
      savedRaw = localStorage.getItem(STORAGE_KEY);
    } catch {
      savedRaw = null;
    }

    const fromStorage = parseListItems(savedRaw);
    if (fromStorage) return fromStorage;

    const fromDataAttr = parseListItems(listEl.dataset.items);
    if (fromDataAttr) return fromDataAttr;

    return [];
  }

  let items = loadInitialItems();

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or restricted storage errors
    }
  }

  function renderList() {
    listEl.replaceChildren();

    items.forEach((itemText, index) => {
      const li = document.createElement("li");
      li.className = "improvement-item";

      const labelSpan = document.createElement("span");
      labelSpan.className = "improvement-text";
      labelSpan.textContent = itemText;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-item-btn";
      deleteBtn.dataset.index = String(index);
      deleteBtn.setAttribute("aria-label", `Delete ${itemText}`);
      deleteBtn.textContent = "Delete";

      li.append(labelSpan, deleteBtn);
      listEl.appendChild(li);
    });
  }

  inputEl.addEventListener("input", () => {
    clearFieldError(inputEl);
  });

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const trimmed = inputEl.value.trim();

    if (!trimmed) {
      showFieldError(inputEl, "Please enter an item before adding.");
      inputEl.focus();
      return;
    }

    clearFieldError(inputEl);
    items.push(trimmed);
    saveItems();
    renderList();

    inputEl.value = "";
    inputEl.focus();
  });

  listEl.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-item-btn");
    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.index);
    if (!Number.isInteger(index) || index < 0 || index >= items.length) return;

    items.splice(index, 1);
    saveItems();
    renderList();
  });

  renderList();
}

document.addEventListener("DOMContentLoaded", () => {
  initDynamicList();
});
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("list-form");
  const input = document.getElementById("list-input");
  const list = document.getElementById("dynamic-list");

  if (!form || !input || !list) return;

  const STORAGE_KEY = "improvementItems";
  let items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  function saveAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    list.innerHTML = "";

    items.forEach((text, index) => {
      const li = document.createElement("li");

      const span = document.createElement("span");
      span.textContent = text;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "Delete";
      delBtn.dataset.index = String(index);

      li.append(span, delBtn);
      list.appendChild(li);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;

    items.push(value);
    input.value = "";
    saveAndRender();
  });

  list.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-index]");
    if (!btn) return;

    const index = Number(btn.dataset.index);
    items.splice(index, 1);
    saveAndRender();
  });

  saveAndRender();
});
