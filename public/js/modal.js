const modalOverlay = document.getElementById("modalOverlay");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModal");

let onCloseCallback = null;
let previouslyFocusedElement = null;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");


// as task mentioned, close on ESC is available 
function handleEscapeKey(e) {
  if (e.key === "Escape" && isModalOpen()) {
    closeModal();
  }
}

function getFocusableElements() {
  if (!modalOverlay) return [];
  return Array.from(modalOverlay.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    // here check if any parent is set to display none or if any element already focused
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

function handleFocusTrap(e) {
  if (e.key !== "Tab" || !isModalOpen()) return;

  const focusable = getFocusableElements();
  if (focusable.length === 0) {
    e.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (e.shiftKey) {
    if (active === first || !modalOverlay.contains(active)) {
      e.preventDefault();
      last.focus();
    }
  } else {
    if (active === last || !modalOverlay.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  }
}

export function isModalOpen() {
  return Boolean(modalOverlay?.classList.contains("is-open"));
}

// scrollbar-gutters:stable css property has issues on Chrome and leaves a white line
// I manually stop the scroll and manually calculate scrollbar

function setBodyScrollLock(locked) {
  const html = document.documentElement;
  const body = document.body;

  if (locked) {
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
  } else {
    html.style.overflow = "";
    body.style.overflow = "";
    body.style.paddingRight = "";
  }
}

export function openModal({ onClose = null } = {}) {
  if (!modalOverlay) return;

  previouslyFocusedElement = document.activeElement;
  onCloseCallback = typeof onClose === "function" ? onClose : null;

  setBodyScrollLock(true);
  modalOverlay.setAttribute("aria-hidden", "false");
  modalOverlay.classList.add("is-open");

  document.addEventListener("keydown", handleEscapeKey);
  document.addEventListener("keydown", handleFocusTrap);

  requestAnimationFrame(() => {
    const focusable = getFocusableElements();
    if (focusable.length > 0) {
      focusable[0].focus();
    } else {
      modalOverlay.setAttribute("tabindex", "-1");
      modalOverlay.focus();
    }
  });
}

export function closeModal() {
  if (!modalOverlay || !isModalOpen()) return;

  modalOverlay.classList.remove("is-open");
  document.removeEventListener("keydown", handleEscapeKey);
  document.removeEventListener("keydown", handleFocusTrap);

  // i used this time to sync with the transition
  setTimeout(() => {
    if (!isModalOpen()) {
      setBodyScrollLock(false);
    }
  }, 250);

  if (previouslyFocusedElement && typeof previouslyFocusedElement.focus === "function") {
    previouslyFocusedElement.focus();
  }
  previouslyFocusedElement = null;
  modalOverlay.setAttribute("aria-hidden", "true");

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