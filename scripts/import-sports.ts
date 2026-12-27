/**
 * Autres sports : calendrier, scores et cotes du vainqueur (API-Sports, offre gratuite : 100 requêtes/jour et 10/minute par sport).
 * Deux passages par jour : 3 listes + 55 cotes le matin, 3 + 35 l'après-midi, soit 96 au plus.
 * Variables : API_FOOTBALL_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Option --essai : rien n'est écrit, 2 cotes par sport.
 */
import "dotenv/config";
import { createAdminClient } from "../src/lib/supabase/admin";
import { cleanKey } from "../src/lib/api-football/client";
import { aLire, consensus, lireRencontre, LISTE_SPORTS, SPORTS, type Rencontre, type Sport } from "../src/lib/sports";

const ESSAI = process.argv.includes("--essai");
const MAX = ESSAI ? 2 : new Date().getUTCHours() < 12 ? 55 : 35;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const jour = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

async function passage(sport: Sport, cle: string) {
  const db = createAdminClient();
  let appels = 0;
  const get = async (chemin: string): Promise<Record<string, unknown>[]> => {
    if (appels++) await pause(6500);
    const r = await fetch(`https://${SPORTS[sport].hote}.api-sports.io${chemin}`, { headers: { "x-apisports-key": cle } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json(); const e = j.errors;
    if (e && (Array.isArray(e) ? e.length : Object.keys(e).length)) throw new Error(JSON.stringify(e).slice(0, 200));
    return j.response ?? [];
  };
  const vues = new Map<number, Rencontre>();
  for (const d of [-1, 0, 1]) for (const g of await get(`/games?date=${jour(d)}`)) { const m = lireRencontre(sport, g); if (m) vues.set(m.api_id, m); }
  const rows = [...vues.values()];
  if (!ESSAI) for (let i = 0; i < rows.length; i += 300) {
    const { error } = await db.from("sport_rencontres").upsert(rows.slice(i, i + 300), { onConflict: "sport,api_id" });
    if (error) throw new Error(error.message);
  }
  const lus = new Map<number, string | null>();
  if (!ESSAI) { const { data } = await db.from("sport_rencontres").select("api_id, cotes_lues_at").eq("sport", sport).gte("kickoff_at", new Date().toISOString()).limit(1000); for (const x of data ?? []) lus.set(x.api_id, x.cotes_lues_at); }
  let cotes = 0, essayes = 0;
  for (const m of aLire(rows.filter((x) => x.statut === "programme").map((x) => ({ ...x, cotes_lues_at: lus.get(x.api_id) ?? null })), MAX)) {
    try {
      const [o] = await get(`/odds?game=${m.api_id}`) as { update?: string; bookmakers?: unknown[] }[]; essayes++;
      const c = consensus(o?.bookmakers), maintenant = new Date().toISOString();
      if (ESSAI) { console.log(`  [${sport}] ${m.home} – ${m.away} :`, c); if (c) cotes++; continue; }
      const { error } = await db.from("sport_rencontres").update({ ...(c ? { ...c, cotes_at: o.update ?? maintenant } : {}), cotes_lues_at: maintenant }).eq("sport", sport).eq("api_id", m.api_id);
      if (error) throw new Error(error.message);
      if (c) cotes++;
    } catch (e) { const t = e instanceof Error ? e.message : String(e); console.error(`[${sport}] ${m.api_id} : ${t}`); if (/limit|429/i.test(t)) break; }
  }
  // Six mois de rencontres suffisent au bilan ; les rencontres sans cotes partent au bout de dix jours (base gratuite)
  if (!ESSAI) {
    await db.from("sport_rencontres").delete().eq("sport", sport).is("p_home", null).lt("kickoff_at", new Date(Date.now() - 10 * 86400000).toISOString());
    await db.from("sport_rencontres").delete().eq("sport", sport).lt("kickoff_at", new Date(Date.now() - 183 * 86400000).toISOString());
  }
  console.log(`[${sport}] ${rows.length} rencontres (${rows.filter((r) => r.statut === "termine").length} terminées) · cotes : ${cotes} sur ${essayes} lues · ${appels} requêtes`);
}

async function main() {
  const cle = cleanKey(process.env.API_FOOTBALL_KEY ?? "");
  if (!cle) throw new Error("API_FOOTBALL_KEY manquant");
  const r = await Promise.allSettled(LISTE_SPORTS.map((s) => passage(s, cle)));
  r.forEach((x, i) => { if (x.status === "rejected") console.error(`[${LISTE_SPORTS[i]}] échec :`, x.reason instanceof Error ? x.reason.message : x.reason); });
  if (r.some((x) => x.status === "rejected")) process.exitCode = 1;
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
