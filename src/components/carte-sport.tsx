import { BarreChances } from "./barre-chances";
import { estOpportunite, favoriDe, favoriPasse, SPORTS, type Sport } from "@/lib/sports";

export type LigneSport = {
  id: string; sport: string; ligue: string; pays: string | null; kickoff_at: string; home: string; away: string; statut: string; score_home: number | null; score_away: number | null;
  p_home: number | null; nb_bookmakers: number | null; ecart: number | null; cote_home: number | null; cote_away: number | null; cote_de: string | null;
};
const heure = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" });

/** Une rencontre d'un autre sport : l'heure et le sport, les équipes, puis la chance du favori et la solidité de l'estimation. */
export function CarteSport({ m, commence = false }: { m: LigneSport; commence?: boolean }) {
  const f = favoriDe(m), passe = favoriPasse(m), sport = SPORTS[m.sport as Sport];
  const fini = m.statut === "termine" && m.score_home !== null && m.score_away !== null;
  const opportunite = estOpportunite(m);
  return (
    <li className={`px-3 py-3 ${opportunite ? "border-l-4 !border-l-gain" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-muted">
        <span className="text-[14px] font-bold tabular-nums text-ink">{heure(m.kickoff_at)}</span>
        <span className="min-w-0 break-words">{sport?.emoji} {sport?.nom} · {m.ligue}{m.pays ? `, ${m.pays}` : ""}</span>
        {opportunite && <span className="ml-auto rounded-full bg-gain-soft px-2 py-0.5 text-[11px] font-semibold text-gain-ink">Opportunité</span>}
      </div>
      <div className="mt-1 flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-[15px] font-bold leading-snug"><span className="text-brand">{m.home}</span> <span className="font-normal text-ink-muted">–</span> <span className="text-brand">{m.away}</span></p>
        {(fini || commence) && <p className="shrink-0 text-right text-[13px] font-semibold tabular-nums">{fini ? `${m.score_home} – ${m.score_away}` : "Score à venir"}</p>}
      </div>
      {!f ? <p className="mt-1 text-[12px] text-ink-muted">Pas assez de bookmakers pour donner un pourcentage.</p> : (
        <>
          <BarreChances p={f.p} libelle={`${f.dom ? m.home : m.away} gagne${commence || fini ? " (estimé avant le match)" : ""}`} />
          <p className="mt-1 text-[11.5px] text-ink-muted">
            {f.cote !== null && <>Cote {f.cote.toFixed(2).replace(".", ",")} ({m.cote_de}) · </>}
            {m.nb_bookmakers} bookmakers · <span className={f.niveau === "solide" ? "font-semibold text-gain-ink" : "font-semibold text-draw-ink"}>{f.niveau === "solide" ? "estimation solide" : "à prendre avec prudence"}</span>
            {passe !== null && <> · <span className={`font-semibold ${passe ? "text-gain-ink" : "text-loss-ink"}`}>{passe ? "favori gagnant" : "favori battu"}</span></>}
            {fini && passe === null && sport?.nul && <> · égalité</>}
          </p>
        </>
      )}
    </li>
  );
}
