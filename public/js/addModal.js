import { openModal, closeModal } from "./modal.js";

const addTriggerBtn = document.getElementById("addEntryBtn");
const addForm = document.getElementById("addEntry");
const deleteSection = document.getElementById("deleteEntry");
const submitAddBtn = document.getElementById("submitAddBtn");
const errorEl = document.getElementById("addErrorMsg");

let onCreatedCallback = null;
let addEndpoint = "/api/addEntry";

// this regex is to verify if author has numbers in it
// theoretically titles should have them
const AUTHOR_REGEX = /^[\p{L} .'-]+$/u;

function showError(msg) {
  if (errorEl) errorEl.textContent = msg || "";
}

function validatePayload(data) {
  if (!data.title) return "Title is required.";

  if (!data.author) return "Author is required.";
  if (data.author.length < 2 || data.author.length > 100) {
    return "Author must be between 2 and 100 characters.";
  }
  if (!AUTHOR_REGEX.test(data.author)) {
    return "Author contains invalid characters.";
  }

  if (!Number.isInteger(data.pageNumber) || data.pageNumber <= 0) {
    return "Pages must be a positive number.";
  }
  if (!data.country) return "Country is required.";

  return null;
}

export function openAddModal() {
  if (!addForm) return;

  addForm.reset();
  showError("");
  if (submitAddBtn) submitAddBtn.disabled = false;

  if (deleteSection) deleteSection.style.display = "none";
  addForm.style.display = "flex";

  openModal({
    onClose: () => {
      addForm.style.display = "none";
      if (deleteSection) deleteSection.style.display = "";
      showError("");
    },
  });
}

addTriggerBtn?.addEventListener("click", openAddModal);

addForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError("");

  const formData = new FormData(addForm);
  const payload = {
    title: String(formData.get("title") ?? "").trim(),
    author: String(formData.get("author") ?? "").trim(),
    pageNumber: Number(formData.get("pageNumber")),
    country: String(formData.get("country") ?? "").trim(),
    available: formData.get("available") === "on" ? 1 : 0,
  };

  const validationError = validatePayload(payload);
  if (validationError) {
    showError(validationError);
    return;
  }

  if (submitAddBtn) submitAddBtn.disabled = true;

  try {
    const res = await fetch(addEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const result = await res.json();
    const createdRecord = result.data ?? result;

    closeModal();

    if (typeof onCreatedCallback === "function") {
      await onCreatedCallback(createdRecord);
    }
  } catch (err) {
    console.error("Add failed:", err);
    showError("Could not add entry.");
    if (submitAddBtn) submitAddBtn.disabled = false;
  }
});

export function initAddModal({ onCreated, apiEndpoint } = {}) {
  if (typeof onCreated === "function") onCreatedCallback = onCreated;
  if (apiEndpoint) addEndpoint = apiEndpoint;
}