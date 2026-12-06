import { describe, expect, it } from "vitest";
import { answerLines, initialBlocks, numberBlocks, packPages, parseCloze, roman } from "./paper";
describe("Paper rules", () => {
  it("numbers questions consecutively without numbering section dividers", () => {
    expect(numberBlocks(initialBlocks).map((item) => item.number)).toEqual([0, 1, 2, 3, 4]);
    expect(numberBlocks(initialBlocks.slice(2)).map((item) => item.number)).toEqual([1, 2, 3]);
  });
  it("clamps short answers to one through five lines", () => {
    expect(answerLines(0)).toBe(1);
    expect(answerLines(3)).toBe(3);
    expect(answerLines(9)).toBe(5);
  });
  it("turns bracketed answers into consecutively numbered blanks", () => {
    expect(parseCloze("a [traditional] method with [wood]").filter((p) => p.answer)).toEqual([
      { text: "traditional", answer: true, number: 1 },
      { text: "wood", answer: true, number: 2 },
    ]);
  });
  it("uses roman numerals for statements and blanks", () => {
    expect([1, 2, 3, 4, 9, 12].map(roman)).toEqual(["i", "ii", "iii", "iv", "ix", "xii"]);
  });
  it("moves complete question blocks to the next page", () => {
    expect(packPages([200, 400, 300, 500], 700, 900)).toEqual([
      [0, 1],
      [2, 3],
    ]);
  });
});
