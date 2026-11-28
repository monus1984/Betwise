import { APP_NAME } from "@/lib/app-name";
/**
 * Le jour vu par l'abonné : coups du jour BETWISE, et ses propres choix (paris en cours, pronos de ses sources)
 * confrontés aux probabilités BETWISE et rangés dans les mêmes catégories.
 */
import type { createClient } from "@/lib/supabase/server";
import { loadSignals, pickLabel, probOfSignal } from "../probs/signals";
import { categorieFromOdds, categorieOf, profilDe, type Categorie } from "./categories";
import { coupsDuJour, jourAbidjan } from "./daily";

type Db = Awaited<ReturnType<typeof createClient>>;
type One<T> = T | T[] | null;
const one = <T,>(v: One<T>): T | null => (Array.isArray(v) ? v[0] ?? null : v);
const MATCH = "id, kickoff_at, statut, home:teams!matches_home_team_id_fkey(nom), away:teams!matches_away_team_id_fkey(nom), competition:competitions(code_externe)";
type M = { id: string; kickoff_at: string; statut: string; home: One<{ nom: string }>; away: One<{ nom: string }>; competition: One<{ code_externe: string | null }> };

export type TodayPick = { id: string; categorie: Categorie; match_id: string; match: string; home: string; away: string; market: string; param: number | null; sel: string; kickoff: string; comp: string | null; selection: string; p: number; cote: number | null; coteJuste: number; pModele: number | null; soutiens: string[]; statut: string };
export type TheirPick = { qui: string; type: "pari" | "prono"; publie: string | null; market: string; match_id: string; match: string; kickoff: string; selection: string; cote: number | null; p: number | null; categorie: Categorie | "hors" | null; verdict: string; tone: "good" | "mid" | "bad" | "none"; aussiBetwise: boolean };

const key = (m: string, market: string, param: number | null, sel: string) => `${m}|${market}|${param === null ? "" : Number(param)}|${sel}`;

type P = { id: string; jour: string; categorie: Categorie; rang: number; market_code: string; market_param: number | null; selection: string; probabilite: number; cote_ref: number | null; cote_juste: number; p_modele: number | null; match: One<M> };
/** Un choix de l'abonné avant de savoir si BETWISE le propose aussi ; « cle » : match, marché, paramètre et sélection. */
export type Sien = Omit<TheirPick, "aussiBetwise"> & { cle: string };

/**
 * Les coups du jour BETWISE : les mêmes pour tous, aucune donnée personnelle (28/11 : séparés des choix de l'abonné pour
 * pouvoir être gardés en mémoire commune). « cles » : tous les coups tirés, y compris ceux qu'un profil écarte ensuite.
 */
export async function loadCoups(db: Db): Promise<{ jour: string; picks: TodayPick[]; cles: string[] }> {
  const jour = jourAbidjan();
  const { data: picks } = await db.from("daily_picks").select(`id, jour, categorie, rang, market_code, market_param, selection, probabilite, cote_ref, cote_juste, p_modele, match:matches(${MATCH})`).in("jour", [jourAbidjan(new Date(Date.now() - 86400000)), jour]).order("rang");
  const pickRows = coupsDuJour(((picks ?? []) as unknown as P[]).map((p) => ({ ...p, kickoff: one(p.match)?.kickoff_at ?? null, match_id: one(p.match)?.id ?? null })), jour);
  // Profil recalculé à la lecture (bornes de cote du 21/11) ; un coup du jour sous 1,10 n'est plus proposé
  const todayPicks: TodayPick[] = pickRows.filter((p) => profilDe(Number(p.probabilite), p.cote_ref === null ? null : Number(p.cote_ref))).map((p) => {
    const m = one(p.match)!; const h = one(m.home)?.nom ?? "", a = one(m.away)?.nom ?? "";
    return { id: p.id, categorie: profilDe(Number(p.probabilite), p.cote_ref === null ? null : Number(p.cote_ref))!, match_id: m.id, match: `${h} – ${a}`, home: h, away: a, market: p.market_code, param: p.market_param === null ? null : Number(p.market_param), sel: p.selection, kickoff: m.kickoff_at, comp: one(m.competition)?.code_externe ?? null, statut: m.statut,
      selection: pickLabel(p.market_code, p.market_param === null ? null : Number(p.market_param), p.selection, h, a), p: Number(p.probabilite), cote: p.cote_ref === null ? null : Number(p.cote_ref), coteJuste: Number(p.cote_juste), pModele: p.p_modele === null ? null : Number(p.p_modele),
      soutiens: [] };
  });
  return { jour, picks: todayPicks, cles: pickRows.map((p) => key(one(p.match)!.id, p.market_code, p.market_param, p.selection)) };
}

/**
 * Les choix de l'abonné : ses paris en cours et les pronos de ses sources, confrontés aux probabilités BETWISE.
 * Données personnelles : toujours lues avec la session de l'abonné, jamais gardées en mémoire commune.
 */
export async function loadLesSiens(db: Db, userId: string): Promise<Sien[]> {
  const from = new Date(Date.now() - 3 * 3600000).toISOString(), to = new Date(Date.now() + 30 * 3600000).toISOString();
  const [{ data: follows }, { data: perso }] = await Promise.all([
    db.from("source_follows").select("source_id").eq("user_id", userId),
    db.from("sources").select("id").eq("type", "perso").eq("created_by", userId).maybeSingle(),
  ]);
  const srcIds = [...(follows ?? []).map((f) => f.source_id), ...(perso ? [perso.id] : [])];

  const [{ data: preds }, { data: bets }] = await Promise.all([
    srcIds.length ? db.from("predictions").select(`market_code, market_param, selection, cote_annoncee, published_at, source:sources(nom, type), match:matches!inner(${MATCH})`).in("source_id", srcIds).neq("statut", "annule").gte("match.kickoff_at", from).lte("match.kickoff_at", to).limit(100) : Promise.resolve({ data: [] as never[] }),
    db.from("bet_selections").select(`market_code, market_param, selection, cote, origin:sources!bet_selections_origin_source_id_fkey(nom, type), bets!inner(user_id, statut, virtuel), match:matches!inner(${MATCH})`).eq("bets.user_id", userId).eq("bets.statut", "en_cours").gte("match.kickoff_at", from).lte("match.kickoff_at", to).limit(100),
  ]);

  type Raw = { market_code: string; market_param: number | null; selection: string; cote: number | null; qui: string; type: "pari" | "prono"; publie: string | null; m: M };
  const theirsRaw: Raw[] = [
    ...((bets ?? []) as unknown as { market_code: string; market_param: number | null; selection: string; cote: number; origin: One<{ nom: string; type: string }>; bets: One<{ virtuel: boolean }>; match: One<M> }[]).map((b) => {
      const o = one(b.origin);
      return { market_code: b.market_code, market_param: b.market_param, selection: b.selection, cote: Number(b.cote), qui: `${one(b.bets)?.virtuel ? "Ton test" : "Ton pari"}${o && o.type !== "perso" ? ` (${o.nom})` : ""}`, type: "pari" as const, publie: null, m: one(b.match)! };
    }),
    ...((preds ?? []) as unknown as { market_code: string; market_param: number | null; selection: string; cote_annoncee: number | null; published_at: string | null; source: One<{ nom: string; type: string }>; match: One<M> }[])
      .filter((p) => one(p.source)?.nom !== "Coups du jour BETWISE" && one(p.source)?.type !== "modele_betwise")
      .map((p) => ({ market_code: p.market_code, market_param: p.market_param, selection: p.selection, cote: p.cote_annoncee === null ? null : Number(p.cote_annoncee), qui: one(p.source)?.type === "perso" ? "Ton prono" : one(p.source)?.nom ?? "?", type: "prono" as const, publie: p.published_at, m: one(p.match)! })),
  ].filter((r) => r.m);

  const signals = await loadSignals(db, [...new Set(theirsRaw.map((r) => r.m.id))]);
  const names = (m: M) => ({ h: one(m.home)?.nom ?? "", a: one(m.away)?.nom ?? "" });

  return theirsRaw.map((r) => {
    const { h, a } = names(r.m); const sg = signals.get(r.m.id);
    const p = sg ? probOfSignal(sg, r.market_code, r.market_param === null ? null : Number(r.market_param), r.selection) : null;
    // classé sur la cote que le parieur a vue quand elle est connue (même règle partout, 22/11)
    const categorie = r.cote ? categorieFromOdds(r.cote) : p !== null ? categorieOf(p) : null;
    const value = p !== null && r.cote ? p * r.cote - 1 : null;
    const verdict = p === null ? (r.cote ? "pas de cote de référence : classé d’après sa cote" : "pas de données sur ce match")
      : p >= 0.667 ? `${APP_NAME} confirme : ${Math.round(p * 100)} %` : p >= 0.5 ? `${APP_NAME} est partagé : ${Math.round(p * 100)} %` : `${APP_NAME} n’y croit pas : ${Math.round(p * 100)} %`;
    const tone: TheirPick["tone"] = p === null ? "none" : p >= 0.667 ? "good" : p >= 0.5 ? "mid" : "bad";
    return { qui: r.qui, type: r.type, publie: r.publie, market: r.market_code, match_id: r.m.id, match: `${h} – ${a}`, kickoff: r.m.kickoff_at, selection: pickLabel(r.market_code, r.market_param === null ? null : Number(r.market_param), r.selection, h, a),
      cote: r.cote, p, categorie, tone, cle: key(r.m.id, r.market_code, r.market_param, r.selection),
      verdict: value !== null && r.cote ? `${verdict}${value <= -0.08 ? " · cote trop basse" : ""}` : verdict };
  }).sort((x, y) => Date.parse(x.kickoff) - Date.parse(y.kickoff));
}

/** Coups du jour et choix de l'abonné réunis : qui soutient chaque coup, et lesquels de ses choix BETWISE propose aussi. */
export function reunir(coups: { picks: TodayPick[]; cles: string[] }, siens: Sien[]): { picks: TodayPick[]; theirs: TheirPick[] } {
  const betwise = new Set(coups.cles);
  const soutiens = new Map<string, string[]>();
  for (const r of siens) soutiens.set(r.cle, [...(soutiens.get(r.cle) ?? []), r.qui]);
  return {
    picks: coups.picks.map((p) => ({ ...p, soutiens: soutiens.get(key(p.match_id, p.market, p.param, p.sel)) ?? [] })),
    theirs: siens.map(({ cle, ...r }) => ({ ...r, aussiBetwise: betwise.has(cle) })),
  };
}

export async function loadToday(db: Db, userId: string) {
  const [coups, siens] = await Promise.all([loadCoups(db), loadLesSiens(db, userId)]);
  return { jour: coups.jour, ...reunir(coups, siens) };
}

// ----- Toujours quelque chose à proposer -----
import { loadOptions } from "../options/load";
import { singlesOf, type Option } from "../options/build";
import { forces, type Force } from "./forces";

export type Repli = { matchId: string; match: string; kickoff: string; selection: string; p: number; cote: number | null; estimation: boolean };

/**
 * Quand aucun « coup du jour » ne s'appuie sur une cote de référence, on donne quand même les sélections les plus
 * probables du moment, en disant d'où vient le chiffre (cote de bookmaker ou estimation du modèle) et le risque de perte.
 */
export async function loadRepli(db: Db, n = 6): Promise<Repli[]> {
  let options: Option[] = [];
  for (const per of ["auj", "demain", "48h"] as const) { options = (await loadOptions(db, per)).options; if (options.length) break; }
  return singlesOf(options.filter((o) => o.p >= 0.55 && o.p <= 0.93), 1).slice(0, n).map((o) => ({
    matchId: o.matchId, match: `${o.home} – ${o.away}`, kickoff: o.kickoff, selection: o.label, p: o.p, cote: o.cote, estimation: o.cote === null || o.source === "modele",
  }));
}

/** Points forts de l'abonné (ses propres choix, paris et tests) et de chacune de ses sources suivies. */
export async function loadForces(db: Db, userId: string): Promise<{ moi: Force[]; sources: { id: string; nom: string; forces: Force[] }[] }> {
  const [{ data: sels }, { data: follows }] = await Promise.all([
    db.from("bet_selections").select("market_code, market_param, selection, resultat, origin:sources!bet_selections_origin_source_id_fkey(type), bets!inner(user_id, statut)").eq("bets.user_id", userId).neq("bets.statut", "annule").limit(3000),
    db.from("source_follows").select("source_id, source:sources(nom, type)").eq("user_id", userId),
  ]);
  const moi = forces(((sels ?? []) as unknown as { market_code: string; market_param: number | null; selection: string; resultat: string; origin: One<{ type: string }> }[])
    .filter((s) => (one(s.origin)?.type ?? "perso") === "perso").map((s) => ({ market: s.market_code, param: s.market_param === null ? null : Number(s.market_param), sel: s.selection, resultat: s.resultat })));
  const suivies = ((follows ?? []) as unknown as { source_id: string; source: One<{ nom: string; type: string }> }[]).filter((f) => one(f.source) && one(f.source)!.type !== "perso");
  const ids = suivies.map((f) => f.source_id);
  const { data: preds } = ids.length ? await db.from("predictions").select("source_id, market_code, market_param, selection, resultat").in("source_id", ids).neq("statut", "annule").limit(5000) : { data: [] };
  const sources = suivies.map((f) => ({ id: f.source_id, nom: one(f.source)!.nom,
    forces: forces((preds ?? []).filter((p) => p.source_id === f.source_id).map((p) => ({ market: p.market_code, param: p.market_param === null ? null : Number(p.market_param), sel: p.selection, resultat: p.resultat })), 2) }))
    .filter((s) => s.forces.length).sort((a, b) => b.forces[0].taux - a.forces[0].taux || b.forces[0].regles - a.forces[0].regles);
  return { moi, sources };
}
