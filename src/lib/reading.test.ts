import { describe, expect, it } from "vitest";
import { readingRows, visibleLineNumber } from "./reading";
describe("Reading passages", () => {
  it("numbers paragraphs in square brackets", () => {
    const rows = readingRows(
      [{ id: "1", title: "Test", body: "First paragraph.\n\nSecond paragraph." }],
      (s) => s.length,
    );
    expect(rows.filter((r) => r.kind === "line").map((r) => r.text)).toEqual([
      "[1] First paragraph.",
      "[2] Second paragraph.",
    ]);
  });
  it("resets line and paragraph numbering for every text", () => {
    const rows = readingRows(
      [
        { id: "1", title: "One", body: "First text." },
        { id: "2", title: "Two", body: "Second text." },
      ],
      (s) => s.length,
    );
    expect(rows.filter((r) => r.kind === "line").map((r) => [r.line, r.text])).toEqual([
      [1, "[1] First text."],
      [1, "[1] Second text."],
    ]);
  });
  it("displays line numbers 1, 5, 10 and 15, skipping intervening lines", () => {
    expect(Array.from({ length: 15 }, (_, i) => visibleLineNumber(i + 1))).toEqual([
      "1",
      "",
      "",
      "",
      "5",
      "",
      "",
      "",
      "",
      "10",
      "",
      "",
      "",
      "",
      "15",
    ]);
  });
});
