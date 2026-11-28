// this to check if author has numbers in it or some symbols
const AUTHOR_REGEX = /^[\p{L} .'-]+$/u;

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">");
}

export function validatePayload(data) {
  if (!data.title) return { error: "Title is required.", field: "title" };

  if (!data.author) return { error: "Author is required.", field: "author" };
  if (data.author.length < 2 || data.author.length > 100) {
    return { error: "Author must be between 2 and 100 characters.", field: "author" };
  }
  if (!AUTHOR_REGEX.test(data.author)) {
    return { error: "Author contains invalid characters.", field: "author" };
  }

  if (!Number.isInteger(data.pageNumber) || data.pageNumber <= 0) {
    return { error: "Pages must be a positive number.", field: "pageNumber" };
  }

  if (!data.country) return { error: "Country is required.", field: "country" };

  return null;
}

export function compareValues(a, b, key) {
  const va = a[key];
  const vb = b[key];

  if (va == null && vb == null) return 0;
  if (va == null) return 1;
  if (vb == null) return -1;

  if (typeof va === "number" && typeof vb === "number") {
    return va - vb;
  }

  return String(va).localeCompare(String(vb), undefined, { sensitivity: "base" });
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}