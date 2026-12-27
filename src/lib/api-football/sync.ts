/**
 * Compétitions servies par API-Football : calendrier, scores (90 minutes) et cotes de référence.
 * Les sélections nationales partagent les fiches déjà créées (code nat:<nom anglais>) ;
 * les clubs ont un code af:<id>. Les compétitions déjà couvertes par football-data.org
 * (5 championnats, Ligue des champions) n'y figurent pas, pour ne pas créer de doublons.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../supabase/database.types";
import { NATION_FR } from "../odds-api/international";
import { teamSimilarity } from "../odds-api/client";
import type { AfFixture, ApiFootball } from "./client";

type Db = SupabaseClient<Database, "betwise">;
type Status = Database["betwise"]["Enums"]["match_status"];

export const AF_COMPETITIONS: Record<string, { league: number; season: number; nom: string; pays: string; saison: string; nations: boolean }> = {
  CANQ: { league: 36, season: 2027, nom: "Éliminatoires CAN 2027", pays: "Afrique", saison: "2026-2027", nations: true },
  AMI: { league: 10, season: 2026, nom: "Matchs amicaux internationaux", pays: "Monde", saison: "2026", nations: true },
  CAFCL: { league: 12, season: 2026, nom: "Ligue des champions CAF", pays: "Afrique", saison: "2026-2027", nations: false },
  CAFCC: { league: 20, season: 2026, nom: "Coupe de la confédération CAF", pays: "Afrique", saison: "2026-2027", nations: false },
  CIV1: { league: 386, season: 2026, nom: "Ligue 1 Côte d'Ivoire", pays: "Côte d'Ivoire", saison: "2026-2027", nations: false },
  // Lot 1, vague 1 (21/11/2026) : identifiants et saisons vérifiés par l'audit (scripts/discover-api-football.ts, branche audit-lot1)
  EL: { league: 3, season: 2026, nom: "Ligue Europa", pays: "Europe", saison: "2026-2027", nations: false },
  ECL: { league: 848, season: 2026, nom: "Ligue Conférence", pays: "Europe", saison: "2026-2027", nations: false },
  BE1: { league: 144, season: 2026, nom: "Belgique D1 (Jupiler Pro League)", pays: "Belgique", saison: "2026-2027", nations: false },
  BE2: { league: 145, season: 2026, nom: "Belgique D2 (Challenger Pro League)", pays: "Belgique", saison: "2026-2027", nations: false },
  TR1: { league: 203, season: 2026, nom: "Turquie D1 (Süper Lig)", pays: "Turquie", saison: "2026-2027", nations: false },
  TR2: { league: 204, season: 2026, nom: "Turquie D2 (1. Lig)", pays: "Turquie", saison: "2026-2027", nations: false },
  NL1: { league: 88, season: 2026, nom: "Pays-Bas D1 (Eredivisie)", pays: "Pays-Bas", saison: "2026-2027", nations: false },
  NL2: { league: 89, season: 2026, nom: "Pays-Bas D2 (Eerste Divisie)", pays: "Pays-Bas", saison: "2026-2027", nations: false },
  DK1: { league: 119, season: 2026, nom: "Danemark D1 (Superliga)", pays: "Danemark", saison: "2026-2027", nations: false },
  NO1: { league: 103, season: 2026, nom: "Norvège D1 (Eliteserien)", pays: "Norvège", saison: "2026", nations: false },
  KSA1: { league: 307, season: 2026, nom: "Arabie saoudite D1 (Saudi Pro League)", pays: "Arabie saoudite", saison: "2026-2027", nations: false },
  ELC: { league: 40, season: 2026, nom: "Angleterre D2 (Championship)", pays: "Angleterre", saison: "2026-2027", nations: false },
  FL2: { league: 62, season: 2026, nom: "Ligue 2", pays: "France", saison: "2026-2027", nations: false },
  BL2: { league: 79, season: 2026, nom: "2. Bundesliga", pays: "Allemagne", saison: "2026-2027", nations: false },
  SB: { league: 136, season: 2026, nom: "Serie B", pays: "Italie", saison: "2026-2027", nations: false },
  SD: { league: 141, season: 2026, nom: "Liga 2 (Segunda División)", pays: "Espagne", saison: "2026-2027", nations: false },
  // Vague 2 (21/11/2026)
  PT1: { league: 94, season: 2026, nom: "Portugal D1 (Liga Portugal)", pays: "Portugal", saison: "2026-2027", nations: false },
  SC1: { league: 179, season: 2026, nom: "Écosse D1 (Premiership)", pays: "Écosse", saison: "2026-2027", nations: false },
  CH1: { league: 207, season: 2026, nom: "Suisse D1 (Super League)", pays: "Suisse", saison: "2026-2027", nations: false },
  AT1: { league: 218, season: 2026, nom: "Autriche D1 (Bundesliga)", pays: "Autriche", saison: "2026-2027", nations: false },
  GR1: { league: 197, season: 2026, nom: "Grèce D1 (Super League)", pays: "Grèce", saison: "2026-2027", nations: false },
  RO1: { league: 283, season: 2026, nom: "Roumanie D1 (Liga I)", pays: "Roumanie", saison: "2026-2027", nations: false },
  QA1: { league: 305, season: 2026, nom: "Qatar D1 (Stars League)", pays: "Qatar", saison: "2026-2027", nations: false },
  ENG3: { league: 41, season: 2026, nom: "Angleterre D3 (League One)", pays: "Angleterre", saison: "2026-2027", nations: false },
  UWCL: { league: 525, season: 2026, nom: "Ligue des champions féminine", pays: "Europe", saison: "2026-2027", nations: false },
  ENGF: { league: 44, season: 2026, nom: "Angleterre D1 féminine (WSL)", pays: "Angleterre", saison: "2026-2027", nations: false },
  FRAF: { league: 64, season: 2026, nom: "France D1 féminine (Arkema Première Ligue)", pays: "France", saison: "2026-2027", nations: false },
  GERF: { league: 82, season: 2026, nom: "Allemagne D1 féminine (Frauen-Bundesliga)", pays: "Allemagne", saison: "2026-2027", nations: false },
  ESPF: { league: 142, season: 2026, nom: "Espagne D1 féminine (Liga F)", pays: "Espagne", saison: "2026-2027", nations: false },
  ITAF: { league: 139, season: 2026, nom: "Italie D1 féminine (Serie A Women)", pays: "Italie", saison: "2026-2027", nations: false },
};

// Noms API-Football → noms déjà utilisés pour les sélections (The Odds API)
const NATION_CANON: Record<string, string> = {
  "Türkiye": "Turkey", "Czechia": "Czech Republic", "Rep. Of Ireland": "Republic of Ireland", "Ireland": "Republic of Ireland",
  "Bosnia": "Bosnia & Herzegovina", "Bosnia and Herzegovina": "Bosnia & Herzegovina", "FYR Macedonia": "North Macedonia", "Macedonia": "North Macedonia",
  "Cote d'Ivoire": "Ivory Coast", "Côte d'Ivoire": "Ivory Coast", "USA": "United States", "Korea Republic": "South Korea", "Cape Verde Islands": "Cape Verde",
};
const NATION_FR_EXTRA: Record<string, string> = {
  "Cape Verde": "Cap-Vert", "DR Congo": "RD Congo", "Congo DR": "RD Congo", Congo: "Congo", Gabon: "Gabon", Togo: "Togo", Benin: "Bénin", Niger: "Niger", Chad: "Tchad",
  Mauritania: "Mauritanie", Gambia: "Gambie", "Guinea-Bissau": "Guinée-Bissau", "Sierra Leone": "Sierra Leone", Liberia: "Liberia", "Equatorial Guinea": "Guinée équatoriale",
  Angola: "Angola", Zambia: "Zambie", Zimbabwe: "Zimbabwe", Mozambique: "Mozambique", Madagascar: "Madagascar", Comoros: "Comores", Uganda: "Ouganda", Kenya: "Kenya",
  Tanzania: "Tanzanie", Ethiopia: "Éthiopie", Sudan: "Soudan", "South Sudan": "Soudan du Sud", Libya: "Libye", Rwanda: "Rwanda", Burundi: "Burundi", Namibia: "Namibie",
  Botswana: "Botswana", Eritrea: "Érythrée", Somalia: "Somalie", Djibouti: "Djibouti", "Sao Tome and Principe": "Sao Tomé-et-Principe", Seychelles: "Seychelles", "Cameroon": "Cameroun", Senegal: "Sénégal", Morocco: "Maroc", Algeria: "Algérie", Tunisia: "Tunisie", Egypt: "Égypte", Guinea: "Guinée", "South Africa": "Afrique du Sud", Suriname: "Suriname", Lithuania: "Lituanie", Malta: "Malte", Malawi: "Malawi", Lesotho: "Lesotho", Eswatini: "Eswatini", "Central African Republic": "Centrafrique", Mauritius: "Maurice",
  Brazil: "Brésil", Argentina: "Argentine", "United States": "États-Unis", Mexico: "Mexique", Japan: "Japon", "South Korea": "Corée du Sud", "Saudi Arabia": "Arabie saoudite",
  Qatar: "Qatar", Iran: "Iran", Australia: "Australie", Canada: "Canada", Colombia: "Colombie", Uruguay: "Uruguay", Chile: "Chili", Peru: "Pérou", Ecuador: "Équateur",
  Paraguay: "Paraguay", China: "Chine", India: "Inde", "New Zealand": "Nouvelle-Zélande", Jordan: "Jordanie", Iraq: "Irak", "United Arab Emirates": "Émirats arabes unis",
};

export function mapStatus(s: string): Status {
  if (["FT", "AET", "PEN"].includes(s)) return "termine";
  if (["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT", "SUSP"].includes(s)) return "en_cours";
  if (s === "PST") return "reporte";
  if (["CANC", "ABD", "AWD", "WO"].includes(s)) return "annule";
  return "programme";
}
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Calendrier J-3 → J+14 et scores d'une compétition. Une requête. */
export async function syncAfCompetition(db: Db, api: ApiFootball, code: string) {
  const c = AF_COMPETITIONS[code];
  const all = await api.fixtures(c.league, c.season, iso(new Date(Date.now() - 3 * 86400000)), iso(new Date(Date.now() + 14 * 86400000)));
  // Amicaux : on écarte les sélections de jeunes (U17 à U23), trop nombreuses et peu jouées
  const fx = c.nations ? all.filter((f) => !/\bU\d{2}\b/.test(`${f.teams.home.name} ${f.teams.away.name}`)) : all;
  if (!fx.length) return { matches: 0, finished: 0 };

  const { data: comp, error: ce } = await db.from("competitions")
    .upsert({ code_externe: code, nom: c.nom, pays: c.pays, saison: c.saison, couverte_auto: true }, { onConflict: "code_externe" }).select("id").single();
  if (ce) throw ce;

  const teamRow = (t: { id: number; name: string }) => {
    if (!c.nations) return { code_externe: `af:${t.id}`, nom: t.name, alias: [] as string[], competition_id: comp.id as string | null };
    const en = NATION_CANON[t.name] ?? t.name;
    const fr = NATION_FR[en] ?? NATION_FR_EXTRA[en];
    return { code_externe: `nat:${en}`, nom: fr ?? en, alias: fr && fr !== en ? [en] : [], competition_id: null as string | null };
  };
  const uniq = new Map<string, ReturnType<typeof teamRow>>();
  for (const f of fx) for (const t of [f.teams.home, f.teams.away]) { const r = teamRow(t); uniq.set(r.code_externe, r); }
  // Club déjà connu par un autre championnat (ex. Lyon en Ligue Europa, venu de football-data.org) : on reprend son équipe
  // grâce aux identifiants API-Football déjà rattachés à ses matchs, au lieu d'en créer un doublon.
  const tid = new Map<string, string>();
  if (!c.nations) {
    const afIds = [...new Set(fx.flatMap((f) => [f.teams.home.id, f.teams.away.id]))];
    const [{ data: hs }, { data: as }] = await Promise.all([
      db.from("matches").select("af_home_id, home_team_id").in("af_home_id", afIds).limit(1000),
      db.from("matches").select("af_away_id, away_team_id").in("af_away_id", afIds).limit(1000),
    ]);
    for (const h of hs ?? []) if (h.af_home_id) tid.set(`af:${h.af_home_id}`, h.home_team_id);
    for (const a of as ?? []) if (a.af_away_id) tid.set(`af:${a.af_away_id}`, a.away_team_id);
  }
  const aCreer = [...uniq.values()].filter((r) => !tid.has(r.code_externe));
  if (aCreer.length) {
    const { data: teams, error: te } = await db.from("teams").upsert(aCreer, { onConflict: "code_externe" }).select("id, code_externe");
    if (te) throw te;
    for (const t of teams) tid.set(t.code_externe!, t.id);
  }

  const now = new Date().toISOString();
  const rows = fx.map((f: AfFixture) => {
    const statut = mapStatus(f.fixture.status.short);
    const done = statut === "termine";
    return {
      code_externe: `af:${f.fixture.id}`, af_fixture_id: f.fixture.id, af_home_id: f.teams.home.id, af_away_id: f.teams.away.id, competition_id: comp.id,
      home_team_id: tid.get(teamRow(f.teams.home).code_externe)!, away_team_id: tid.get(teamRow(f.teams.away).code_externe)!,
      kickoff_at: f.fixture.date, statut,
      // score à la fin du temps réglementaire : c'est lui qui règle les paris
      score_home: done ? f.score.fulltime.home ?? f.goals.home : statut === "en_cours" ? f.goals.home : null,
      score_away: done ? f.score.fulltime.away ?? f.goals.away : statut === "en_cours" ? f.goals.away : null,
      ht_home: f.score.halftime?.home ?? null, ht_away: f.score.halftime?.away ?? null, // score à la pause : règle les paris de mi-temps
      source_resultat: done ? "api-football" : null, result_at: done ? now : null, updated_at: now,
    };
  });
  const { error } = await db.from("matches").upsert(rows, { onConflict: "code_externe" });
  if (error) throw error;
  return { matches: rows.length, finished: rows.filter((r) => r.statut === "termine").length };
}

const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Cotes de référence (médiane des bookmakers) : 1X2 et plus/moins 2,5 des matchs à venir. */
export async function syncAfOdds(db: Db, api: ApiFootball, code: string) {
  const c = AF_COMPETITIONS[code];
  const { data: comp } = await db.from("competitions").select("id").eq("code_externe", code).maybeSingle();
  if (!comp) return { rows: 0, matches: 0 };
  const { data: ms } = await db.from("matches").select("id, code_externe").eq("competition_id", comp.id).eq("statut", "programme").gte("kickoff_at", new Date().toISOString());
  if (!ms?.length) return { rows: 0, matches: 0 };
  const byCode = new Map(ms.map((m) => [m.code_externe!, m.id]));
  const odds = await api.odds(c.league, c.season);
  const observedAt = new Date().toISOString();
  const rows: Database["betwise"]["Tables"]["odds_observations"]["Insert"][] = [];
  let matched = 0;
  for (const o of odds) {
    const id = byCode.get(`af:${o.fixture.id}`);
    if (!id) continue;
    matched++;
    const acc: Record<string, number[]> = { "1": [], N: [], "2": [], Plus: [], Moins: [] };
    for (const b of o.bookmakers) for (const bet of b.bets) {
      if (bet.name === "Match Winner") for (const v of bet.values) { const k = v.value === "Home" ? "1" : v.value === "Draw" ? "N" : v.value === "Away" ? "2" : null; if (k) acc[k].push(Number(v.odd)); }
      if (bet.name === "Goals Over/Under") for (const v of bet.values) { if (v.value === "Over 2.5") acc.Plus.push(Number(v.odd)); if (v.value === "Under 2.5") acc.Moins.push(Number(v.odd)); }
    }
    for (const sel of ["1", "N", "2"]) { const m = median(acc[sel]); if (m) rows.push({ match_id: id, market_code: "1X2", selection: sel, cote: Math.round(m * 1000) / 1000, bookmaker: "ref:eu-median", origine: "api", observed_at: observedAt }); }
    for (const sel of ["Plus", "Moins"]) { const m = median(acc[sel]); if (m) rows.push({ match_id: id, market_code: "OU", market_param: 2.5, selection: sel, cote: Math.round(m * 1000) / 1000, bookmaker: "ref:eu-median", origine: "api", observed_at: observedAt }); }
  }
  if (rows.length) { const { error } = await db.from("odds_observations").insert(rows); if (error) throw error; }
  return { rows: rows.length, matches: matched };
}


/** Compétitions dont le calendrier vient d'une autre source : on leur rattache l'identifiant API-Football pour le direct. */
export const AF_LINKED: Record<string, { league: number; season: number }> = {
  UNL: { league: 5, season: 2026 }, CL: { league: 2, season: 2026 }, PL: { league: 39, season: 2026 }, PD: { league: 140, season: 2026 },
  SA: { league: 135, season: 2026 }, BL1: { league: 78, season: 2026 }, FL1: { league: 61, season: 2026 },
};

export async function linkAfFixtures(db: Db, api: ApiFootball, code: string) {
  const { data: comp } = await db.from("competitions").select("id").eq("code_externe", code).maybeSingle();
  if (!comp) return { linked: 0, pending: 0 };
  const { data: ms } = await db.from("matches")
    .select("id, kickoff_at, home:teams!matches_home_team_id_fkey(nom, alias), away:teams!matches_away_team_id_fkey(nom, alias)")
    .eq("competition_id", comp.id).is("af_fixture_id", null).neq("statut", "termine")
    .gte("kickoff_at", new Date(Date.now() - 86400000).toISOString()).lte("kickoff_at", new Date(Date.now() + 15 * 86400000).toISOString());
  const { data: noTeams } = await db.from("matches").select("id, af_fixture_id").eq("competition_id", comp.id).not("af_fixture_id", "is", null).is("af_home_id", null).limit(200);
  if (!ms?.length && !noTeams?.length) return { linked: 0, pending: 0 };
  const c = AF_LINKED[code];
  const fx = await api.fixtures(c.league, c.season, iso(new Date(Date.now() - 86400000)), iso(new Date(Date.now() + 15 * 86400000)));
  type T = { nom: string; alias: string[] };
  const one = (v: T | T[] | null) => (Array.isArray(v) ? v[0] : v);
  const sim = (name: string, t: T | null | undefined) => (t ? Math.max(...[t.nom, ...t.alias].map((x) => teamSimilarity(NATION_CANON[name] ?? name, x))) : 0);
  for (const m of noTeams ?? []) {
    const f = fx.find((x) => x.fixture.id === m.af_fixture_id);
    if (f) await db.from("matches").update({ af_home_id: f.teams.home.id, af_away_id: f.teams.away.id }).eq("id", m.id);
  }
  let linked = 0;
  const used = new Set<number>((noTeams ?? []).map((m) => m.af_fixture_id!));
  for (const m of ms ?? []) {
    let best: { id: number; score: number; h: number; a: number } | null = null;
    for (const f of fx) {
      if (used.has(f.fixture.id) || Math.abs(Date.parse(f.fixture.date) - Date.parse(m.kickoff_at)) > 4 * 3600000) continue;
      const sh = sim(f.teams.home.name, one(m.home as T | T[] | null)), sa = sim(f.teams.away.name, one(m.away as T | T[] | null));
      // les deux équipes doivent se ressembler ; un seul côté suffit si l'autre est sans ambiguïté et l'heure identique
      const score = Math.min(sh, sa) >= 0.34 ? (sh + sa) / 2 : Math.max(sh, sa) >= 0.99 && f.fixture.date.slice(0, 16) === new Date(m.kickoff_at).toISOString().slice(0, 16) ? 0.6 : 0;
      if (score >= 0.5 && (!best || score > best.score)) best = { id: f.fixture.id, score, h: f.teams.home.id, a: f.teams.away.id };
    }
    if (!best) continue;
    used.add(best.id);
    const { error } = await db.from("matches").update({ af_fixture_id: best.id, af_home_id: best.h, af_away_id: best.a }).eq("id", m.id);
    if (!error) linked++;
  }
  return { linked, pending: (ms?.length ?? 0) - linked };
}

/** Applique des matchs API-Football (direct ou terminés) aux matchs suivis. Renvoie le nombre de matchs passés à « terminé ». */
export async function applyFixtures(db: Db, fixtures: AfFixture[]) {
  if (!fixtures.length) return { updated: 0, finished: 0 };
  const { data: ms } = await db.from("matches").select("id, af_fixture_id, statut, score_home, score_away, minute, ht_home").in("af_fixture_id", fixtures.map((f) => f.fixture.id));
  let updated = 0, finished = 0;
  const now = new Date().toISOString();
  for (const m of ms ?? []) {
    if (m.statut === "termine") continue;
    const f = fixtures.find((x) => x.fixture.id === m.af_fixture_id)!;
    const statut = mapStatus(f.fixture.status.short);
    if (statut === "programme") continue;
    const done = statut === "termine";
    const sh = done ? f.score.fulltime.home ?? f.goals.home : f.goals.home, sa = done ? f.score.fulltime.away ?? f.goals.away : f.goals.away;
    const minute = statut === "en_cours" ? f.fixture.status.elapsed : null;
    const hth = f.score.halftime?.home ?? null, hta = f.score.halftime?.away ?? null;
    if (m.statut === statut && m.score_home === sh && m.score_away === sa && m.minute === minute && (hth === null || m.ht_home !== null)) continue;
    const { error } = await db.from("matches").update({
      statut, score_home: sh, score_away: sa, minute, live_at: now, updated_at: now,
      ...(hth !== null && hta !== null ? { ht_home: hth, ht_away: hta } : {}),
      // pendant le match : buteurs et chronologie, pour la fiche match et la notification de but
      ...(!done && Array.isArray(f.events) && f.events.length ? { details: JSON.parse(JSON.stringify({ buteurs: detailsOf(f).details.buteurs ?? [], evts: timelineOf(f) })) } : {}),
      ...(done ? { source_resultat: "api-football", result_at: now } : {}),
    }).eq("id", m.id);
    if (error) throw error;
    updated++; if (done) finished++;
  }
  return { updated, finished };
}

/**
 * Rattrapage des scores (27/12) : l'import normal ne relit que les trois derniers jours. Après une panne plus longue
 * (compte suspendu du 11 au 21/12), des matchs joués restaient « à venir ». On les redemande par identifiant, 20 par requête.
 */
export async function rattraperScores(db: Db, api: Pick<ApiFootball, "byIds">, maintenant = Date.now()): Promise<{ demandes: number; termines: number }> {
  const { data, error } = await db.from("matches").select("af_fixture_id").in("statut", ["programme", "en_cours"]).not("af_fixture_id", "is", null)
    .lt("kickoff_at", new Date(maintenant - 4 * 3600000).toISOString()).gte("kickoff_at", new Date(maintenant - 45 * 86400000).toISOString()).order("kickoff_at").limit(400);
  if (error) throw error;
  const ids = [...new Set((data ?? []).map((m) => m.af_fixture_id!))];
  let termines = 0;
  for (let i = 0; i < ids.length; i += 20) termines += (await applyFixtures(db, await api.byIds(ids.slice(i, i + 20)))).finished;
  return { demandes: ids.length, termines };
}

export type MatchDetails = {
  corners?: [number, number]; jaunes?: [number, number]; rouges?: [number, number]; tirs?: [number, number]; cadres?: [number, number];
  /** Fautes et hors-jeu par équipe : relevés depuis le 19/11/2026 (absents des matchs détaillés avant). */
  fautes?: [number, number]; hors_jeu?: [number, number];
  buteurs?: { n: string; e: "1" | "2"; m: number; x?: number }[]; issue?: "FT" | "AET" | "PEN"; vainqueur?: "1" | "2" | null;
  /** Chronologie affichée sur la fiche match : buts, buts contre son camp, penalties manqués, cartons. */
  evts?: { t: "but" | "pen" | "csc" | "pen_rate" | "jaune" | "rouge"; n: string | null; e: "1" | "2"; m: number; x?: number }[];
  /** Joueurs du match (depuis le 19/11/2026) : minutes jouées, tirs, tirs cadrés, passes décisives. */
  joueurs?: { n: string; e: "1" | "2"; min: number; t: number; c: number; pd: number }[];
};

/** Statistiques par joueur de la feuille de match ; absentes tant que le fournisseur ne les a pas publiées. */
export function joueursOf(f: AfFixture): MatchDetails["joueurs"] {
  const out: NonNullable<MatchDetails["joueurs"]> = [];
  for (const t of f.players ?? []) {
    const e = t.team.id === f.teams.home.id ? "1" as const : t.team.id === f.teams.away.id ? "2" as const : null;
    if (!e) continue;
    for (const p of t.players) {
      const s = p.statistics?.[0]; if (!s || !p.player?.name) continue;
      out.push({ n: p.player.name, e, min: s.games?.minutes ?? 0, t: s.shots?.total ?? 0, c: s.shots?.on ?? 0, pd: s.goals?.assists ?? 0 });
    }
  }
  // Une feuille où personne n'a joué une minute n'est pas encore publiée
  return out.some((x) => x.min > 0) ? out : undefined;
}

/** Chronologie d'un match à partir de sa feuille d'événements (direct ou match terminé). */
export function timelineOf(f: AfFixture): NonNullable<MatchDetails["evts"]> {
  const out: NonNullable<MatchDetails["evts"]> = [];
  for (const e of f.events ?? []) {
    if (e.comments === "Penalty Shootout") continue;
    const t = e.type === "Goal" ? (e.detail === "Normal Goal" ? "but" : e.detail === "Penalty" ? "pen" : e.detail === "Own Goal" ? "csc" : e.detail === "Missed Penalty" ? "pen_rate" : null)
      : e.type === "Card" ? (e.detail === "Yellow Card" ? "jaune" : /red/i.test(e.detail) ? "rouge" : null) : null;
    if (!t) continue;
    out.push({ t, n: e.player?.name ?? null, e: e.team.id === f.teams.home.id ? "1" : "2", m: e.time.elapsed ?? 0, ...(e.time.extra ? { x: e.time.extra } : {}) });
  }
  return out;
}

/** Détail d'un match terminé (corners, cartons, tirs, buteurs, issue) à partir d'un match demandé par identifiant. */
export function detailsOf(f: AfFixture): { details: MatchDetails; hasStats: boolean } {
  const d: MatchDetails = {};
  const of = (teamId: number) => f.statistics?.find((s) => s.team.id === teamId)?.statistics ?? null;
  const sh = of(f.teams.home.id), sa = of(f.teams.away.id);
  const hasStats = !!sh?.length && !!sa?.length;
  if (hasStats) {
    // Une valeur vide dans une feuille de statistiques publiée vaut zéro (aucun carton rouge, par exemple)
    const val = (list: NonNullable<typeof sh>, type: string) => { const v = list.find((x) => x.type === type)?.value; return v === null || v === undefined ? 0 : Number(v) || 0; };
    const pair = (type: string): [number, number] | undefined => (sh!.some((x) => x.type === type) && sa!.some((x) => x.type === type) ? [val(sh!, type), val(sa!, type)] : undefined);
    d.corners = pair("Corner Kicks"); d.jaunes = pair("Yellow Cards"); d.rouges = pair("Red Cards"); d.tirs = pair("Total Shots"); d.cadres = pair("Shots on Goal");
    d.fautes = pair("Fouls"); d.hors_jeu = pair("Offsides");
  }
  d.joueurs = joueursOf(f);
  const st = f.fixture.status.short;
  if (st === "FT" || st === "AET" || st === "PEN") d.issue = st;
  d.vainqueur = f.teams.home.winner === true ? "1" : f.teams.away.winner === true ? "2" : null;
  // Buteurs : buts marqués dans le jeu (penalties compris), hors buts contre son camp et hors séance de tirs au but
  if (Array.isArray(f.events)) {
    const goals = f.events.filter((e) => e.type === "Goal" && (e.detail === "Normal Goal" || e.detail === "Penalty") && e.comments !== "Penalty Shootout" && e.player?.name);
    const total = (f.score.fulltime.home ?? f.goals.home ?? 0) + (f.score.fulltime.away ?? f.goals.away ?? 0);
    // feuille d'événements vide alors qu'il y a eu des buts : pas publiée, on ne règle pas les buteurs dessus
    d.evts = timelineOf(f);
    if (f.events.length > 0 || total === 0) d.buteurs = goals.map((e) => ({ n: e.player.name!, e: e.team.id === f.teams.home.id ? "1" as const : "2" as const, m: e.time.elapsed ?? 0, ...(e.time.extra ? { x: e.time.extra } : {}) }));
  }
  return { details: d, hasStats };
}

/** Complète le détail des matchs terminés récemment (une requête pour 20 matchs). Les statistiques arrivent parfois quelques minutes après la fin. */
export async function fillDetails(db: Db, api: ApiFootball): Promise<{ filled: number }> {
  const { data: ms } = await db.from("matches").select("id, af_fixture_id, result_at, ht_home")
    .eq("statut", "termine").not("af_fixture_id", "is", null).is("details_at", null)
    .gte("result_at", new Date(Date.now() - 3 * 86400000).toISOString()).order("result_at").limit(20);
  if (!ms?.length) return { filled: 0 };
  const fixtures = await api.byIds(ms.map((m) => m.af_fixture_id!));
  let filled = 0;
  const now = new Date().toISOString();
  for (const m of ms) {
    const f = fixtures.find((x) => x.fixture.id === m.af_fixture_id);
    if (!f) continue;
    const { details, hasStats } = detailsOf(f);
    const recent = m.result_at ? Date.now() - Date.parse(m.result_at) < 20 * 60000 : false;
    if (!hasStats && recent) continue; // on réessaie à la minute suivante
    const { error } = await db.from("matches").update({
      details: JSON.parse(JSON.stringify(details)), details_at: now,
      ...(m.ht_home === null && f.score.halftime?.home != null && f.score.halftime?.away != null ? { ht_home: f.score.halftime.home, ht_away: f.score.halftime.away } : {}),
    }).eq("id", m.id);
    if (error) throw error;
    filled++;
  }
  return { filled };
}

/** Compétitions dont on garde le classement (championnats et phases de groupes). */
/** Vague 2 (21/11/2026) : autres D1, League One, féminines. */
export const VAGUE2 = ["PT1", "SC1", "CH1", "AT1", "GR1", "RO1", "QA1", "ENG3", "UWCL", "ENGF", "FRAF", "GERF", "ESPF", "ITAF"];

export const AF_STANDINGS: Record<string, { league: number; season: number }> = {
  ...AF_LINKED, CIV1: { league: 386, season: 2026 }, CANQ: { league: 36, season: 2027 }, CAFCL: { league: 12, season: 2026 }, CAFCC: { league: 20, season: 2026 },
  ...Object.fromEntries(["EL", "ECL", "BE1", "BE2", "TR1", "TR2", "NL1", "NL2", "DK1", "NO1", "KSA1", "ELC", "FL2", "BL2", "SB", "SD", ...VAGUE2].map((k) => [k, { league: AF_COMPETITIONS[k].league, season: AF_COMPETITIONS[k].season }])),
};

type BilanAf = { played?: number | null; win?: number | null; draw?: number | null; lose?: number | null; goals?: { for?: number | null; against?: number | null } } | null | undefined;
const bilan = (b: BilanAf) => (b && b.played ? { j: b.played, g: b.win ?? 0, n: b.draw ?? 0, p: b.lose ?? 0, bp: b.goals?.for ?? 0, bc: b.goals?.against ?? 0 } : null);

/** Classement d'une compétition, avec les noms d'équipes de BETWISE quand l'équipe est connue. Une requête. */
export async function syncStandings(db: Db, api: ApiFootball, code: string) {
  const c = AF_STANDINGS[code];
  const groups = await api.standings(c.league, c.season);
  if (!groups.length) return { rows: 0 };
  const ids = groups.flat().map((r) => r.team.id);
  // équipe BETWISE correspondante, d'après les matchs déjà rattachés
  const [{ data: hs }, { data: as }] = await Promise.all([
    db.from("matches").select("af_home_id, team:teams!matches_home_team_id_fkey(id, nom)").in("af_home_id", ids).limit(1000),
    db.from("matches").select("af_away_id, team:teams!matches_away_team_id_fkey(id, nom)").in("af_away_id", ids).limit(1000),
  ]);
  type T = { id: string; nom: string };
  const one = (v: T | T[] | null) => (Array.isArray(v) ? v[0] ?? null : v);
  const local = new Map<number, T>();
  for (const r of hs ?? []) { const t = one(r.team as T | T[] | null); if (r.af_home_id && t) local.set(r.af_home_id, t); }
  for (const r of as ?? []) { const t = one(r.team as T | T[] | null); if (r.af_away_id && t) local.set(r.af_away_id, t); }
  const now = new Date().toISOString();
  const multi = groups.length > 1;
  const rows = groups.flatMap((g) => g.map((r) => ({
    comp_code: code, groupe: multi ? (r.group ?? "").replace(/\bGroup\b/i, "Groupe").replace(/\bLeague\b/i, "Ligue").slice(0, 40) : "", af_team_id: r.team.id, saison: c.season, rang: r.rank,
    team_nom: local.get(r.team.id)?.nom ?? NATION_FR_EXTRA[NATION_CANON[r.team.name] ?? r.team.name] ?? r.team.name, team_id: local.get(r.team.id)?.id ?? null,
    joues: r.all.played ?? 0, gagnes: r.all.win ?? 0, nuls: r.all.draw ?? 0, perdus: r.all.lose ?? 0, bp: r.all.goals.for ?? 0, bc: r.all.goals.against ?? 0,
    diff: r.goalsDiff ?? 0, points: r.points ?? 0, forme: r.form, zone: r.description, updated_at: now,
    // Bilans domicile / extérieur de la saison (0057), quand API-Football les donne
    domicile: bilan(r.home), exterieur: bilan(r.away),
  })));
  const { error } = await db.from("standings").upsert(rows, { onConflict: "comp_code,groupe,af_team_id" });
  if (error) throw error;
  return { rows: rows.length };
}
