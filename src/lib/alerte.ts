import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./supabase/database.types";

/** Alerte d'exploitation dans l'app et sur le téléphone de l'administrateur. La clé évite les doublons (une alerte par sujet et par jour). */
export async function alerterAdmin(db: SupabaseClient<Database, "betwise">, admin: string | undefined, cle: string, titre: string, corps: string, url = "/") {
  if (!admin) return;
  const { error } = await db.from("notifications").upsert({ user_id: admin, type: "source", cle, titre, corps, url }, { onConflict: "user_id,cle", ignoreDuplicates: true });
  if (error) console.error("Alerte :", error.message);
}
