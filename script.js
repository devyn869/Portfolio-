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
    const safeBio = escapeHTML(data.bio || "Front-end developer building accessible web experiences.");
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
