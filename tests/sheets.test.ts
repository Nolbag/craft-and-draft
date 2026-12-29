import { describe, expect, it } from "vitest";
import { parseCsv } from "#lib/csv.js";
import { predictionTable } from "#lib/rules/predictions.js";

describe("spreadsheets", () => {
  it("reads quoted commas, quotes and line breaks, and skips empty rows", () => {
    expect(parseCsv('a,"b, ""c""\nd" \r\n,,\n1,')).toEqual([
      ["a", 'b, "c"\nd'],
      ["1", ""]
    ]);
  });

  it("ranks predictions by score, with level players sharing a position", () => {
    const rows = parseCsv(
      ",,,Predictions 2026-27\nPlayer,Current Score,,Position,Player,Score\nA,0\nB,2\nC,1\nD,1"
    );
    expect(predictionTable(rows).map(({ rank, player }) => `${rank} ${player}`)).toEqual([
      "1 B",
      "2 C",
      "2 D",
      "4 A"
    ]);
  });
});
