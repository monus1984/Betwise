/**
 * Chances d'une sélection pendant le match (05/12) : on part du score et de la minute, et des buts attendus d'avant-match
 * (tirés des cotes de référence, ou du modèle à défaut). Les buts qui restent à marquer suivent une loi de Poisson,
 * proportionnelle au temps restant ; chaque fin de match possible est réglée par issue(), la même règle que les paris.
 *
 * Limites, affichées à l'écran : pas de prise en compte des cartons rouges, des blessures ni du rythme du match ; aucun
 * calcul pour les corners, les cartons ou les paris « autres » (null).
 */
import { PART_1RE_MI_TEMPS } from "./grid";
import { issue, type Score } from "../mesure/issue";

export type EtatMatch = {
  statut: string;
  minute: number | null;
  h: number | null; a: number | null;
  hth: number | null; hta: number | null;
  /** Buts attendus d'avant-match ; null quand le match n'a ni cote ni estimation du modèle. */
  lh: number | null; la: number | null;
};
export type Chances =
  | { etat: "gagne" | "perdu" | "rembourse"; p: number }
  | { etat: "en_cours" | "a_venir"; p: number }
  | { etat: "inconnu"; p: null };

const MAX = 8;
const pmf = (l: number) => { const out: number[] = []; let p = Math.exp(-l); for (let k = 0; k <= MAX; k++) { out.push(p); p *= l / (k + 1); } const t = out.reduce((s, x) => s + x, 0); return out.map((x) => x / t); };

/** Probabilité que la sélection passe (gagnée ou remboursée) d'ici la fin, selon l'état du match. */
export function chancesDirect(market: string, param: number | null, sel: string, m: EtatMatch): Chances {
  if (market === "LIBRE") return { etat: "inconnu", p: null };
  const fini = m.statut === "termine";
  if (fini) {
    if (m.h === null || m.a === null) return { etat: "inconnu", p: null };
    const r = issue(market, param, sel, { h: m.h, a: m.a, hth: m.hth, hta: m.hta });
    return r === null ? { etat: "inconnu", p: null } : { etat: r, p: r === "perdu" ? 0 : 1 };
  }
  if (m.lh === null || m.la === null || (m.statut !== "programme" && m.statut !== "en_cours")) return { etat: "inconnu", p: null };

  const enCours = m.statut === "en_cours";
  const min = enCours ? Math.max(0, m.minute ?? 0) : 0;
  const h = enCours ? m.h ?? 0 : 0, a = enCours ? m.a ?? 0 : 0;
  // Deuxième mi-temps commencée : score de la pause connu et minute au-delà de 45
  const deuxieme = enCours && m.hth !== null && m.hta !== null && min > 45;
  const P1 = PART_1RE_MI_TEMPS, P2 = 1 - P1;
  // Temps de jeu restant, avec une minute au moins pour le temps additionnel
  const reste1 = deuxieme ? 0 : Math.max(45 - min, 1) / 45;
  const reste2 = deuxieme ? Math.max(90 - min, 1) / 45 : 1;
  const d1h = pmf(m.lh * P1 * reste1), d1a = pmf(m.la * P1 * reste1);
  const d2h = pmf(m.lh * P2 * reste2), d2a = pmf(m.la * P2 * reste2);

  let passe = 0, total = 0;
  for (let i = 0; i <= (deuxieme ? 0 : MAX); i++) for (let j = 0; j <= (deuxieme ? 0 : MAX); j++) {
    const p1 = deuxieme ? 1 : d1h[i] * d1a[j];
    if (p1 < 1e-7) continue;
    const hth = deuxieme ? m.hth! : h + i, hta = deuxieme ? m.hta! : a + j;
    for (let k = 0; k <= MAX; k++) for (let l = 0; l <= MAX; l++) {
      const p = p1 * d2h[k] * d2a[l];
      if (p < 1e-9) continue;
      const fin: Score = { h: (deuxieme ? h : hth) + k, a: (deuxieme ? a : hta) + l, hth, hta };
      const r = issue(market, param, sel, fin);
      if (r === null) return { etat: "inconnu", p: null };
      total += p;
      if (r !== "perdu") passe += p;
    }
  }
  // Rapporté à ce qui a été compté (les cas infimes sont ignorés) : un pari déjà acquis vaut exactement 1
  const p = total > 0 ? Math.min(1, Math.max(0, passe / total)) : 0;
  return { etat: enCours ? "en_cours" : "a_venir", p };
}

/** Ce que la page Mes paris passe à chaque carte. */
export type ChancesPari = { sel: Record<string, Chances>; ticket: number | null; depart: number | null };

/** Chances du ticket : produit des sélections. null si l'une n'est pas estimable (et que rien n'est perdu). */
export function chancesTicket(l: Chances[]): number | null {
  if (l.some((c) => c.etat === "perdu")) return 0;
  if (l.some((c) => c.p === null)) return null;
  return l.reduce((t, c) => t * (c.p as number), 1);
}
