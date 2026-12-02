import { describe, expect, it } from "vitest";
import { plafondPermis } from "./provider";

describe("plafond de réponse quand le crédit OpenRouter est bas", () => {
  it("reprend le plafond permis, moins une marge", () => {
    expect(plafondPermis("This request requires more credits, or fewer max_tokens. You requested up to 12000 tokens, but can only afford 5387. To increase…")).toBe(5187);
  });
  it("abandonne si le crédit ne permet plus une réponse utile", () => {
    expect(plafondPermis("… but can only afford 900.")).toBeNull();
  });
  it("ignore les autres erreurs", () => {
    expect(plafondPermis("Insufficient credits")).toBeNull();
    expect(plafondPermis(undefined)).toBeNull();
  });
});
