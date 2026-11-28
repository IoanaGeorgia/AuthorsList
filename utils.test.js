import { describe, it, expect } from "vitest";
import { escapeHtml, validatePayload, compareValues, formatDate } from "./public/js/utils.js";

// tests for escapeHtml
describe("escapeHtml", () => {
  it("escapes < and >", () => {
    expect(escapeHtml("<script>")).toBe("<script>");
  });

  it("escapes &", () => {
    expect(escapeHtml("a & b")).toBe("a & b");
  });

  it("escapes combinations", () => {
    expect(escapeHtml("<a & b>")).toBe("<a & b>");
  });

  it("returns empty string for null", () => {
    expect(escapeHtml(null)).toBe("");
  });

  it("returns empty string for undefined", () => {
    expect(escapeHtml(undefined)).toBe("");
  });

  it("leaves normal text unchanged", () => {
    expect(escapeHtml("Papaya")).toBe("Papaya");
  });
});

// tests for validatePayload
describe("validatePayload", () => {
  const valid = {
    title: "Book",
    author: "Johnson",
    pageNumber: 100,
    country: "RO",
    available: 1,
  };

  it("returns null for a valid payload", () => {
    expect(validatePayload(valid)).toBeNull();
  });

  it("rejects empty title", () => {
    expect(validatePayload({ ...valid, title: "" })).toEqual({
      error: "Title is required.",
      field: "title",
    });
  });

  it("rejects empty author", () => {
    expect(validatePayload({ ...valid, author: "" })).toEqual({
      error: "Author is required.",
      field: "author",
    });
  });

  it("rejects author that is too short", () => {
    const result = validatePayload({ ...valid, author: "A" });
    expect(result.field).toBe("author");
    expect(result.error).toMatch(/between 2 and 100/);
  });

  it("rejects author that is too long", () => {
    const result = validatePayload({ ...valid, author: "A".repeat(101) });
    expect(result.field).toBe("author");
    expect(result.error).toMatch(/between 2 and 100/);
  });

  it("rejects author containing digits", () => {
    expect(validatePayload({ ...valid, author: "Johnson123" })).toEqual({
      error: "Author contains invalid characters.",
      field: "author",
    });
  });

  it("accepts author with diacritics", () => {
    expect(validatePayload({ ...valid, author: "Mădalin" })).toBeNull();
  });

  it("accepts author with dot and hyphen", () => {
    expect(validatePayload({ ...valid, author: "Jean-Paul Dr." })).toBeNull();
  });

  it("rejects pageNumber zero", () => {
    expect(validatePayload({ ...valid, pageNumber: 0 })).toEqual({
      error: "Pages must be a positive number.",
      field: "pageNumber",
    });
  });

  it("rejects negative pageNumber", () => {
    expect(validatePayload({ ...valid, pageNumber: -5 }).field).toBe("pageNumber");
  });

  it("rejects non-integer pageNumber", () => {
    expect(validatePayload({ ...valid, pageNumber: 1.5 }).field).toBe("pageNumber");
  });

  it("rejects empty country", () => {
    expect(validatePayload({ ...valid, country: "" })).toEqual({
      error: "Country is required.",
      field: "country",
    });
  });

  it("checks title before the other fields", () => {
    const result = validatePayload({
      title: "",
      author: "",
      pageNumber: 0,
      country: "",
    });
    expect(result.field).toBe("title");
  });
});


// tests for compareValues that helps filter data in table
describe("compareValues", () => {
  it("compares numbers numerically (2 < 10)", () => {
    expect(compareValues({ n: 2 }, { n: 10 }, "n")).toBeLessThan(0);
  });

  it("compares numbers numerically (10 > 2)", () => {
    expect(compareValues({ n: 10 }, { n: 2 }, "n")).toBeGreaterThan(0);
  });

  it("returns 0 for equal numbers", () => {
    expect(compareValues({ n: 5 }, { n: 5 }, "n")).toBe(0);
  });

  it("compares strings case-insensitively", () => {
    expect(compareValues({ s: "apple" }, { s: "Banana" }, "s")).toBeLessThan(0);
  });

  it("ignores diacritics", () => {
    expect(compareValues({ s: "ă" }, { s: "a" }, "s")).toBe(0);
  });

  it("puts null last", () => {
    expect(compareValues({ s: null }, { s: "a" }, "s")).toBeGreaterThan(0);
  });

  it("puts null last when it is the second value", () => {
    expect(compareValues({ s: "a" }, { s: null }, "s")).toBeLessThan(0);
  });

  it("returns 0 when both values are null", () => {
    expect(compareValues({ s: null }, { s: null }, "s")).toBe(0);
  });
});

// tests for the date formatter
describe("formatDate", () => {
  it("returns empty string for null", () => {
    expect(formatDate(null)).toBe("");
  });

  it("returns empty string for undefined", () => {
    expect(formatDate(undefined)).toBe("");
  });

  it("returns the original string if it is not a valid date", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });

  it("formats an ISO date into a non-empty string", () => {
    const result = formatDate("2024-01-15T10:00:00Z");
    expect(result).not.toBe("");
    expect(result).not.toBe("2024-01-15T10:00:00Z");
  });
});