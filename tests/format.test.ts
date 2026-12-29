import { expect, it } from "vitest";
import { plain } from "#lib/format.js";

it("lets plain letters match accented names", () => {
  expect(plain("Ødegaard")).toBe("odegaard");
  expect(plain("Guéhi")).toBe("guehi");
});
