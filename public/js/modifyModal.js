import { openModal, closeModal } from "./modal.js";

const modifyForm = document.getElementById("modifyEntry");
const deleteSection = document.getElementById("deleteEntry");
const addSection = document.getElementById("addEntry");
const submitModifyBtn = document.getElementById("submitModifyBtn");
const errorEl = document.getElementById("modifyErrorMsg");

let currentRecord = null;
let onUpdatedCallback = null;
let getRecordsFn = () => [];
let modifyEndpointBase = "/api/modifyEntry";

const AUTHOR_REGEX = /^[\p{L} .'-]+$/u;

function showError(msg) {
  if (errorEl) errorEl.textContent = msg || "";
}

function clearInvalidMarks() {
  modifyForm?.querySelectorAll(".is-invalid").forEach((el) => {
    el.classList.remove("is-invalid");
  });
}

function markInvalid(fieldName) {
  const input = modifyForm?.elements?.[fieldName];
  if (input) input.classList.add("is-invalid");
}

function fillForm(record) {
  if (!modifyForm || !record) return;

  if (modifyForm.elements.title) modifyForm.elements.title.value = record.title ?? "";
  if (modifyForm.elements.author) modifyForm.elements.author.value = record.author ?? "";
  if (modifyForm.elements.pageNumber) {
    modifyForm.elements.pageNumber.value = record.pageNumber ?? "";
  }
  if (modifyForm.elements.country) modifyForm.elements.country.value = record.country ?? "";
  if (modifyForm.elements.available) {
    modifyForm.elements.available.checked = Boolean(record.available);
  }
}

function validatePayload(data) {
  clearInvalidMarks();

  if (!data.title) {
    markInvalid("title");
    return "Title is required.";
  }

  if (!data.author) {
    markInvalid("author");
    return "Author is required.";
  }
  if (data.author.length < 2 || data.author.length > 100 || !AUTHOR_REGEX.test(data.author)) {
    markInvalid("author");
    return "Author contains invalid characters or length.";
  }

  if (!Number.isInteger(data.pageNumber) || data.pageNumber <= 0) {
    markInvalid("pageNumber");
    return "Pages must be a positive number.";
  }

  if (!data.country) {
    markInvalid("country");
    return "Country is required.";
  }

  return null;
}

function hideOtherSections() {
  if (deleteSection) deleteSection.style.display = "none";
  if (addSection) addSection.style.display = "none";
}

function restoreOtherSections() {
  if (deleteSection) deleteSection.style.display = "";
  if (addSection) addSection.style.display = "";
}

export function openModifyModal(record) {
  if (!record || !modifyForm) return;

  currentRecord = record;
  clearInvalidMarks();
  showError("");
  fillForm(record);

  if (submitModifyBtn) submitModifyBtn.disabled = false;

  hideOtherSections();
  modifyForm.style.display = "flex";

  openModal({
    onClose: () => {
      modifyForm.style.display = "none";
      restoreOtherSections();
      showError("");
      clearInvalidMarks();
      currentRecord = null;
    },
  });
}

document.addEventListener("click", (e) => {
  const modifyBtn = e.target.closest(".edit-btn");
  if (!modifyBtn) return;

  const id = modifyBtn.dataset.id;
  const records = getRecordsFn();
  const record = records.find((item) => String(item.id) === String(id));

  if (record) {
    openModifyModal(record);
  }
});

modifyForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentRecord) return;

  showError("");

  const formData = new FormData(modifyForm);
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

  if (submitModifyBtn) submitModifyBtn.disabled = true;

  try {
    const res = await fetch(`${modifyEndpointBase}/${currentRecord.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let message = `HTTP ${res.status}`;
      try {
        const errData = await res.json();
        if (errData?.error) message = errData.error;
      } catch {
        console.log("Format is invalid")
      }
      throw new Error(message);
    }

    const result = await res.json();
    const updatedRecord = result.data ?? { ...currentRecord, ...payload };

    closeModal();

    if (typeof onUpdatedCallback === "function") {
      await onUpdatedCallback(updatedRecord);
    }
  } catch (err) {
    console.error("Modify failed:", err);
    showError(err.message || "Could not update entry.");
    if (submitModifyBtn) submitModifyBtn.disabled = false;
  }
});

export function initModifyModal({ getRecords, onUpdated, apiBase } = {}) {
  if (typeof getRecords === "function") getRecordsFn = getRecords;
  if (typeof onUpdated === "function") onUpdatedCallback = onUpdated;
  if (apiBase) modifyEndpointBase = apiBase;
}