import { afterEach, describe, expect, it, vi } from "vitest";
import { GeminiProvider } from "./provider";

const appel = { system: "Lis le ticket.", user: "Voici le ticket.", images: [{ mediaType: "image/png" as const, base64: "AAAA" }], schema: { type: "object" } };
afterEach(() => vi.unstubAllGlobals());

describe("lecture gratuite par Gemini (05/12)", () => {
  it("envoie la capture et rend le JSON lu", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"bookmaker":"Betclic"}' }] } }], usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 40 }, modelVersion: "gemini-2.5-flash" }), { status: 200 }));
    vi.stubGlobal("fetch", f);
    const r = await new GeminiProvider("cle-de-test").extract(appel);
    expect(r.json).toEqual({ bookmaker: "Betclic" });
    expect(r.tokensIn).toBe(900);
    const corps = JSON.parse((f.mock.calls[0] as unknown as [string, { body: string }])[1].body);
    expect(corps.contents[0].parts[0].inlineData).toEqual({ mimeType: "image/png", data: "AAAA" });
    expect(corps.generationConfig.responseMimeType).toBe("application/json");
  });
  it("signale le quota épuisé, pour que le relais payant prenne la main", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: { code: 429, message: "Resource has been exhausted" } }), { status: 429 })));
    await expect(new GeminiProvider("cle-de-test").extract(appel)).rejects.toThrow("Gemini 429");
  });
});
