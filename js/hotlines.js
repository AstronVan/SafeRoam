/**
 * SafeRoam Emergency Hotlines Interactive Controller
 * Dynamically maps and renders hotlines from window.SafeRoamHotlines
 * Matches visual design mockup with category filter pills and lime accents.
 */

const THEME_TINTS = [
  "card-tint-navy",
  "card-tint-brown",
  "card-tint-forest",
  "card-tint-burgundy",
  "card-tint-purple",
  "card-tint-teal"
];

// Normalized Category Mapping to match mockup pill titles
const CATEGORY_MAP = [
  { id: "all", label: "ALL SERVICES" },
  { id: "national-emergency", label: "NATIONAL", aliases: ["national", "national emergency"] },
  { id: "tourist-helplines", label: "TOURIST DESKS", aliases: ["tourist", "tourist helplines"] },
  { id: "women-child-safety", label: "WOMEN & CHILD", aliases: ["women", "child", "women & child"] },
  { id: "medical-health", label: "MEDICAL & HEALTH", aliases: ["medical", "health", "hospital"] },
  { id: "other-support", label: "OTHER SUPPORT", aliases: ["other", "transit", "cyber", "traffic"] }
];

let activeHotlinesCategory = "all";

document.addEventListener("DOMContentLoaded", () => {
  initHotlinesDirectory();
});

/**
 * Initialize Category Filter Pills & Initial Render
 */
function initHotlinesDirectory() {
  const pillsContainer = document.getElementById("hotlines-filter-pills");
  const cardsContainer = document.getElementById("hotlines-cards-container");

  if (!cardsContainer) return;

  // Build filter pills dynamically if container exists
  if (pillsContainer) {
    pillsContainer.innerHTML = CATEGORY_MAP.map((cat) => `
      <button
        type="button"
        class="hotlines-pill-btn ${cat.id === activeHotlinesCategory ? "active" : ""}"
        data-cat-id="${cat.id}"
      >
        ${cat.label}
      </button>
    `).join("");

    // Attach click listeners to pills
    const pillButtons = pillsContainer.querySelectorAll(".hotlines-pill-btn");
    pillButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        pillButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeHotlinesCategory = btn.getAttribute("data-cat-id") || "all";
        renderHotlinesCards();
      });
    });
  }

  // Initial render
  renderHotlinesCards();
}

/**
 * Render Hotline Cards from existing dataset (window.SafeRoamHotlines)
 */
function renderHotlinesCards() {
  const container = document.getElementById("hotlines-cards-container");
  if (!container) return;

  const dataset = window.SafeRoamHotlines || [];
  let matchingContacts = [];

  dataset.forEach((group) => {
    const groupId = (group.categoryId || "").toLowerCase();
    const groupName = (group.category || "").toLowerCase();

    // Check if group matches active category
    const isMatch = activeHotlinesCategory === "all" ||
      groupId === activeHotlinesCategory ||
      groupId.includes(activeHotlinesCategory) ||
      (activeHotlinesCategory === "national-emergency" && (groupId.includes("national") || groupName.includes("national"))) ||
      (activeHotlinesCategory === "tourist-helplines" && (groupId.includes("tourist") || groupName.includes("tourist"))) ||
      (activeHotlinesCategory === "women-child-safety" && (groupId.includes("women") || groupName.includes("women") || groupName.includes("child"))) ||
      (activeHotlinesCategory === "medical-health" && (groupId.includes("medical") || groupName.includes("medical") || groupName.includes("health"))) ||
      (activeHotlinesCategory === "other-support" && (groupId.includes("other") || groupName.includes("transit") || groupName.includes("support")));

    if (isMatch && Array.isArray(group.contacts)) {
      group.contacts.forEach((contact) => {
        matchingContacts.push({
          ...contact,
          categoryName: group.category
        });
      });
    }
  });

  if (matchingContacts.length === 0) {
    container.innerHTML = `
      <div class="hotlines-empty-state">
        <h3>No helplines found</h3>
        <p>Try selecting "ALL SERVICES" to view the complete directory.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = matchingContacts.map((contact, index) => {
    const tintClass = THEME_TINTS[index % THEME_TINTS.length];
    const rawNumber = contact.number || "112";
    // Clean display number for the card (show primary number if multiple)
    const displayNumber = rawNumber.split("/")[0].trim();
    const cleanDialNumber = displayNumber.replace(/[^\d+]/g, "");
    const telHref = contact.telLink || `tel:${cleanDialNumber}`;

    return `
      <article class="hotline-card-box ${tintClass}">
        <div class="hotline-card-top">
          <h3 class="hotline-card-title">${escapeHtml(contact.name)}</h3>
          <div class="hotline-number-strip">
            <div class="hotline-num-left">
              <svg class="phone-lime-svg" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.45-5.15-3.76-6.59-6.59l1.97-1.57c.28-.28.37-.69.25-1.02A11.36 11.36 0 0 1 8.5 4.32c0-.55-.45-1-1-1H4.11c-.55 0-1 .45-1 1C3.11 13.56 10.44 20.89 19.44 20.89c.55 0 1-.45 1-1v-3.41c0-.55-.45-1-1-1z"/>
              </svg>
              <span class="hotline-num-text">${escapeHtml(displayNumber)}</span>
            </div>
            <button
              type="button"
              class="btn-card-copy"
              onclick="copyCardNumber(this, '${escapeHtml(cleanDialNumber)}')"
              title="Copy number to clipboard"
              aria-label="Copy ${escapeHtml(displayNumber)}"
            >
              <span class="copy-square-icon" aria-hidden="true"></span>
              <span class="copy-text-label">Copy</span>
            </button>
          </div>
        </div>
        <a href="${telHref}" class="btn-card-call" aria-label="Call ${escapeHtml(contact.name)} at ${escapeHtml(displayNumber)}">
          Call
        </a>
      </article>
    `;
  }).join("");
}

/**
 * Copy phone number to clipboard with visual feedback
 */
window.copyCardNumber = function (btn, numberToCopy) {
  if (!numberToCopy) return;

  const copyTextLabel = btn.querySelector(".copy-text-label");
  const performFallbackCopy = () => {
    const textarea = document.createElement("textarea");
    textarea.value = numberToCopy;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      showCopiedFeedback();
    } catch (e) {}
    document.body.removeChild(textarea);
  };

  const showCopiedFeedback = () => {
    btn.classList.add("copied");
    if (copyTextLabel) copyTextLabel.textContent = "Copied!";
    setTimeout(() => {
      btn.classList.remove("copied");
      if (copyTextLabel) copyTextLabel.textContent = "Copy";
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(numberToCopy).then(showCopiedFeedback).catch(performFallbackCopy);
  } else {
    performFallbackCopy();
  }
};

/**
 * Simple HTML escaping utility
 */
function escapeHtml(str) {
  if (!str) return "";
  return str
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
