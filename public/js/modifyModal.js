import { openModal, closeModal } from "./modal.js";
import { clearModalParams } from "./urlState.js";
import { validatePayload } from "./utils.js";

const modifyForm = document.getElementById("modifyEntry");
const deleteSection = document.getElementById("deleteEntry");
const addSection = document.getElementById("addEntry");
const submitModifyBtn = document.getElementById("submitModifyBtn");
const errorEl = document.getElementById("modifyErrorMsg");

let currentRecord = null;
let onUpdatedCallback = null;
let getRecordsFn = () => [];
let modifyEndpointBase = "/api/modifyEntry";

const URL_PARAMS = ["title", "author", "pageNumber", "country", "available"];

let urlWriteTimer = null;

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

function writeModifyFormToURL() {
  if (!modifyForm || !currentRecord) return;

  const formData = new FormData(modifyForm);
  const params = new URLSearchParams(location.search);

  params.set("modal", "modify");
  params.set("id", String(currentRecord.id));

  const values = {
    title: String(formData.get("title") ?? "").trim(),
    author: String(formData.get("author") ?? "").trim(),
    pageNumber: String(formData.get("pageNumber") ?? "").trim(),
    country: String(formData.get("country") ?? "").trim(),
    available: formData.get("available") === "on",
  };

  for (const key of URL_PARAMS) {
    if (key === "available") {
      if (values.available) params.set("available", "1");
      else params.delete("available");
    } else {
      if (values[key]) params.set(key, values[key]);
      else params.delete(key);
    }
  }

  const newUrl = `${location.pathname}${params.toString() ? "?" + params.toString() : ""}${location.hash}`;
  history.replaceState(null, "", newUrl);
}

function scheduleURLWrite() {
  clearTimeout(urlWriteTimer);
  urlWriteTimer = setTimeout(writeModifyFormToURL, 250);
}

function populateFormFromURL() {
  if (!modifyForm) return;
  const params = new URLSearchParams(location.search);

  if (params.has("title")) modifyForm.elements.title.value = params.get("title");
  if (params.has("author")) modifyForm.elements.author.value = params.get("author");
  if (params.has("pageNumber")) modifyForm.elements.pageNumber.value = params.get("pageNumber");
  if (params.has("country")) modifyForm.elements.country.value = params.get("country");
  if (params.has("available")) {
    modifyForm.elements.available.checked = params.get("available") === "1";
  }
}

// make sure there is not 2 modals opened at the same time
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

  writeModifyFormToURL();

  openModal({
    onClose: () => {
      clearTimeout(urlWriteTimer);
      urlWriteTimer = null;
      modifyForm.style.display = "none";
      restoreOtherSections();
      showError("");
      clearInvalidMarks();
      currentRecord = null;
      clearModalParams();
    },
  });
}

export function openModifyModalFromURL() {
  const params = new URLSearchParams(location.search);
  if (params.get("modal") !== "modify") return false;
  const id = params.get("id");
  if (!id) return false;
  const record = getRecordsFn().find((r) => String(r.id) === String(id));
  if (!record) return false;

  openModifyModal(record);
  populateFormFromURL();

  return true;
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

modifyForm?.addEventListener("input", scheduleURLWrite);
modifyForm?.addEventListener("change", scheduleURLWrite);

modifyForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentRecord) return;

  showError("");
  clearInvalidMarks();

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
    markInvalid(validationError.field);
    showError(validationError.error);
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
        console.log("Format is invalid");
      }
      throw new Error(message);
    }

    const result = await res.json();
    const updatedRecord = result.data ?? { ...currentRecord, ...payload };
    const updatedId = String(currentRecord.id);

    closeModal();

    if (typeof onUpdatedCallback === "function") {
      await onUpdatedCallback(updatedRecord);
    }

    requestAnimationFrame(() => {
      const nextEditBtn = document.querySelector(
        `.edit-btn[data-id="${CSS.escape(updatedId)}"]`
      );
      nextEditBtn?.focus({ preventScroll: true });
    });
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