/**
 * Barre de chances (05/12) : la longueur dit le pourcentage, la couleur le niveau — vert à 70 % et plus, jaune de 40 à 69 %,
 * rouge en dessous. Le pourcentage est toujours écrit : la couleur ne fait que l'accompagner.
 */
export const tonChances = (p: number) => (p >= 0.7 ? { fond: "bg-gain", texte: "text-gain-ink" } : p >= 0.4 ? { fond: "bg-draw", texte: "text-draw-ink" } : { fond: "bg-loss", texte: "text-loss-ink" });

export function BarreChances({ p, libelle, detail, grande = false }: { p: number; libelle: string; detail?: string; grande?: boolean }) {
  const pct = Math.round(p * 100);
  const t = tonChances(p);
  return (
    <div className="mt-1.5" role="img" aria-label={`${libelle} : ${pct} %${detail ? `, ${detail}` : ""}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className={`${grande ? "text-[13px] font-semibold" : "text-[11.5px]"} text-ink-soft`}>{libelle}</span>
        <span className={`${grande ? "text-[18px]" : "text-[13px]"} font-bold tabular-nums ${t.texte}`}>{pct} %</span>
      </div>
      <div className={`mt-1 w-full overflow-hidden rounded-full bg-surface-2 ${grande ? "h-2.5" : "h-1.5"}`}>
        <div className={`h-full rounded-full ${t.fond}`} style={{ width: `${Math.max(pct, 2)}%` }} />
      </div>
      {detail && <p className="mt-0.5 text-[11px] text-ink-muted">{detail}</p>}
    </div>
  );
}
