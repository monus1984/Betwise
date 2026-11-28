/**
 * Lot 1 de l'audit du 28/11 (vitesse de Prédictions) : compare l'ancien et le nouveau chargement de l'accueil sur les
 * données réelles, en lecture seule, avant toute mise en ligne.
 *
 *  1. Cotes de bookmaker : l'ancienne lecture (trois matchs par requête) et la nouvelle (cotes lues sous leur match)
 *     rendent-elles exactement les mêmes cotes ?
 *  2. Accueil entier : ce que l'écran affiche est-il identique entre l'ancienne version et la nouvelle ?
 *  3. Combien de requêtes, d'octets et de temps pour chacune.
 *
 * L'ancienne version est celle du commit de référence, copiée à côté de la nouvelle par le workflow
 * (load.ancien.ts, signals.ancien.ts, today.ancien.ts). Aucune donnée personnelle n'est lue ni affichée : le client
 * serveur ne lit que des tables de référence, et l'identifiant d'abonné utilisé n'existe pas.
 */
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { calculerCommun, personnaliser } from "../src/lib/accueil/load";
import { NB_CARTES_DEMAIN, NB_CARTES_JOUR } from "../src/lib/accueil/regles";
import { loadLesSiens } from "../src/lib/coach/today";
import { loadBookOdds } from "../src/lib/probs/signals";

const ABONNE_INEXISTANT = "00000000-0000-4000-8000-000000000000";
/** Essai à blanc (MESURE_HORS_LIGNE=1) : aucune requête ne part, chaque lecture répond « aucune ligne ». Sert à vérifier que le script tourne. */
const HORS_LIGNE = process.env.MESURE_HORS_LIGNE === "1";
const pause = (ms: number) => new Promise((r) => setTimeout(r, HORS_LIGNE ? 0 : ms));
const mediane = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2); };

// ----- Client qui compte ses requêtes -----
const compteur = { requetes: 0, octets: 0, enAttente: [] as Promise<unknown>[], parTable: new Map<string, number>() };
const fetchCompte: typeof fetch = async (input, init) => {
  compteur.requetes++;
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const table = /\/rest\/v1\/(?:rpc\/)?([a-z_]+)/.exec(url)?.[1] ?? "autre";
  compteur.parTable.set(table, (compteur.parTable.get(table) ?? 0) + 1);
  const r = HORS_LIGNE ? new Response("[]", { status: 200, headers: { "content-type": "application/json" } }) : await fetch(input, init);
  compteur.enAttente.push(r.clone().arrayBuffer().then((b) => { compteur.octets += b.byteLength; }).catch(() => {}));
  return r;
};
type Mesure<T> = { valeur: T; ms: number; requetes: number; octets: number; parTable: Record<string, number> };
async function mesurer<T>(f: () => Promise<T>): Promise<Mesure<T>> {
  compteur.requetes = 0; compteur.octets = 0; compteur.enAttente = []; compteur.parTable = new Map();
  const t = Date.now();
  const valeur = await f();
  const ms = Date.now() - t;
  await Promise.all(compteur.enAttente);
  return { valeur, ms, requetes: compteur.requetes, octets: compteur.octets, parTable: Object.fromEntries([...compteur.parTable.entries()].sort((a, b) => b[1] - a[1])) };
}

// ----- Comparaison en profondeur : les chemins où deux valeurs diffèrent -----
function differences(a: unknown, b: unknown, chemin = "", out: string[] = []): string[] {
  if (out.length >= 25) return out;
  if (a === b || (a == null && b == null)) return out;
  if (typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-9) return out;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`${chemin} : ${a.length} éléments avant, ${b.length} après`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) differences(a[i], b[i], `${chemin}[${i}]`, out);
    return out;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) differences((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], chemin ? `${chemin}.${k}` : k, out);
    return out;
  }
  out.push(`${chemin} : ${JSON.stringify(a)?.slice(0, 80)} avant, ${JSON.stringify(b)?.slice(0, 80)} après`);
  return out;
}
const cleCote = (o: { market: string; param: number | null; sel: string; cote: number; bookmaker: string; releveAt: string }) => `${o.market}|${o.param}|${o.sel}|${o.cote}|${o.bookmaker}|${o.releveAt}`;
const sansPourquoi = <T extends { pourquoi?: unknown }>(x: T) => { const { pourquoi: _p, ...reste } = x; return reste; };

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant");
  const db = createClient(url, cle, { db: { schema: "betwise" }, auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: fetchCompte } });
  (globalThis as unknown as { dbMesure: unknown }).dbMesure = db;
  const ancienChargement = "../src/lib/accueil/load.ancien", anciensSignaux = "../src/lib/probs/signals.ancien";
  const ancien = await import(ancienChargement) as { loadAccueil: (db: never, userId: string) => Promise<Record<string, unknown>> };
  const signauxAnciens = await import(anciensSignaux) as { loadBookOdds: (db: never, ids: string[]) => Promise<Map<string, Parameters<typeof cleCote>[0][]>> };
  const rapport: Record<string, unknown> = { quand: new Date().toISOString() };
  let echec = false;

  // 1. Cotes de bookmaker : mêmes cotes, match par match ?
  const debut = new Date().toISOString(), fin = new Date(Date.now() + 40 * 3600000).toISOString();
  const { data: ms } = await db.from("matches").select("id").eq("statut", "programme").gte("kickoff_at", debut).lte("kickoff_at", fin).order("kickoff_at").limit(120);
  const ids = (ms ?? []).map((m) => m.id as string);
  const avant = await mesurer(() => signauxAnciens.loadBookOdds(db as never, ids));
  await pause(4000);
  const apres = await mesurer(() => loadBookOdds(db as never, ids));
  let matchsDifferents = 0, cotesAvant = 0, cotesApres = 0, matchsAvecCotes = 0;
  for (const id of ids) {
    const a = (avant.valeur.get(id) ?? []).map(cleCote).sort(), b = (apres.valeur.get(id) ?? []).map(cleCote).sort();
    cotesAvant += a.length; cotesApres += b.length; if (b.length) matchsAvecCotes++;
    if (a.length !== b.length || a.some((x, i) => x !== b[i])) matchsDifferents++;
  }
  rapport.cotes = { matchs: ids.length, matchsAvecCotes, cotesAvant, cotesApres, matchsDifferents,
    avant: { ms: avant.ms, requetes: avant.requetes, octets: avant.octets }, apres: { ms: apres.ms, requetes: apres.requetes, octets: apres.octets } };
  if (matchsDifferents || cotesAvant !== cotesApres) echec = true;
  console.log(`1. Cotes de bookmaker sur ${ids.length} matchs à venir (${matchsAvecCotes} avec des cotes) : ${cotesAvant} cotes avant, ${cotesApres} après, ${matchsDifferents} match(s) différent(s).`);
  console.log(`   Avant : ${avant.requetes} requêtes, ${Math.round(avant.octets / 1024)} Ko, ${avant.ms} ms. Après : ${apres.requetes} requêtes, ${Math.round(apres.octets / 1024)} Ko, ${apres.ms} ms.`);

  // 2 et 3. Accueil entier : trois passages de chaque version, en alternance
  const nouveau = async () => {
    const [commun, siens] = await Promise.all([calculerCommun(db as never), loadLesSiens(db as never, ABONNE_INEXISTANT)]);
    // Aller-retour en texte, comme le fait la mémoire commune : on compare ce qui en ressort
    const texte = JSON.stringify(commun);
    return { acc: personnaliser(JSON.parse(texte), siens), octetsGardes: Buffer.byteLength(texte) };
  };
  const passes: { avant: Mesure<Record<string, unknown>>; apres: Mesure<Awaited<ReturnType<typeof nouveau>>> }[] = [];
  for (let i = 0; i < 3; i++) {
    await pause(6000);
    const a = await mesurer(() => ancien.loadAccueil(db as never, ABONNE_INEXISTANT));
    await pause(6000);
    const b = await mesurer(nouveau);
    passes.push({ avant: a, apres: b });
  }

  // Ce que l'écran affiche, comparé sur le passage où les deux versions se suivent de plus près : le dernier
  const A = passes[2].avant.valeur as Record<string, never>, B = passes[2].apres.valeur.acc as unknown as Record<string, never>;
  type Carte = { pourquoi?: unknown };
  const cartesA = A.cartes as Carte[], cartesB = B.cartes as Carte[], demainA = (A.demain as Carte[]).slice(0, NB_CARTES_DEMAIN), demainB = B.demain as Carte[];
  const ecarts: Record<string, string[]> = {
    avis: differences(A.avis, B.avis), recherche: differences(A.recherche, B.recherche), repli: differences(A.repli, B.repli), tipsters: differences(A.tipsters, B.tipsters),
    profils: differences(A.profils, B.profils), profilsDeDemain: differences(A.profilsDeDemain, B.profilsDeDemain),
    cartesAffichees: differences(cartesA.slice(0, NB_CARTES_JOUR), cartesB.slice(0, NB_CARTES_JOUR)),
    autresCartesSansRaisons: differences(cartesA.slice(NB_CARTES_JOUR).map(sansPourquoi), cartesB.slice(NB_CARTES_JOUR).map(sansPourquoi)),
    demainAfficheSansRaisons: differences(demainA.map(sansPourquoi), demainB.map(sansPourquoi)),
    comptes: differences({ nbPropositions: A.nbPropositions, nbDemain: A.nbDemain, nbDemainAnalyses: A.nbDemainAnalyses, nbAnalyses: A.nbAnalyses, nbSans: A.nbSans, demain: (A.demain as unknown[]).length },
      { nbPropositions: B.nbPropositions, nbDemain: B.nbDemain, nbDemainAnalyses: B.nbDemainAnalyses, nbAnalyses: B.nbAnalyses, nbSans: B.nbSans, demain: B.nbDemainListe }),
  };
  // Raisons : voulu différent au-delà des cartes affichées (elles ne sont plus calculées) ; on compte seulement
  const raisonsDemain = { avant: demainA.filter((m) => m.pourquoi).length, apres: demainB.filter((m) => m.pourquoi).length, ecarts: differences(demainA.map((m) => m.pourquoi ?? null), demainB.map((m) => m.pourquoi ?? null)).length };
  const nbEcarts = Object.values(ecarts).reduce((n, l) => n + l.length, 0);
  if (nbEcarts) echec = true;
  console.log(`2. Accueil : ${cartesB.length} cartes du jour, ${(B.recherche as unknown[]).length} options de recherche, ${demainB.length} cartes de demain affichées sur ${B.nbDemainListe}.`);
  console.log(nbEcarts ? `   ${nbEcarts} écart(s) entre l'ancienne et la nouvelle version :` : "   Aucun écart entre l'ancienne et la nouvelle version sur ce que l'écran affiche.");
  for (const [k, l] of Object.entries(ecarts)) for (const e of l.slice(0, 6)) console.log(`   - ${k} ${e}`);
  console.log(`   Raisons sur les cartes de demain affichées : ${raisonsDemain.avant} avant, ${raisonsDemain.apres} après (${raisonsDemain.ecarts} différente(s)).`);

  const res = (k: "avant" | "apres") => ({ ms: passes.map((p) => p[k].ms), requetes: passes.map((p) => p[k].requetes), octets: passes.map((p) => p[k].octets), parTable: passes[2][k].parTable });
  const av = res("avant"), ap = res("apres");
  const octetsGardes = passes[2].apres.valeur.octetsGardes;
  console.log(`3. Ancienne version : ${mediane(av.requetes)} requêtes, ${Math.round(mediane(av.octets) / 1024)} Ko reçus, ${mediane(av.ms)} ms (médianes de 3 ; ${av.ms.join(", ")} ms).`);
  console.log(`   Nouvelle version : ${mediane(ap.requetes)} requêtes, ${Math.round(mediane(ap.octets) / 1024)} Ko reçus, ${mediane(ap.ms)} ms (médianes de 3 ; ${ap.ms.join(", ")} ms).`);
  console.log(`   Requêtes par table, avant : ${JSON.stringify(av.parTable)}`);
  console.log(`   Requêtes par table, après : ${JSON.stringify(ap.parTable)}`);
  console.log(`   Partie commune gardée en mémoire : ${Math.round(octetsGardes / 1024)} Ko (limite de 2 048 Ko par valeur).`);
  if (octetsGardes > 1_900_000) echec = true;
  rapport.accueil = { ecarts, raisonsDemain, avant: av, apres: ap, octetsGardes, cartes: cartesB.length, recherche: (B.recherche as unknown[]).length };
  console.log(`RAPPORT ${JSON.stringify(rapport)}`);
  if (echec) { console.error("ÉCHEC : les deux versions ne rendent pas la même chose, ou la partie commune est trop lourde pour être gardée."); process.exit(1); }
}

main().catch((e) => { console.error(e instanceof Error ? e.stack ?? e.message : JSON.stringify(e)); process.exit(1); });
