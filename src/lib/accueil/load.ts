import { chrono } from "@/lib/perf";
import { loadPourquoi, type Pourquoi } from "@/lib/matches/justification";
/**
 * Données du nouvel accueil (maquettes validées le 19/11, docs/design/accueil/) : l'avis de Betster, les matchs du jour,
 * ce que disent les tipsters suivis. Lecture seule. Rien n'est inventé : un match sans donnée est montré sans chiffre.
 */
import type { createClient } from "@/lib/supabase/server";
import { coteAffichee, loadSignals, pickLabel, probOfSignal, releveFrais, bestPick, type Signal } from "@/lib/probs/signals";
import { loadCoups, loadLesSiens, loadRepli, reunir, type Sien, type TheirPick } from "@/lib/coach/today";
import { issue } from "@/lib/mesure/issue";
import { loadOptions } from "@/lib/options/load";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Option } from "@/lib/options/build";
import { profilDe, type Categorie } from "@/lib/coach/categories";
import { logoEquipe } from "@/lib/logos";
import { estTop5 } from "@/lib/competitions";
import { BETCLIC_FR, estimerBetclicCI, type EstimationCI } from "@/lib/odds-api/betclic-ci";
import { avisDuJour, couverture, expression, ilYA, libelleMarche, publieAvant, NB_CARTES_DEMAIN, NB_CARTES_JOUR, type Couverture, type Expression } from "./regles";

type Db = Awaited<ReturnType<typeof createClient>>;
type One<T> = T | T[] | null;
const one = <T,>(v: One<T>): T | null => (Array.isArray(v) ? v[0] ?? null : v);
const TZ = "Africa/Abidjan";
const jourDe = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });

export type Cote = { cote: number; ou: string; age: string | null; frais: boolean };
export type CarteMatch = {
  id: string; comp: string | null; kickoff: string; statut: string; minute: number | null; home: string; away: string;
  score: [number, number] | null; couverture: Couverture; logos?: [string | null, string | null];
  probs: { p1: number; pN: number; p2: number } | null;
  choix: { marche: string; label: string; p: number; market: string; param: number | null; sel: string; cote: Cote | null; book: { cote: number; bookmaker: string } | null; refCote: number | null } | null;
  verdict: "passe" | "pas_passe" | null; tonPari: boolean;
  /** Jusqu'à trois propositions, une par niveau de risque quand elles existent (moteur d'options). */
  propositions: Proposition[];
  /** Forme et face-à-face tirés des matchs terminés en base ; null si les équipes n'ont pas d'historique suivi. */
  pourquoi?: Pourquoi | null;
};
export type Avis = CarteMatch & { categorie: string; expression: Expression; perdSur100: number };
/** Une proposition affichée : marché, probabilité, cote avec sa source et son heure, niveau de risque. */
export type Proposition = {
  matchId: string; home: string; away: string; kickoff: string; comp: string | null;
  market: string; param: number | null; sel: string; marche: string; label: string; p: number;
  profil: Categorie; cote: Cote | null; book: { cote: number; bookmaker: string } | null; refCote: number | null; couverture: Couverture;
  /** Résultat du match seulement, grands championnats couverts par Betclic France : cote France et estimation Côte d'Ivoire. */
  betclic: { fr: number; ci: EstimationCI; age: string } | null;
};
/** Une option du jour pour la recherche par fourchette de probabilité. */
export type OptionRecherche = { matchId: string; home: string; away: string; kickoff: string; comp: string | null; label: string; p: number; cote: number | null; ou: string | null };

export type MatchAVenir = { matchId: string; home: string; away: string; kickoff: string; comp: string | null; propositions: Proposition[]; pourquoi?: Pourquoi | null };
export type TipsterDuJour = { qui: string; match: string; selection: string; marche: string; p: number | null; publieAvant: boolean | null; tone: TheirPick["tone"]; aussiBetwise: boolean };

const MATCH = "id, kickoff_at, statut, minute, score_home, score_away, ht_home, ht_away, af_home_id, af_away_id, home:teams!matches_home_team_id_fkey(nom, code_externe), away:teams!matches_away_team_id_fkey(nom, code_externe), competition:competitions(code_externe)";
type M = { id: string; kickoff_at: string; statut: string; minute: number | null; score_home: number | null; score_away: number | null; ht_home: number | null; ht_away: number | null; af_home_id: number | null; af_away_id: number | null; home: One<{ nom: string; code_externe: string | null }>; away: One<{ nom: string; code_externe: string | null }>; competition: One<{ code_externe: string | null }> };

/** Heure du dernier relevé de cote de référence par match (la médiane n'a pas d'heure à elle). */
/** Dernière cote Betclic France de chaque issue du résultat (1, N, 2), par match. */
type Betclic = Map<string, Map<string, { cote: number; at: string }>>;
async function relevesBetclic(db: Db, ids: string[]): Promise<Betclic> {
  const out: Betclic = new Map();
  // Les paquets partent ensemble (28/11) : avant, chacun attendait la réponse du précédent
  const lots = await Promise.all(Array.from({ length: Math.ceil(ids.length / 40) }, (_, i) =>
    db.from("odds_observations").select("match_id, selection, cote, observed_at").eq("bookmaker", BETCLIC_FR).eq("market_code", "1X2")
      .in("match_id", ids.slice(i * 40, i * 40 + 40)).order("observed_at", { ascending: false }).limit(1000)));
  for (const { data } of lots) {
    for (const r of data ?? []) {
      if (!r.match_id || !r.observed_at) continue;
      const m = out.get(r.match_id) ?? new Map();
      if (!m.has(r.selection)) m.set(r.selection, { cote: Number(r.cote), at: r.observed_at });
      out.set(r.match_id, m);
    }
  }
  return out;
}

async function relevesRef(db: Db, ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const lots = await Promise.all(Array.from({ length: Math.ceil(ids.length / 20) }, (_, i) =>
    db.from("odds_observations").select("match_id, observed_at").in("match_id", ids.slice(i * 20, i * 20 + 20)).order("observed_at", { ascending: false }).limit(1000)));
  for (const { data } of lots) for (const r of data ?? []) if (r.match_id && r.observed_at && !out.has(r.match_id)) out.set(r.match_id, r.observed_at);
  return out;
}

function carte(m: M, sg: Signal | undefined, releve: string | undefined, choix?: { market: string; param: number | null; sel: string }): CarteMatch {
  const home = one(m.home)?.nom ?? "", away = one(m.away)?.nom ?? "";
  const cv = couverture(sg ? { source: sg.source, model: sg.model } : null);
  const score: [number, number] | null = m.score_home !== null && m.score_away !== null && m.statut !== "programme" ? [m.score_home, m.score_away] : null;
  let probs = null, c: CarteMatch["choix"] = null;
  if (sg) {
    const p = (s: string) => probOfSignal(sg, "1X2", null, s) ?? 0;
    probs = { p1: p("1"), pN: p("N"), p2: p("2") };
    const pk = choix ? { ...choix, p: probOfSignal(sg, choix.market, choix.param, choix.sel) ?? 0, cote: sg.refOdd(choix.market, choix.param, choix.sel), book: sg.bookOdd(choix.market, choix.param, choix.sel) } : bestPick(sg);
    const book = pk.book && releveFrais(pk.book.releveAt, m.kickoff_at) ? pk.book : null;
    const aff = coteAffichee({ cote: pk.cote, book });
    const refFrais = releve ? releveFrais(releve, m.kickoff_at) : false;
    const cote: Cote | null = aff ? (aff.origine === "bookmaker"
      ? { cote: aff.cote, ou: `Cote ${aff.bookmaker}`, age: ilYA(book!.releveAt), frais: true }
      : { cote: aff.cote, ou: "Cote médiane", age: releve ? ilYA(releve) : null, frais: refFrais }) : null;
    c = { marche: libelleMarche(pk.market), label: pickLabel(pk.market, pk.param, pk.sel, home, away), p: pk.p, market: pk.market, param: pk.param, sel: pk.sel, cote, book: book ? { cote: book.cote, bookmaker: book.bookmaker } : null, refCote: pk.cote };
  }
  // Après le match : la sélection affichée est-elle passée ? Seulement pour les marchés réglés sur le score.
  let verdict: CarteMatch["verdict"] = null;
  if (c && m.statut === "termine" && score) {
    const r = issue(c.market, c.param, c.sel, { h: score[0], a: score[1], hth: m.ht_home, hta: m.ht_away });
    verdict = r === "gagne" ? "passe" : r === "perdu" ? "pas_passe" : null;
  }
  return { id: m.id, comp: one(m.competition)?.code_externe ?? null, kickoff: m.kickoff_at, statut: m.statut, minute: m.minute, home, away, score, couverture: cv,
    logos: [logoEquipe({ af: m.af_home_id, code: one(m.home)?.code_externe }), logoEquipe({ af: m.af_away_id, code: one(m.away)?.code_externe })], probs, choix: c, verdict, tonPari: false, propositions: [] };
}

const PROFILS: Categorie[] = ["sur", "audacieux", "risque"];

/** Une option du moteur → proposition affichable, avec la cote 1xBet fraîche si le signal du match l'a. */
function proposition(o: Option, sg: Signal | undefined, releve: string | undefined, bc: Betclic): Proposition | null {
  const bk = sg?.bookOdd(o.market, o.param, o.sel) ?? null;
  const book = bk && releveFrais(bk.releveAt, o.kickoff) ? bk : null;
  const aff = coteAffichee({ cote: o.cote, book });
  // Le niveau se lit sur la cote affichée (1xBet quand elle existe), pour ne jamais écrire « cote 1,29 · Équilibré »
  const profil = profilDe(o.p, aff?.cote ?? o.cote);
  if (!profil) return null;
  const b = o.market === "1X2" ? bc.get(o.matchId)?.get(o.sel) : undefined;
  const ci = b && releveFrais(b.at, o.kickoff) ? estimerBetclicCI(b.cote) : null;
  const cote: Cote | null = aff ? (aff.origine === "bookmaker"
    ? { cote: aff.cote, ou: `Cote ${aff.bookmaker}`, age: ilYA(book!.releveAt), frais: true }
    : { cote: aff.cote, ou: "Cote médiane", age: releve ? ilYA(releve) : null, frais: releve ? releveFrais(releve, o.kickoff) : false }) : null;
  return { matchId: o.matchId, home: o.home, away: o.away, kickoff: o.kickoff, comp: o.comp || null, market: o.market, param: o.param, sel: o.sel,
    marche: libelleMarche(o.market), label: o.label, p: o.p, profil, cote, book: book ? { cote: book.cote, bookmaker: book.bookmaker } : null, refCote: o.cote,
    couverture: o.source === "modele" ? "modele" : sg?.model ? "marche_modele" : "marche",
    betclic: b && ci ? { fr: b.cote, ci, age: ilYA(b.at) } : null };
}
const nn = <T,>(x: T | null): x is T => x !== null;

/** Pour chaque match, la meilleure option de chaque niveau de risque (marchés différents), Prudent d'abord. */
export function parProfil(options: Option[]): Map<string, { o: Option; profil: Categorie }[]> {
  const out = new Map<string, { o: Option; profil: Categorie }[]>();
  for (const o of [...options].sort((a, b) => b.p - a.p)) {
    const profil = profilDe(o.p, o.cote); if (!profil) continue;
    const l = out.get(o.matchId) ?? [];
    if (!l.some((x) => x.profil === profil || x.o.market === o.market)) l.push({ o, profil });
    out.set(o.matchId, l);
  }
  for (const l of out.values()) l.sort((a, b) => PROFILS.indexOf(a.profil) - PROFILS.indexOf(b.profil));
  return out;
}

/**
 * La partie de l'accueil qui est la même pour tout le monde : matchs, cotes, propositions, raisons. Aucune donnée
 * personnelle n'y entre (ni paris, ni sources suivies) : elle peut donc être gardée une minute et partagée.
 */
export type Commun = {
  /** Heure du calcul, et heure du prochain coup d'envoi parmi les matchs présentés : la valeur ne vaut plus rien après. */
  calculeLe: number; prochainCoupDEnvoi: number | null;
  avis: Avis | null; recherche: OptionRecherche[]; cartes: CarteMatch[]; repli: Awaited<ReturnType<typeof loadRepli>>;
  profils: Record<Categorie, Proposition[]>; profilsDeDemain: boolean;
  /** Les matchs de demain affichés (les NB_CARTES_DEMAIN premiers) ; nbDemainListe : combien ont au moins une proposition. */
  demain: MatchAVenir[]; nbDemainListe: number;
  /** Raisons des matchs des coups du jour, pour le briefing parlé, même quand leur carte n'est pas affichée. */
  pourquoiCoups: Record<string, Pourquoi | null>;
  nbPropositions: number; nbDemain: number; nbDemainAnalyses: number;
  /** Clés (match, marché, paramètre, sélection) des coups du jour : dit si un choix de l'abonné est aussi proposé par BETWISE. */
  clesCoups: string[];
};

/**
 * Calcule la partie commune. Lecture seule, tables de référence uniquement (matchs, cotes, coups du jour, historique,
 * classements). Avant le 28/11 ce calcul était refait à chaque visite, pour 120 matchs (aujourd'hui et demain) alors que
 * l'écran montre onze cartes : les cotes de bookmaker et les raisons ne sont plus lues que pour ce qui s'affiche.
 */
export async function calculerCommun(db: Db): Promise<Commun> {
  const ch = chrono("accueil-commun");
  const jour = jourDe(new Date().toISOString());
  // Matchs du jour (heure d'Abidjan) et ceux encore en cours d'hier soir
  const debut = new Date(Date.now() - 18 * 3600000).toISOString(), fin = new Date(Date.now() + 30 * 3600000).toISOString();
  const [coups, { data }, optAuj, optDemain] = await ch.e("jour", Promise.all([
    loadCoups(db),
    db.from("matches").select(MATCH).gte("kickoff_at", debut).lte("kickoff_at", fin).neq("statut", "annule").order("kickoff_at").limit(200),
    loadOptions(db, "auj"), loadOptions(db, "demain"),
  ]));
  const duJour = (data ?? []) as unknown as M[];
  // Prédictions du jour : uniquement les matchs pas encore commencés (21/11) ; le direct et les résultats sont dans Matchs
  const pasCommence = (statut: string, kickoff: string) => statut === "programme" && Date.parse(kickoff) > Date.now();
  const tous = duJour.filter((m) => jourDe(m.kickoff_at) === jour && pasCommence(m.statut, m.kickoff_at));
  const picks = coups.picks.filter((x) => pasCommence(x.statut, x.kickoff));
  const avisPick = avisDuJour(picks);

  // Demain : l'ordre d'affichage ne dépend que des options, on le connaît avant de lire les cotes
  const parTop5PuisHeure = ([, a]: [string, { o: Option }[]], [, b]: [string, { o: Option }[]]) => Number(!estTop5(a[0].o.comp)) - Number(!estTop5(b[0].o.comp)) || Date.parse(a[0].o.kickoff) - Date.parse(b[0].o.kickoff);
  const demainParProfil = parProfil(optDemain.options);
  const demainAffiche = [...demainParProfil.entries()].sort(parTop5PuisHeure).slice(0, NB_CARTES_DEMAIN);
  // Sans coup du jour encore à jouer, les « coups de demain » se choisissent parmi tous les matchs de demain
  const profilsDeDemain = !picks.some((x) => x.statut === "programme");
  const idsDemain = profilsDeDemain ? [...demainParProfil.keys()] : demainAffiche.map(([id]) => id);

  const ids = [...new Set([...tous.map((m) => m.id), ...picks.map((p) => p.match_id), ...idsDemain])];
  const [signals, releves, bc] = await ch.e("signaux", Promise.all([loadSignals(db, ids, { bookmakers: true }), relevesRef(db, ids), relevesBetclic(db, ids)]));

  const profilsAuj = parProfil(optAuj.options);
  const cartes = tous.map((m) => ({ ...carte(m, signals.get(m.id), releves.get(m.id)),
    propositions: (profilsAuj.get(m.id) ?? []).map(({ o }) => proposition(o, signals.get(m.id), releves.get(m.id), bc)).filter(nn) }));
  // En direct d'abord, puis à venir, puis terminés ; à heure égale, les matchs analysés avant les autres
  const rang = (c: CarteMatch) => (c.statut === "en_cours" ? 0 : c.statut === "programme" ? 1 : 2);
  // Les 5 grands championnats d'abord (21/11), puis les autres ; dans chaque groupe, du plus proche au plus lointain
  cartes.sort((a, b) => rang(a) - rang(b) || Number(!estTop5(a.comp)) - Number(!estTop5(b.comp)) || Date.parse(a.kickoff) - Date.parse(b.kickoff) || Number(!a.probs) - Number(!b.probs));

  let avis: Avis | null = null;
  if (avisPick) {
    const m = duJour.find((x) => x.id === avisPick.match_id) ?? (await db.from("matches").select(MATCH).eq("id", avisPick.match_id).maybeSingle()).data as unknown as M | null;
    if (m) {
      const c = carte(m, signals.get(avisPick.match_id), releves.get(avisPick.match_id), { market: avisPick.market, param: avisPick.param, sel: avisPick.sel });
      const p = c.choix?.p ?? avisPick.p;
      avis = { ...c, categorie: avisPick.categorie, perdSur100: Math.round((1 - p) * 100),
        expression: expression({ p, couverture: c.couverture, coteFraiche: !!c.choix?.cote?.frais }) };
    }
  }

  // Jour creux : rien d'analysé à venir aujourd'hui → les meilleures probabilités des prochains jours
  const analysesAVenir = cartes.filter((c) => c.probs && c.statut === "programme").length;
  const repli = !avis && analysesAVenir === 0 ? await loadRepli(db, 3) : [];

  // Meilleures options du jour par profil : les coups du jour (3 par niveau), sinon les meilleures options de demain
  const profils: Record<Categorie, Proposition[]> = { sur: [], audacieux: [], risque: [] };
  const optionDe = (pk: (typeof picks)[number]): Option => ({ matchId: pk.match_id, kickoff: pk.kickoff, home: pk.home, away: pk.away, comp: pk.comp ?? "", market: pk.market, param: pk.param, sel: pk.sel, label: pk.selection, famille: "resultat", p: pk.p, cote: pk.cote, source: "marche" });
  for (const pk of picks.filter((x) => x.statut === "programme")) {
    const x = proposition(optionDe(pk), signals.get(pk.match_id), releves.get(pk.match_id), bc);
    if (x) profils[x.profil].push(x);
  }
  for (const k of PROFILS) profils[k].sort((a, b) => Number(!estTop5(a.comp)) - Number(!estTop5(b.comp)));
  if (profilsDeDemain) {
    const vus = new Set<string>();
    for (const [, l] of [...demainParProfil.entries()].sort(([, a], [, b]) => Number(!estTop5(a[0].o.comp)) - Number(!estTop5(b[0].o.comp)))) for (const { o, profil } of l) {
      const x = proposition(o, signals.get(o.matchId), releves.get(o.matchId), bc);
      if (!x || profils[x.profil].length >= 3 || vus.has(`${o.matchId}|${x.profil}`)) continue;
      vus.add(`${o.matchId}|${x.profil}`); profils[x.profil].push(x);
    }
    for (const k of PROFILS) profils[k].sort((a, b) => Number(!estTop5(a.comp)) - Number(!estTop5(b.comp)) || b.p - a.p);
  }

  // Demain : les matchs analysés affichés, deux propositions chacun
  const demain: MatchAVenir[] = demainAffiche.map(([matchId, l]) => {
    const o = l[0].o;
    return { matchId, home: o.home, away: o.away, kickoff: o.kickoff, comp: o.comp || null, propositions: l.slice(0, 2).map(({ o: x }) => proposition(x, signals.get(matchId), releves.get(matchId), bc)).filter(nn) };
  });

  // Justification (forme, face-à-face) : seulement pour les cartes affichées et pour les matchs des coups du jour
  const idsCoups = [...new Set(PROFILS.flatMap((k) => profils[k].map((x) => x.matchId)))];
  const aJustifier = [...new Set([...cartes.slice(0, NB_CARTES_JOUR).filter((c) => c.statut === "programme" && c.probs).map((c) => c.id), ...demain.map((m) => m.matchId), ...idsCoups])];
  const raisons = await ch.e("pourquoi", loadPourquoi(db, aJustifier));
  ch.fin();
  for (const c of cartes) c.pourquoi = raisons.get(c.id) ?? null;
  for (const m of demain) m.pourquoi = raisons.get(m.matchId) ?? null;
  const pourquoiCoups: Record<string, Pourquoi | null> = Object.fromEntries(idsCoups.map((id) => [id, raisons.get(id) ?? null]));

  const nbPropositions = PROFILS.reduce((n, k) => n + profils[k].length, 0);
  // Recherche par fourchette : toutes les options calculées des matchs du jour pas encore commencés
  const recherche: OptionRecherche[] = optAuj.options.filter((o) => Date.parse(o.kickoff) > Date.now()).map((o) => {
    const sg = signals.get(o.matchId), bk = sg?.bookOdd(o.market, o.param, o.sel);
    const book = bk && releveFrais(bk.releveAt, o.kickoff) ? bk : null;
    return { matchId: o.matchId, home: o.home, away: o.away, kickoff: o.kickoff, comp: o.comp || null, label: o.label, p: o.p, cote: book?.cote ?? o.cote ?? null, ou: book ? book.bookmaker : o.cote ? "médiane" : null };
  }).slice(0, 1500);
  // Le prochain coup d'envoi parmi tout ce qui est présenté « à venir » : passé cette heure, la valeur doit être recalculée
  const maintenant = Date.now();
  const aVenir = [...tous.map((m) => m.kickoff_at), ...picks.map((x) => x.kickoff), ...recherche.map((o) => o.kickoff), ...demain.map((m) => m.kickoff), ...repli.map((r) => r.kickoff)]
    .map((k) => Date.parse(k)).filter((t) => t > maintenant);
  return { calculeLe: maintenant, prochainCoupDEnvoi: aVenir.length ? Math.min(...aVenir) : null,
    avis, recherche, cartes, repli, profils, profilsDeDemain, demain, nbDemainListe: demainParProfil.size, pourquoiCoups, nbPropositions,
    nbDemain: optDemain.nbMatchs, nbDemainAnalyses: optDemain.nbCouverts, clesCoups: coups.cles };
}

/** Durée de garde de la partie commune : une minute, comme les options avant le 28/11. */
export const GARDE_MS = 60_000;
/**
 * Une valeur gardée sert encore si elle a moins d'une minute et qu'aucun des matchs qu'elle présente « à venir » n'a
 * commencé depuis : un match commencé ne reste donc jamais affiché comme à venir, même une seconde.
 */
export const encoreValide = (c: Pick<Commun, "calculeLe" | "prochainCoupDEnvoi">, maintenant = Date.now()) =>
  maintenant >= c.calculeLe && maintenant - c.calculeLe < GARDE_MS && (c.prochainCoupDEnvoi === null || maintenant < c.prochainCoupDEnvoi);

/** Dans une instance du serveur : le calcul en cours ou sa dernière valeur. Les visites qui se suivent attendent le même calcul. */
let memoire: { p: Promise<Commun> } | null = null;
async function partagee(): Promise<Commun> {
  const m = memoire;
  if (m) {
    const c = await m.p.catch(() => null);
    if (c && encoreValide(c)) return c;
    if (memoire === m) memoire = null; // périmée ou en échec ; si une autre visite l'a déjà remplacée, on prend la sienne
  }
  memoire ??= { p: calculerCommun(createAdminClient() as never) };
  return memoire.p;
}
/**
 * Entre les instances : la mémoire de données de Next, sous une clé fixe. Elle peut rendre une valeur périmée (elle la
 * rafraîchit alors en arrière-plan, par le même calcul partagé) : communDuMoment la refuse et attend la valeur fraîche.
 * Lue avec le client serveur : uniquement des tables de référence, que tout abonné peut lire.
 */
const communGarde = unstable_cache(async () => partagee(), ["accueil-commun-v1"], { revalidate: GARDE_MS / 1000 });
async function communDuMoment(): Promise<Commun> {
  const c = await communGarde();
  return encoreValide(c) ? c : partagee();
}

/** Ce qui est propre à l'abonné, posé sur la partie commune : « ton pari » sur une carte, et ce que disent ses tipsters. */
export function personnaliser(commun: Commun, siens: Sien[]) {
  const { theirs } = reunir({ picks: [], cles: commun.clesCoups }, siens);
  const mesMatchs = new Set(theirs.filter((t) => t.type === "pari").map((t) => t.match_id));
  const cartes = commun.cartes.map((c) => ({ ...c, tonPari: mesMatchs.has(c.id) }));
  const avis = commun.avis ? { ...commun.avis, tonPari: mesMatchs.has(commun.avis.id) } : null;
  const tipsters: TipsterDuJour[] = theirs.filter((t) => t.type === "prono").slice(0, 4).map((t) => ({
    qui: t.qui, match: t.match, selection: t.selection, marche: libelleMarche(t.market), p: t.p, publieAvant: publieAvant(t.publie, t.kickoff), tone: t.tone, aussiBetwise: t.aussiBetwise,
  }));
  return { avis, recherche: commun.recherche, cartes, repli: commun.repli, tipsters, profils: commun.profils, profilsDeDemain: commun.profilsDeDemain,
    demain: commun.demain, nbDemainListe: commun.nbDemainListe, pourquoiCoups: commun.pourquoiCoups, nbPropositions: commun.nbPropositions,
    nbDemain: commun.nbDemain, nbDemainAnalyses: commun.nbDemainAnalyses,
    nbAnalyses: cartes.filter((c) => c.probs).length, nbSans: cartes.filter((c) => !c.probs).length };
}

export async function loadAccueil(db: Db, userId: string) {
  const ch = chrono("loadAccueil");
  const [commun, siens] = await Promise.all([ch.e("commun", communDuMoment()), ch.e("perso", loadLesSiens(db, userId))]);
  ch.fin();
  // Copie par visite : la valeur gardée est partagée entre les visites, personne ne doit pouvoir la modifier
  return personnaliser(structuredClone(commun), siens);
}
