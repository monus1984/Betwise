import { afterEach, describe, expect, it, vi } from "vitest";
import { limiter, soldeOpenRouter } from "./economie";
import { lancerAgent, PLAFOND_ENTREE } from "./agent";

afterEach(() => vi.unstubAllGlobals());
const rep = (o: unknown, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => o }) as Response;
describe("dépense des tipsters", () => {
  it("limite le nombre de fiches par passage", async () => {
    const f = vi.fn(async () => "fiche"), l = limiter(f, { analyser_match: 2 });
    expect([await l("analyser_match", {}), await l("analyser_match", {}), await l("matchs_a_venir", {})]).toEqual(["fiche", "fiche", "fiche"]);
    expect(await l("analyser_match", {})).toHaveProperty("erreur"); expect(f).toHaveBeenCalledTimes(3);
  });
  it("lit le solde, null si illisible", async () => {
    expect(await soldeOpenRouter("x", async () => rep({ data: { total_credits: 27, total_usage: 26.5 } }))).toBeCloseTo(0.5);
    expect(await soldeOpenRouter("x", async () => rep({}, false))).toBeNull();
  });
  it("au-delà du plafond de jetons, demande la décision puis s'arrête après deux refus", async () => {
    const corps: { tools: unknown[] }[] = [];
    vi.stubGlobal("fetch", async (_: string, i: { body: string }) => { corps.push(JSON.parse(i.body)); return rep({ usage: { prompt_tokens: PLAFOND_ENTREE }, choices: [{ message: { role: "assistant", content: null, tool_calls: [{ id: "a", type: "function", function: { name: "matchs_a_venir", arguments: "{}" } }] } }] }); });
    const outils = ["matchs_a_venir", "decision"].map((name) => ({ name, description: "", input_schema: {} }));
    const r = await lancerAgent({ id: "x", nom: "X", fournisseur: "openai-compatible", modele: "m", cle: "k", baseUrl: "http://x" }, "s", "c", outils, async () => "ok");
    expect(corps.map((c) => c.tools.length)).toEqual([2, 1, 1]); expect(r.decision).toBeNull(); expect(r.erreur).toContain("aucune décision");
  });
});
