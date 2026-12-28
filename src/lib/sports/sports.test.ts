import { describe, expect, it } from "vitest";
import { aLire, bilanDe, consensus, estOpportunite, favoriDe, favoriPasse, parJour, lireRencontre, phraseBilan, solidite, statutDe } from "./index";

const bk = (name: string, h: string, a: string) => ({ name, bets: [{ name: "3Way Result", values: [] }, { name: "Home/Away", values: [{ value: "Home", odd: h }, { value: "Away", odd: a }] }] });

describe("autres sports", () => {
  it("lit les formes de l'API : score simple, score par période, date imbriquée", () => {
    const h = lireRencontre("hockey", { id: 1, timestamp: 1798261200, status: { short: "AP" }, league: { name: "KHL" }, country: { name: "Russia" }, teams: { home: { name: "A" }, away: { name: "B" } }, scores: { home: 3, away: 2 } });
    expect(h).toMatchObject({ statut: "termine", score_home: 3, score_away: 2, pays: "Russia", kickoff_at: "2026-12-26T05:00:00.000Z" });
    const n = lireRencontre("nfl", { game: { id: 7, date: { timestamp: 1798247700 }, status: { short: "FT" } }, league: { name: "NFL", country: { name: "USA" } }, teams: { home: { name: "A" }, away: { name: "B" } }, scores: { home: { total: 20 }, away: { total: 13 } } });
    expect(n).toMatchObject({ api_id: 7, score_home: 20, score_away: 13, pays: "USA" });
    expect(lireRencontre("rugby", { id: 2 })).toBeNull();
  });
  it("un match prévu n'a pas de score, un report n'est pas un résultat", () => {
    expect(lireRencontre("rugby", { id: 1, timestamp: 1798261200, status: { short: "NS" }, league: { name: "Top 14" }, teams: { home: { name: "A" }, away: { name: "B" } }, scores: { home: 0, away: 0 } })).toMatchObject({ statut: "programme", score_home: null });
    expect([statutDe("POST"), statutDe("Q3"), statutDe("AOT")]).toEqual(["annule", "en_cours", "termine"]);
  });
  it("consensus : marge retirée, médiane insensible à un relevé aberrant, cote 1xBet d'abord", () => {
    const c = consensus([bk("Bet365", "1.50", "2.60"), bk("1xBet", "1.52", "2.55"), bk("Pinnacle", "1.51", "2.63"), bk("X", "5.00", "1.15")])!;
    expect(c.p_home).toBeGreaterThan(0.6); expect(c.p_home).toBeLessThan(0.67);
    expect(c).toMatchObject({ nb_bookmakers: 4, cote_home: 1.52, cote_de: "1xBet" });
    expect(solidite(c.nb_bookmakers, c.ecart)).toBe("prudence");
    expect(consensus([{ name: "A", bets: [] }])).toBeNull(); expect(consensus(undefined)).toBeNull();
  });
  it("solidité : un seul bookmaker ne donne pas de pourcentage", () => {
    expect([solidite(1, 0), solidite(3, 0.01), solidite(8, 0.05), solidite(8, 0.2), solidite(null, null)]).toEqual([null, "prudence", "solide", "prudence", null]);
  });
  it("priorité : grandes compétitions, puis jamais lus, puis les plus proches ; rien de commencé", () => {
    const t = Date.parse("2026-12-27T08:00:00Z"), m = (id: number, ligue: string, h: number, lu = false) => ({ id, sport: "basketball" as const, ligue, kickoff_at: new Date(t + h * 3600000).toISOString(), cotes_lues_at: lu ? "x" : null });
    expect(aLire([m(1, "TB2L", 2), m(2, "NBA", 20), m(3, "NBA", 5, true), m(4, "TB2L", 1, true), m(5, "NBA", -1), m(6, "NBA", 40)], 3, t).map((x) => x.id)).toEqual([2, 3, 1]);
  });
  it("bilan : en rodage sous 200 matchs, jamais de chiffre sans match", () => {
    expect(phraseBilan(undefined).texte).toContain("aucun match vérifié");
    expect(phraseBilan({ sport: "nfl", n: 40, annonce: 0.7, reel: 0.65 })).toMatchObject({ rodage: true });
    expect(phraseBilan({ sport: "nfl", n: 250, annonce: 0.7, reel: 0.69 })).toMatchObject({ rodage: false });
  });
  const aff = (x: object) => ({ statut: "programme", kickoff_at: "2026-12-28T18:00:00+00:00", p_home: "0.7", nb_bookmakers: 6, ecart: "0.03", cote_home: "1.35", cote_away: "3.1", score_home: null, score_away: null, ...x });
  it("opportunité : solide, 65 % et plus, cote de 1,25 et plus, dans les deux sens", () => {
    expect([aff({}), aff({ p_home: "0.28", cote_away: "1.3" }), aff({ p_home: "0.6" }), aff({ cote_home: "1.2" }), aff({ nb_bookmakers: 3 }), aff({ ecart: "0.2" }), aff({ p_home: null })].map(estOpportunite)).toEqual([true, true, false, false, false, false, false]);
    expect(favoriDe(aff({ p_home: "0.28", cote_away: "1.3" }))).toMatchObject({ dom: false, cote: 1.3 });
  });
  it("bilan : un match nul ou pas fini ne compte pas", () => {
    const fin = { statut: "termine", score_home: 3, score_away: 1 };
    expect([aff(fin), aff({ ...fin, score_home: 0 }), aff({ ...fin, score_home: 1 }), aff({})].map(favoriPasse)).toEqual([true, false, null, null]);
    const b = bilanDe([aff(fin), aff({ ...fin, score_home: 0 }), aff({})]);
    expect(b.n).toBe(2); expect(b.reel).toBe(0.5); expect(b.unites).toBeCloseTo(-0.65);
  });
  it("jours dans l'ordre reçu, sports mélangés", () => {
    const l = ["2026-12-28T18:00", "2026-12-28T19:00", "2026-12-29T01:00"].map((kickoff_at) => ({ kickoff_at }));
    expect(parJour(l).map((g) => [g.jour, g.matchs.length])).toEqual([["2026-12-28", 2], ["2026-12-29", 1]]);
  });
});
