import { describe, expect, it } from "vitest";
import { calculerCommun, encoreValide, GARDE_MS, personnaliser, type CarteMatch, type Commun } from "../load";
import { reunir, type Sien, type TodayPick } from "@/lib/coach/today";

const carte = (id: string, probs: boolean): CarteMatch => ({
  id, comp: "FL1", kickoff: "2026-11-28T19:45:00Z", statut: "programme", minute: null, home: "A", away: "B", score: null, couverture: probs ? "marche" : "aucune",
  probs: probs ? { p1: 0.5, pN: 0.3, p2: 0.2 } : null, choix: null, verdict: null, tonPari: false, propositions: [],
});
const commun = (): Commun => ({
  calculeLe: 0, prochainCoupDEnvoi: null, avis: { ...carte("m1", true), categorie: "audacieux", expression: "neutre", perdSur100: 40 }, recherche: [], cartes: [carte("m1", true), carte("m2", true), carte("m3", false)], repli: [],
  profils: { sur: [], audacieux: [], risque: [] }, profilsDeDemain: false, demain: [], nbDemainListe: 0, pourquoiCoups: {}, nbPropositions: 0, nbDemain: 0, nbDemainAnalyses: 0,
  clesCoups: ["m1|1X2||1"],
});
const sien = (o: Partial<Sien>): Sien => ({ qui: "Ton pari", type: "pari", publie: null, market: "1X2", match_id: "m1", match: "A – B", kickoff: "2026-11-28T19:45:00Z", selection: "A", cote: 1.6, p: 0.5, categorie: "audacieux", verdict: "", tone: "mid", cle: "m1|1X2||1", ...o });

describe("accueil : partie commune et partie personnelle", () => {
  it("pose « ton pari » sur la carte et sur l'avis du match parié, et nulle part ailleurs", () => {
    const r = personnaliser(commun(), [sien({})]);
    expect(r.cartes.map((c) => c.tonPari)).toEqual([true, false, false]);
    expect(r.avis?.tonPari).toBe(true);
    expect(r.nbAnalyses).toBe(2);
    expect(r.nbSans).toBe(1);
  });

  it("ne modifie jamais la partie commune : les choix d'un abonné ne passent pas chez le suivant", () => {
    const c = commun();
    personnaliser(c, [sien({}), sien({ type: "prono", qui: "Source 9", match_id: "m2", cle: "m2|DC||1N" })]);
    expect(c.cartes.every((x) => x.tonPari === false)).toBe(true);
    expect(c.avis?.tonPari).toBe(false);
    const suivant = personnaliser(c, []);
    expect(suivant.cartes.some((x) => x.tonPari)).toBe(false);
    expect(suivant.avis?.tonPari).toBe(false);
    expect(suivant.tipsters).toEqual([]);
  });

  it("le calcul commun ne lit que des tables de référence, jamais une table personnelle", async () => {
    // Faux client : note chaque table interrogée et répond « aucune ligne ». Le calcul commun tourne avec le client serveur,
    // qui voit tout : y lire une table personnelle (paris, sources suivies, bankroll…) mettrait les données de tous en commun.
    const tables: string[] = [];
    const requete = (): Record<string, unknown> => {
      const q: Record<string, unknown> = { maybeSingle: async () => ({ data: null }), then: (ok: (v: { data: never[] }) => unknown) => Promise.resolve({ data: [] as never[] }).then(ok) };
      for (const m of ["select", "in", "eq", "neq", "gte", "lte", "lt", "gt", "or", "not", "is", "order", "limit"]) q[m] = () => q;
      return q;
    };
    const db = { from: (t: string) => { tables.push(t); return requete(); } };
    const c = await calculerCommun(db as never);
    expect(c.cartes).toEqual([]);
    expect(c.clesCoups).toEqual([]);
    const permises = ["daily_picks", "matches", "odds_observations", "model_estimates", "bookmaker_odds", "af_history", "standings"];
    expect([...new Set(tables)].filter((t) => !permises.includes(t))).toEqual([]);
    expect(tables).toContain("daily_picks");
    expect(tables).toContain("matches");
  });

  it("ce que disent les tipsters : les pronos seulement, quatre au plus, avec « aussi chez BETWISE » quand c'est un coup du jour", () => {
    const pronos = [1, 2, 3, 4, 5].map((i) => sien({ type: "prono", qui: `Source ${i}`, match_id: `m${i}`, cle: i === 1 ? "m1|1X2||1" : `m${i}|DC||1N`, publie: "2026-11-28T10:00:00Z" }));
    const r = personnaliser(commun(), [sien({}), ...pronos]);
    expect(r.tipsters).toHaveLength(4);
    expect(r.tipsters.map((t) => t.qui)).toEqual(["Source 1", "Source 2", "Source 3", "Source 4"]);
    expect(r.tipsters.map((t) => t.aussiBetwise)).toEqual([true, false, false, false]);
    expect(r.tipsters[0].publieAvant).toBe(true);
  });
});

describe("durée de garde de la partie commune", () => {
  const t0 = Date.parse("2026-11-28T16:59:30Z");
  it("sert pendant une minute, pas au-delà", () => {
    expect(encoreValide({ calculeLe: t0, prochainCoupDEnvoi: null }, t0)).toBe(true);
    expect(encoreValide({ calculeLe: t0, prochainCoupDEnvoi: null }, t0 + GARDE_MS - 1)).toBe(true);
    expect(encoreValide({ calculeLe: t0, prochainCoupDEnvoi: null }, t0 + GARDE_MS)).toBe(false);
  });
  it("n'est plus servie dès qu'un match présenté « à venir » a commencé", () => {
    const coupDEnvoi = Date.parse("2026-11-28T17:00:00Z");
    expect(encoreValide({ calculeLe: t0, prochainCoupDEnvoi: coupDEnvoi }, coupDEnvoi - 1)).toBe(true);
    expect(encoreValide({ calculeLe: t0, prochainCoupDEnvoi: coupDEnvoi }, coupDEnvoi)).toBe(false);
  });
  it("refuse une valeur datée du futur (horloges décalées entre deux serveurs)", () => {
    expect(encoreValide({ calculeLe: t0 + 5000, prochainCoupDEnvoi: null }, t0)).toBe(false);
  });
});

describe("coups du jour et choix de l'abonné réunis", () => {
  const pick: TodayPick = { id: "p1", categorie: "audacieux", match_id: "m1", match: "A – B", home: "A", away: "B", market: "OU", param: 2.5, sel: "Plus", kickoff: "2026-11-28T19:45:00Z", comp: "FL1", selection: "Plus de 2,5 buts", p: 0.6, cote: 1.7, coteJuste: 1.66, pModele: null, soutiens: [], statut: "programme" };

  it("dit qui soutient un coup du jour, dans l'ordre des choix, et marque les choix que BETWISE propose aussi", () => {
    const siens = [sien({ qui: "Ton pari", cle: "m1|OU|2.5|Plus" }), sien({ type: "prono", qui: "Source 9", cle: "m1|OU|2.5|Plus" }), sien({ type: "prono", qui: "Source 8", match_id: "m2", cle: "m2|1X2||2" })];
    const r = reunir({ picks: [pick], cles: ["m1|OU|2.5|Plus"] }, siens);
    expect(r.picks[0].soutiens).toEqual(["Ton pari", "Source 9"]);
    expect(r.theirs.map((t) => t.aussiBetwise)).toEqual([true, true, false]);
    expect(r.theirs[0]).not.toHaveProperty("cle");
  });

  it("sans choix de l'abonné, les coups du jour restent tels quels", () => {
    const r = reunir({ picks: [pick], cles: ["m1|OU|2.5|Plus"] }, []);
    expect(r.picks).toEqual([pick]);
    expect(r.theirs).toEqual([]);
  });
});
