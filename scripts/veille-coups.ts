/** Après le modèle : prévient l'administrateur si aucun coup du jour n'est sorti alors que des matchs sont encore à jouer aujourd'hui. */
import "dotenv/config";
import { createAdminClient } from "../src/lib/supabase/admin";
import { jourAbidjan } from "../src/lib/coach/daily";
import { alerterAdmin } from "../src/lib/alerte";

async function main() {
  const db = createAdminClient(), jour = jourAbidjan();
  const [{ count: coups, error: e1 }, { count: matchs, error: e2 }] = await Promise.all([
    db.from("daily_picks").select("id", { count: "exact", head: true }).eq("jour", jour),
    db.from("matches").select("id", { count: "exact", head: true }).eq("statut", "programme").gt("kickoff_at", new Date().toISOString()).lt("kickoff_at", `${jour}T23:59:59Z`),
  ]);
  if (e1 || e2) throw new Error((e1 ?? e2)!.message);
  console.log(`Veille : ${coups ?? 0} coup(s) du jour, ${matchs ?? 0} match(s) encore à jouer.`);
  if (!coups && matchs) await alerterAdmin(db, process.env.BETWISE_ADMIN_ID, `veille-coups:${jour}`, "⚠️ Pas de coups du jour", `${matchs} match${matchs > 1 ? "s" : ""} à jouer aujourd’hui mais aucune proposition n’est sortie. Une mise à jour a échoué.`);
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
