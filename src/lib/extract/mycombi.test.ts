import { describe, expect, it } from "vitest";
import { normalizePick } from "./ticket";
import { probOf, makeGrid } from "../probs/grid";
import { chancesDirect } from "../probs/direct";

// Ticket Betclic du 27/12 : trois lignes, dont deux MYCOMBI avec des buts d'équipe par mi-temps
const M = "Total de buts (t. rég) - Modène / 2ème mi-temps (seule) - Nombre total de buts - Modène";
describe("MyCombi Betclic : buts d'une équipe, dans le match et par mi-temps", () => {
  it.each([["Modène", "Palerme"], ["Modena", "Palermo"]])("Modène, moins de 2,5 et moins de 1,5 en 2e mi-temps (%s – %s)", (h, a) => {
    expect(normalizePick(M, "- de 2,5 / - de 1,5", h, a)).toMatchObject({ market_code: "COMBO", selection: "TT1@2.5:Moins & H2_TT1@1.5:Moins", ok: true });
  });
  it("Anderlecht moins de 1,5 en 1re mi-temps et pas de nul", () => {
    expect(normalizePick("1ère mi-temps (seule) - Nombre total de buts - Anderlecht / Double chance (t. rég)", "- de 1,5 / Anderlecht ou St Truiden", "Anderlecht", "St Truiden"))
      .toMatchObject({ market_code: "COMBO", selection: "HT_TT1@1.5:Moins & DC:12", ok: true });
  });
  it("la ligne simple du même ticket", () => {
    expect(normalizePick("Nombre total de buts (t. rég)", "- de 4,5", "Heart of Midlothian", "Hibernian")).toMatchObject({ market_code: "OU", market_param: 4.5, selection: "Moins", ok: true });
  });
  it("« + de » pour l'équipe à l'extérieur : ses buts à elle, pas ceux du match", () => {
    expect(normalizePick("2ème mi-temps (seule) - Nombre total de buts - Palerme", "+ de 0,5", "Modène", "Palerme")).toMatchObject({ market_code: "H2_TT2", market_param: 0.5, selection: "Plus", ok: true });
  });
  it("sans équipe : buts du match dans la mi-temps ; équipe inconnue : signalé, pas deviné", () => {
    expect(normalizePick("2ème mi-temps (seule) - Nombre total de buts", "- de 1,5", "Modène", "Palerme")).toMatchObject({ market_code: "H2_OU", market_param: 1.5, selection: "Moins", ok: true });
    expect(normalizePick("1ère mi-temps (seule) - Nombre total de buts - Zzyx", "- de 1,5", "Modène", "Palerme").ok).toBe(false);
  });
  it("les chances se calculent, avant et pendant le match", () => {
    const sel = "TT1@2.5:Moins & H2_TT1@1.5:Moins", g = makeGrid(1.3, 1.2);
    const p = probOf(g, "COMBO", null, sel)!; expect(p).toBeGreaterThan(0.7); expect(p).toBeLessThan(0.95);
    const base = { statut: "en_cours", minute: 60, h: 0, a: 0, hth: 0, hta: 0, lh: 1.3, la: 1.2 };
    expect(chancesDirect("COMBO", null, sel, base).p!).toBeGreaterThan(p);
    expect(chancesDirect("COMBO", null, sel, { ...base, h: 2 })).toMatchObject({ p: 0 });
  });
});
