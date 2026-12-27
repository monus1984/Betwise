/** Garde-fous de dépense des tipsters IA (27/12) : 4,67 $ partis en une semaine pour 8 pronos. */
export const RESERVE_OPENROUTER = 1;
export const ESSAIS_PAR_JOUR = 2;
export const LIMITES: Record<string, number> = { analyser_match: 12, cotes_match: 8 };

type Executer = (nom: string, entree: Record<string, unknown>) => Promise<unknown>;
/** Nombre de fiches et de listes de cotes par passage ; au-delà, le modèle est prié de décider avec ce qu'il a. */
export function limiter(executer: Executer, limites: Record<string, number> = LIMITES): Executer {
  const n: Record<string, number> = {};
  return async (nom, entree) => {
    n[nom] = (n[nom] ?? 0) + 1;
    if (limites[nom] !== undefined && n[nom] > limites[nom]) return { erreur: `limite de ${limites[nom]} appels à ${nom} atteinte pour ce passage : décide avec ce que tu as.` };
    return executer(nom, entree);
  };
}

/** Solde du compte OpenRouter en dollars ; null si illisible (on n'empêche alors pas le passage). */
export async function soldeOpenRouter(cle: string, lire: typeof fetch = fetch): Promise<number | null> {
  try {
    const r = await lire("https://openrouter.ai/api/v1/credits", { headers: { Authorization: `Bearer ${cle}` } });
    const d = ((await r.json()) as { data?: { total_credits?: number; total_usage?: number } }).data;
    return r.ok && typeof d?.total_credits === "number" && typeof d.total_usage === "number" ? d.total_credits - d.total_usage : null;
  } catch { return null; }
}
