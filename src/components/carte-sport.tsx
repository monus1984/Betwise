import { BarreChances } from "./barre-chances";
import { SPORTS, solidite, type Sport } from "@/lib/sports";

export type LigneSport = {
  id: string; sport: string; ligue: string; pays: string | null; kickoff_at: string; home: string; away: string; statut: string; score_home: number | null; score_away: number | null;
  p_home: number | null; nb_bookmakers: number | null; ecart: number | null; cote_home: number | null; cote_away: number | null; cote_de: string | null;
};
const heure = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" });

/** Une rencontre d'un autre sport : les équipes d'abord, puis la chance du favori et la solidité de l'estimation. */
export function CarteSport({ m }: { m: LigneSport }) {
  const niveau = solidite(m.nb_bookmakers, m.ecart === null ? null : Number(m.ecart));
  const p = m.p_home === null || !niveau ? null : Number(m.p_home);
  const dom = (p ?? 0.5) >= 0.5, favori = dom ? m.home : m.away, cote = dom ? m.cote_home : m.cote_away;
  const fini = m.statut === "termine" && m.score_home !== null && m.score_away !== null;
  const nul = fini && m.score_home === m.score_away, passe = fini && !nul && dom === (m.score_home! > m.score_away!);
  return (
    <li className="px-3 py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-[15px] font-bold leading-snug"><span className="text-brand">{m.home}</span> <span className="font-normal text-ink-muted">–</span> <span className="text-brand">{m.away}</span></p>
        <p className="shrink-0 text-right text-[13px] font-semibold tabular-nums">
          {fini ? `${m.score_home} – ${m.score_away}` : m.statut === "en_cours" ? "Commencé" : heure(m.kickoff_at)}
        </p>
      </div>
      {p === null ? <p className="mt-1 text-[12px] text-ink-muted">Pas assez de bookmakers pour donner un pourcentage.</p> : (
        <>
          <BarreChances p={dom ? p : 1 - p} libelle={`${favori} gagne${m.statut === "programme" ? "" : " (estimé avant le match)"}`} />
          <p className="mt-1 text-[11.5px] text-ink-muted">
            {cote !== null && <>Cote {Number(cote).toFixed(2).replace(".", ",")} ({m.cote_de}) · </>}
            {m.nb_bookmakers} bookmakers · <span className={niveau === "solide" ? "font-semibold text-gain-ink" : "font-semibold text-draw-ink"}>{niveau === "solide" ? "estimation solide" : "à prendre avec prudence"}</span>
            {fini && !nul && <> · <span className={`font-semibold ${passe ? "text-gain-ink" : "text-loss-ink"}`}>{passe ? "favori gagnant" : "favori battu"}</span></>}
            {nul && SPORTS[m.sport as Sport]?.nul && <> · égalité</>}
          </p>
        </>
      )}
    </li>
  );
}
