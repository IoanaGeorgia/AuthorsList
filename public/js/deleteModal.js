import { openModal, closeModal } from "./modal.js";
import { setParams, clearModalParams } from "./urlState.js";

const deleteEntryModalBtn = document.getElementById("deleteEntryModalBtn");
const deletePreview = document.getElementById("deletePreview");

let currentRecord = null;
let onDeletedCallback = null;
let getRecordsFn = () => [];
let deleteEndpointBase = "/api/delete";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
}

function renderPreview(record) {
  if (!deletePreview) return;

  deletePreview.innerHTML = `
    <p>ID: ${escapeHtml(record.id)}</p>
    <p>Title: ${escapeHtml(record.title)}</p>
    <p>Author: ${escapeHtml(record.author)}</p>
    <p>Pages: ${escapeHtml(record.pageNumber)}</p>
    <p>Country: ${escapeHtml(record.country)}</p>
    <p>Available: ${record.available ? "Yes" : "No"}</p>
  `;
}

export function openDeleteModal(record) {
  if (!record) return;

  currentRecord = record;
  renderPreview(record);

  if (deleteEntryModalBtn) {
    deleteEntryModalBtn.disabled = false;
  }

  setParams((p) => {
    p.set("modal", "delete");
    p.set("id", String(record.id));
  });

  openModal({
    onClose: () => {
      currentRecord = null;
      clearModalParams();
    },
  });
}

export function openDeleteModalFromURL() {
  const params = new URLSearchParams(location.search);
  if (params.get("modal") !== "delete") return false;
  const id = params.get("id");
  if (!id) return false;
  const record = getRecordsFn().find((r) => String(r.id) === String(id));
  if (!record) return false;
  openDeleteModal(record);
  return true;
}

document.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const id = deleteBtn.dataset.id;
  const records = getRecordsFn();
  const record = records.find((item) => String(item.id) === String(id));

  if (record) {
    openDeleteModal(record);
  }
});

deleteEntryModalBtn?.addEventListener("click", async () => {
  if (!currentRecord) return;

  const recordToDelete = currentRecord;
  deleteEntryModalBtn.disabled = true;
  deletePreview?.querySelector(".delete-error")?.remove();

  try {
    const res = await fetch(`${deleteEndpointBase}/${recordToDelete.id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    if (typeof onDeletedCallback === "function") {
      await onDeletedCallback(recordToDelete);
    }

    closeModal();
  } catch (err) {
    console.error("Delete failed:", err);
    if (deletePreview && !deletePreview.querySelector(".delete-error")) {
      deletePreview.insertAdjacentHTML(
        "beforeend",
        `<p class="delete-error">Could not delete entry.</p>`
      );
    }
    deleteEntryModalBtn.disabled = false;
  }
});

export function initDeleteModal({ getRecords, onDeleted, apiBase } = {}) {
  if (typeof getRecords === "function") getRecordsFn = getRecords;
  if (typeof onDeleted === "function") onDeletedCallback = onDeleted;
  if (apiBase) deleteEndpointBase = apiBase;
}