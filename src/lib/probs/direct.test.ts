import { describe, expect, it } from "vitest";
import { chancesDirect, chancesTicket, type EtatMatch } from "./direct";

const base: EtatMatch = { statut: "programme", minute: null, h: null, a: null, hth: null, hta: null, lh: 1.3, la: 1.3 };
const live = (o: Partial<EtatMatch>): EtatMatch => ({ ...base, statut: "en_cours", h: 0, a: 0, ...o });

describe("chances en direct (05/12)", () => {
  it("avant le match : la loi de Poisson sur tout le match", () => {
    const c = chancesDirect("OU", 2.5, "Plus", base);
    expect(c.etat).toBe("a_venir");
    expect(c.p!).toBeCloseTo(1 - Math.exp(-2.6) * (1 + 2.6 + 2.6 ** 2 / 2), 2);
  });
  it("0-0 à la 80e : il reste peu de buts à attendre", () => {
    const c = chancesDirect("OU", 0.5, "Plus", live({ minute: 80, hth: 0, hta: 0 }));
    expect(c.p!).toBeCloseTo(1 - Math.exp(-2.6 * 0.55 * 10 / 45), 2);
  });
  it("1-0 à la 89e : la victoire est presque acquise, sans l'être", () => {
    const c = chancesDirect("1X2", null, "1", live({ minute: 89, h: 1, hth: 1, hta: 0 }));
    expect(c.p!).toBeGreaterThan(0.9);
    expect(c.p!).toBeLessThan(1);
  });
  it("un pari déjà joué pendant le match vaut 1 (+ de 1,5 but quand il y a déjà 1-1)", () => {
    expect(chancesDirect("OU", 1.5, "Plus", live({ minute: 30, h: 1, a: 1 })).p).toBe(1);
  });
  it("un pari sur la mi-temps est fixé après la pause", () => {
    expect(chancesDirect("HT_OU", 0.5, "Plus", live({ minute: 60, h: 1, hth: 1, hta: 0 })).p).toBe(1);
    expect(chancesDirect("HT_OU", 0.5, "Plus", live({ minute: 60, h: 1, hth: 0, hta: 0 })).p).toBe(0);
  });
  it("match fini : gagné ou perdu, d'après le score", () => {
    expect(chancesDirect("1X2", null, "2", { ...base, statut: "termine", h: 0, a: 1, hth: 0, hta: 0 })).toEqual({ etat: "gagne", p: 1 });
    expect(chancesDirect("1X2", null, "1", { ...base, statut: "termine", h: 0, a: 1, hth: 0, hta: 0 })).toEqual({ etat: "perdu", p: 0 });
  });
  it("pas d'estimation pour les paris « autres » ni sans buts attendus", () => {
    expect(chancesDirect("LIBRE", null, "MyCombi", base).p).toBeNull();
    expect(chancesDirect("1X2", null, "1", { ...base, lh: null, la: null }).p).toBeNull();
  });
  it("ticket : produit des sélections ; 0 dès qu'une est perdue ; inconnu si une n'est pas estimable", () => {
    expect(chancesTicket([{ etat: "gagne", p: 1 }, { etat: "en_cours", p: 0.5 }, { etat: "a_venir", p: 0.8 }])).toBeCloseTo(0.4);
    expect(chancesTicket([{ etat: "perdu", p: 0 }, { etat: "inconnu", p: null }])).toBe(0);
    expect(chancesTicket([{ etat: "en_cours", p: 0.5 }, { etat: "inconnu", p: null }])).toBeNull();
  });
});
