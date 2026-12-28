/**
 * Autres sports (27/12) : basket, hockey, volley, handball, rugby, baseball, football américain.
 * La probabilité est celle du vainqueur du match, tirée des cotes de plusieurs bookmakers (marge retirée, médiane).
 * Aucun modèle maison ici : sans cotes suffisantes, on n'affiche pas de pourcentage plutôt que d'en inventer un.
 * Offre gratuite d'API-Sports : 100 requêtes par jour et par sport, cotes lues match par match.
 */
import { sansMarge } from "../probs/marge";

export type Sport = "basketball" | "hockey" | "volleyball" | "handball" | "rugby" | "baseball" | "nfl";
export const SPORTS: Record<Sport, { nom: string; emoji: string; hote: string; /** le match peut finir à égalité : pari remboursé */ nul: boolean; majeures: RegExp }> = {
  basketball: { nom: "Basket", emoji: "🏀", hote: "v1.basketball", nul: false, majeures: /^(NBA|Euroleague|Eurocup|LNB|ACB|Lega A|BBL|ABA League|Super Ligi|Basketbol Süper Ligi|Basketball Africa League|Champions League)$/i },
  hockey: { nom: "Hockey", emoji: "🏒", hote: "v1.hockey", nul: false, majeures: /^(NHL|KHL|SHL|Liiga|Extraliga|DEL|National League|AHL|Champions Hockey League|WCH U20)$/i },
  volleyball: { nom: "Volley", emoji: "🏐", hote: "v1.volleyball", nul: false, majeures: /^(SuperLega|PlusLiga|Efeler Ligi|Ligue A|Serie A1 Women|SV\.League|Champions League.*)$/i },
  handball: { nom: "Handball", emoji: "🤾", hote: "v1.handball", nul: true, majeures: /^(Bundesliga|1\. Bundesliga|Starligue|Liga ASOBAL|Champions League.*|EHF.*|African.*|World Championship.*)$/i },
  rugby: { nom: "Rugby", emoji: "🏉", hote: "v1.rugby", nul: true, majeures: /^(Top 14|Pro D2|Premiership Rugby|United Rugby Championship|Super Rugby.*|European Rugby Champions Cup|Six Nations.*|Rugby Championship)$/i },
  baseball: { nom: "Baseball", emoji: "⚾", hote: "v1.baseball", nul: false, majeures: /^(MLB|NPB|KBO|LMP)$/i },
  nfl: { nom: "Foot US", emoji: "🏈", hote: "v1.american-football", nul: true, majeures: /^NFL$/i },
};
export const LISTE_SPORTS = Object.keys(SPORTS) as Sport[];

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Rencontre = {
  sport: Sport; api_id: number; ligue: string; pays: string | null; kickoff_at: string; home: string; away: string;
  statut: "programme" | "en_cours" | "termine" | "annule"; score_home: number | null; score_away: number | null;
};

const FINI = /^(FT|AOT|AP|AET|PEN)$/, PREVU = /^(NS|TBD)$/, ANNULE = /^(CANC|POST|PST|ABD|AWD|WO|SUSP|INTR|INT)$/;
export const statutDe = (court: unknown): Rencontre["statut"] => {
  const s = String(court ?? "").toUpperCase();
  return FINI.test(s) ? "termine" : PREVU.test(s) ? "programme" : ANNULE.test(s) ? "annule" : "en_cours";
};
const total = (x: any): number | null => { const v = x !== null && typeof x === "object" ? x.total : x; return typeof v === "number" && Number.isFinite(v) ? v : null; };

/** Une rencontre de l'API, quel que soit le sport ; null si une donnée essentielle manque. */
export function lireRencontre(sport: Sport, g: any): Rencontre | null {
  const id = g?.id ?? g?.game?.id, ts = g?.timestamp ?? g?.game?.date?.timestamp, home = g?.teams?.home?.name, away = g?.teams?.away?.name, ligue = g?.league?.name;
  if (!id || !ts || !home || !away || !ligue) return null;
  const statut = statutDe(g?.status?.short ?? g?.game?.status?.short);
  const joue = statut === "termine" || statut === "en_cours";
  return { sport, api_id: Number(id), ligue, pays: g?.country?.name ?? g?.league?.country?.name ?? null, kickoff_at: new Date(Number(ts) * 1000).toISOString(), home, away, statut,
    score_home: joue ? total(g?.scores?.home) : null, score_away: joue ? total(g?.scores?.away) : null };
}

export type Consensus = { p_home: number; nb_bookmakers: number; ecart: number; cote_home: number; cote_away: number; cote_de: string };
export const mediane = (l: number[]) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Consensus des bookmakers sur le vainqueur : une probabilité par bookmaker, puis la médiane (un relevé aberrant ne la déplace pas). */
export function consensus(bookmakers: any[] | undefined): Consensus | null {
  const lus: { nom: string; h: number; a: number; p: number }[] = [];
  for (const b of bookmakers ?? []) {
    const v = (b?.bets ?? []).find((x: any) => x?.name === "Home/Away")?.values ?? [];
    const c = (n: string) => Number(v.find((x: any) => x?.value === n)?.odd);
    const h = c("Home"), a = c("Away");
    if (h > 1 && a > 1) lus.push({ nom: String(b.name), h, a, p: sansMarge([h, a])[0] });
  }
  if (!lus.length) return null;
  const ps = lus.map((x) => x.p), un = lus.find((x) => /^1xbet$/i.test(x.nom));
  return { p_home: mediane(ps), nb_bookmakers: lus.length, ecart: Math.max(...ps) - Math.min(...ps),
    cote_home: un?.h ?? mediane(lus.map((x) => x.h)), cote_away: un?.a ?? mediane(lus.map((x) => x.a)), cote_de: un ? "1xBet" : "médiane" };
}

/** Solidité d'une probabilité : assez de bookmakers, et d'accord entre eux. null = on n'affiche pas de pourcentage. */
export function solidite(nb: number | null, ecart: number | null): "solide" | "prudence" | null {
  if (!nb || nb < 2 || ecart === null) return null;
  return nb >= 4 && ecart <= 0.08 ? "solide" : "prudence";
}

/** Matchs dont on va lire les cotes : grandes compétitions, puis jamais lus, puis les plus proches. */
export function aLire<T extends { sport: Sport; ligue: string; kickoff_at: string; cotes_lues_at: string | null }>(l: T[], max: number, maintenant = Date.now()): T[] {
  const rang = (m: T) => (SPORTS[m.sport].majeures.test(m.ligue) ? 0 : 2) + (m.cotes_lues_at ? 1 : 0);
  return l.filter((m) => { const d = Date.parse(m.kickoff_at) - maintenant; return d > 10 * 60000 && d < 30 * 3600000; })
    .sort((a, b) => rang(a) - rang(b) || Date.parse(a.kickoff_at) - Date.parse(b.kickoff_at)).slice(0, max);
}

/** Nombre de matchs vérifiés avant de dire qu'un sport est éprouvé. */
export const SEUIL_RODAGE = 200;
export type Bilan = { sport: string | null; n: number | null; annonce: number | null; reel: number | null };
export function phraseBilan(b: Bilan | undefined): { rodage: boolean; texte: string } {
  const n = Number(b?.n ?? 0), pc = (x: unknown) => `${Math.round(Number(x) * 100)} %`;
  if (!n) return { rodage: true, texte: "En rodage : aucun match vérifié pour l’instant." };
  const faits = `Sur ${n} match${n > 1 ? "s" : ""} vérifié${n > 1 ? "s" : ""}, le favori était annoncé à ${pc(b!.annonce)} en moyenne et a gagné ${pc(b!.reel)} du temps.`;
  return n < SEUIL_RODAGE ? { rodage: true, texte: `En rodage (${n} sur ${SEUIL_RODAGE}). ${faits}` } : { rodage: false, texte: faits };
}

/** Une rencontre telle qu'affichée ; les décimales de la base peuvent arriver en texte. */
export type Affiche = { statut: string; kickoff_at: string; p_home: number | string | null; nb_bookmakers: number | null; ecart: number | string | null; cote_home: number | string | null; cote_away: number | string | null; score_home: number | null; score_away: number | null };
const nb = (x: number | string | null) => (x === null ? null : Number(x));

/** Favori d'une rencontre : côté, chance et cote ; null sans pourcentage affichable. */
export function favoriDe(m: Affiche): { dom: boolean; p: number; cote: number | null; niveau: "solide" | "prudence" } | null {
  const niveau = solidite(m.nb_bookmakers, nb(m.ecart)), ph = nb(m.p_home);
  if (!niveau || ph === null) return null;
  const dom = ph >= 0.5;
  return { dom, p: dom ? ph : 1 - ph, cote: nb(dom ? m.cote_home : m.cote_away), niveau };
}

/** Opportunité (28/12) : estimation solide, au moins 65 % de chances, et une cote d'au moins 1,25. Ce n'est pas une promesse de gain. */
export const OPPORTUNITE = { chance: 0.65, cote: 1.25 };
export function estOpportunite(m: Affiche): boolean {
  const f = favoriDe(m);
  return !!f && f.niveau === "solide" && f.p >= OPPORTUNITE.chance && f.cote !== null && f.cote >= OPPORTUNITE.cote;
}

/** Résultat du favori sur une rencontre terminée ; null si le match n'est pas fini, est nul, ou n'avait pas de pourcentage. */
export function favoriPasse(m: Affiche): boolean | null {
  const f = favoriDe(m);
  return !f || m.statut !== "termine" || m.score_home === null || m.score_away === null || m.score_home === m.score_away ? null : f.dom === m.score_home > m.score_away;
}

/** Bilan d'une liste : nombre, chance moyenne annoncée, part de favoris gagnants, et gain pour 1 unité misée sur chacun. */
export function bilanDe(l: Affiche[]): { n: number; annonce: number; reel: number; unites: number } {
  let n = 0, annonce = 0, gagnes = 0, unites = 0;
  for (const m of l) { const ok = favoriPasse(m), f = favoriDe(m); if (ok === null || !f) continue; n++; annonce += f.p; if (ok) gagnes++; unites += ok ? (f.cote ?? 1) - 1 : -1; }
  return { n, annonce: n ? annonce / n : 0, reel: n ? gagnes / n : 0, unites };
}

/** Rencontres groupées par jour, dans l'ordre reçu : seul repère gardé dans la liste, les sports restent mélangés. */
export function parJour<T extends { kickoff_at: string }>(l: T[]): { jour: string; matchs: T[] }[] {
  const out: { jour: string; matchs: T[] }[] = [];
  for (const m of l) { const jour = m.kickoff_at.slice(0, 10), d = out.at(-1); if (d?.jour === jour) d.matchs.push(m); else out.push({ jour, matchs: [m] }); }
  return out;
}
