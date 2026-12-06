function escapeHTML(str) {
  return String(str)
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

    if (field.minLength > 0 && value && value.length < field.minLength) {
      showError(field, `Please enter at least ${field.minLength} characters.`);
      return false;
    }

    clearError(field);
    return true;
  }

  fields.forEach((field) => {
    ["input", "blur"].forEach((eventName) => {
      field.addEventListener(eventName, () => {
        validateField(field);
      });
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const statusEl = document.getElementById("form-status");
    if (statusEl) statusEl.textContent = "";

    let isFormValid = true;
    let firstInvalidField = null;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid) {
        isFormValid = false;
        if (!firstInvalidField) firstInvalidField = field;
      }
    });

    if (!isFormValid) {
      firstInvalidField.focus();
      return;
    }

    if (statusEl) {
      statusEl.textContent = "Thank you! Your message has been submitted.";
    }

    form.reset();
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
      <article class="github-card">
        <img
          src="${escapeHTML(data.avatar_url)}"
          alt="Avatar for ${safeName}"
          class="github-avatar"
          width="72"
          height="72"
        />
        <div class="github-details">
          <h3><a href="${escapeHTML(data.html_url)}" target="_blank" rel="noopener noreferrer">${safeName}</a></h3>
          <p class="github-handle">@${escapeHTML(data.login)}</p>
          <p class="github-bio">${safeBio}</p>
          ${safeLocation}
          <p class="github-stats">
            <strong>${escapeHTML(data.public_repos)}</strong> Public Repos &middot;
            <strong>${escapeHTML(data.followers)}</strong> Followers
          </p>
        </div>
      </article>
    `;
  } catch (error) {
    container.innerHTML = `
      <div class="github-error" role="alert">
        <p>Unable to load GitHub profile right now.</p>
        <p class="error-detail">${escapeHTML(error.message)}</p>
      </div>
    `;
  }
document.addEventListener("DOMContentLoaded", () => {
  const highlightForm = document.querySelector("#add-highlight-form");
  const highlightInput = document.querySelector("#highlight-input");
  const highlightList = document.querySelector("#interactive-list");

  if (!highlightForm || !highlightInput || !highlightList) return;

  highlightForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = highlightInput.value.trim();
    if (!text) return;

    const item = document.createElement("li");
    item.className = "list-row";

    const label = document.createElement("span");
    label.textContent = text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", "Delete item");
    deleteBtn.textContent = "Delete";

    item.append(label, deleteBtn);
    highlightList.appendChild(item);

    highlightInput.value = "";
    highlightInput.focus();
  });

  highlightList.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-btn");
    if (!deleteBtn) return;
    deleteBtn.closest("li")?.remove();
  });
});

