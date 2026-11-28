import { describe, expect, it } from "vitest";
import { partager } from "./partage";

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("valeur partagée entre les demandes", () => {
  it("des demandes simultanées attendent un seul calcul", async () => {
    let calculs = 0;
    const lire = partager(async () => { calculs++; await attendre(10); return { n: calculs }; }, () => true);
    const [a, b, c] = await Promise.all([lire(), lire(), lire()]);
    expect(calculs).toBe(1);
    expect(a).toBe(b);
    expect(b).toBe(c);
    expect((await lire()).n).toBe(1);
  });

  it("une valeur qui ne vaut plus rien est recalculée une seule fois, même si plusieurs demandes le voient ensemble", async () => {
    let calculs = 0, bonne = 1;
    const lire = partager(async () => { calculs++; await attendre(5); return { n: calculs }; }, (v) => v.n === bonne);
    expect((await lire()).n).toBe(1);
    bonne = 2; // la première valeur est périmée
    const [a, b, c] = await Promise.all([lire(), lire(), lire()]);
    expect(calculs).toBe(2);
    expect([a.n, b.n, c.n]).toEqual([2, 2, 2]);
  });

  it("un calcul en échec n'est pas gardé : la demande suivante recommence", async () => {
    let calculs = 0;
    const lire = partager(async () => { calculs++; if (calculs === 1) throw new Error("base injoignable"); return calculs; }, () => true);
    await expect(lire()).rejects.toThrow("base injoignable");
    expect(await lire()).toBe(2);
    expect(await lire()).toBe(2);
    expect(calculs).toBe(2);
  });

  it("garde aussi une valeur « vide » (0, null) tant qu'elle est valide", async () => {
    let calculs = 0;
    const lire = partager(async () => { calculs++; return 0; }, () => true);
    expect(await lire()).toBe(0);
    expect(await lire()).toBe(0);
    expect(calculs).toBe(1);
  });
});
