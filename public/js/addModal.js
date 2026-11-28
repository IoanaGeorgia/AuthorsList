import { openModal, closeModal } from "./modal.js";
import { validatePayload } from "./utils.js";

const addTriggerBtn = document.getElementById("addEntryBtn");
const addForm = document.getElementById("addEntry");
const deleteSection = document.getElementById("deleteEntry");
const submitAddBtn = document.getElementById("submitAddBtn");
const errorEl = document.getElementById("addErrorMsg");

let onCreatedCallback = null;
let addEndpoint = "/api/addEntry";

const URL_PARAMS = ["title", "author", "pageNumber", "country", "available"];

let urlWriteTimer = null;

function readFormFromURL() {
  const params = new URLSearchParams(location.search);
  if (params.get("modal") !== "add") return null;

  return {
    title: params.get("title") ?? "",
    author: params.get("author") ?? "",
    pageNumber: params.get("pageNumber") ?? "",
    country: params.get("country") ?? "",
    available: params.get("available") === "1",
  };
}

function writeFormToURL() {
  if (!addForm) return;

  const formData = new FormData(addForm);
  const params = new URLSearchParams(location.search);

  const values = {
    title: String(formData.get("title") ?? "").trim(),
    author: String(formData.get("author") ?? "").trim(),
    pageNumber: String(formData.get("pageNumber") ?? "").trim(),
    country: String(formData.get("country") ?? "").trim(),
    available: formData.get("available") === "on",
  };

  params.set("modal", "add");

  // if a parameter is not set, no need to use in the url
  for (const key of URL_PARAMS) {
    if (key === "available") {
      if (values.available) params.set("available", "1");
      else params.delete("available");
    } else {
      if (values[key]) params.set(key, values[key]);
      else params.delete(key);
    }
  }

  // for now no hash
  const newUrl = `${location.pathname}${params.toString() ? "?" + params.toString() : ""}`;
  // this so we no reload the page because we just want the url
  history.replaceState(null, "", newUrl);
}

// when the modal is closed, the url is cleared
function clearFormFromURL() {
  clearTimeout(urlWriteTimer);
  urlWriteTimer = null;

  const params = new URLSearchParams(location.search);
  URL_PARAMS.forEach((k) => params.delete(k));
  params.delete("modal");
  params.delete("id");
  const newUrl = `${location.pathname}${params.toString() ? "?" + params.toString() : ""}`;
  history.replaceState(null, "", newUrl);
}

function populateFormFromURL() {
  if (!addForm) return;
  const saved = readFormFromURL();
  if (!saved) return;

  addForm.elements.title.value = saved.title;
  addForm.elements.author.value = saved.author;
  addForm.elements.pageNumber.value = saved.pageNumber;
  addForm.elements.country.value = saved.country;
  addForm.elements.available.checked = saved.available;
}

function scheduleURLWrite() {
  clearTimeout(urlWriteTimer);
  urlWriteTimer = setTimeout(writeFormToURL, 250);
}

function showError(msg) {
  if (errorEl) errorEl.textContent = msg || "";
}

export function openAddModal() {
  if (!addForm) return;

  addForm.reset();
  showError("");
  if (submitAddBtn) submitAddBtn.disabled = false;

  if (deleteSection) deleteSection.style.display = "none";
  addForm.style.display = "flex";

  populateFormFromURL();

  openModal({
    onClose: () => {
      addForm.style.display = "none";
      if (deleteSection) deleteSection.style.display = "";
      showError("");
      clearFormFromURL();
    },
  });
}

export function openAddModalFromURL() {
  if (readFormFromURL() === null) return false;
  openAddModal();
  return true;
}

addTriggerBtn?.addEventListener("click", openAddModal);

addForm?.addEventListener("input", scheduleURLWrite);
addForm?.addEventListener("change", scheduleURLWrite);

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
    showError(validationError.error);
    return;
  }

  if (submitAddBtn) submitAddBtn.disabled = true;

  try {
    const res = await fetch(addEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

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