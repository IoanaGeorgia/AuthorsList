const modalOverlay = document.getElementById("modalOverlay");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModal");

let onCloseCallback = null;

function handleEscapeKey(e) {
  if (e.key === "Escape" && isModalOpen()) {
    closeModal();
  }
}

export function isModalOpen() {
  return Boolean(modalOverlay?.classList.contains("is-open"));
}

export function openModal({ onClose = null } = {}) {
  if (!modalOverlay) return;

  onCloseCallback = typeof onClose === "function" ? onClose : null;
  document.body.style.overflow = "hidden";
  modalOverlay.classList.add("is-open");
  document.addEventListener("keydown", handleEscapeKey);
}

export function closeModal() {
  if (!modalOverlay || !isModalOpen()) return;

  modalOverlay.classList.remove("is-open");
  document.body.style.overflow = "";
  document.removeEventListener("keydown", handleEscapeKey);

  const cb = onCloseCallback;
  onCloseCallback = null;
  if (cb) cb();
}

closeModalBtn?.addEventListener("click", closeModal);
cancelModalBtn?.addEventListener("click", closeModal);

modalOverlay?.addEventListener("click", (e) => {
  if (e.target === modalOverlay) {
    closeModal();
  }
});