import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { CarteSport, type LigneSport } from "@/components/carte-sport";
import { createClient } from "@/lib/supabase/server";
import { bilanDe, estOpportunite, LISTE_SPORTS, parJour, SEUIL_RODAGE, SPORTS, type Sport } from "@/lib/sports";

export const dynamic = "force-dynamic";
const COLONNES = "id, sport, ligue, pays, kickoff_at, home, away, statut, score_home, score_away, p_home, nb_bookmakers, ecart, cote_home, cote_away, cote_de";
const VUES = [["", "Tous les matchs"], ["opportunites", "Opportunités"], ["resultats", "Résultats"]] as const;
const pilule = (actif: boolean) => `flex min-h-11 items-center rounded-full border px-3.5 text-[13px] font-medium ${actif ? "border-inverse bg-inverse text-on-inverse" : "border-line bg-surface text-ink-soft"}`;
const pc = (x: number) => `${Math.round(x * 100)} %`;

/** Autres sports : une seule liste par heure de match, tous sports mélangés (demande de Mounir, 28/12). Le sport n'est qu'un filtre. */
export default async function SportsPage({ searchParams }: { searchParams: Promise<{ v?: string; s?: string }> }) {
  const sp = await searchParams;
  const vue = VUES.find(([k]) => k === (sp.v ?? ""))?.[0] ?? "";
  const sport = LISTE_SPORTS.includes(sp.s as Sport) ? (sp.s as Sport) : null;
  const maintenant = new Date(), iso = maintenant.toISOString();
  const supabase = await createClient();
  const base = () => { const q = supabase.from("sport_rencontres").select(COLONNES).neq("statut", "annule").not("p_home", "is", null).gte("nb_bookmakers", 2); return sport ? q.eq("sport", sport) : q; };
  const resultats = vue === "resultats";
  const [{ data, error }, { data: finis }] = await Promise.all([
    resultats ? base().lte("kickoff_at", iso).gte("kickoff_at", new Date(maintenant.getTime() - 2 * 86400000).toISOString()).order("kickoff_at", { ascending: false }).order("id").limit(300)
      : base().gt("kickoff_at", iso).eq("statut", "programme").order("kickoff_at").order("id").limit(300),
    // Bilan sur les 1 000 derniers matchs terminés : de quoi juger, sans tout relire
    base().eq("statut", "termine").order("kickoff_at", { ascending: false }).limit(1000),
  ]);
  const toutes = (data ?? []) as LigneSport[];
  const liste = vue === "opportunites" ? toutes.filter(estOpportunite) : toutes;
  const nbOpp = resultats ? 0 : toutes.filter(estOpportunite).length;
  const termines = (finis ?? []) as LigneSport[];
  const b = bilanDe(vue === "opportunites" ? termines.filter(estOpportunite) : termines);
  const sujet = vue === "opportunites" ? "opportunité" : "match";
  const jourDe = (d: number) => new Date(maintenant.getTime() + d * 86400000).toISOString().slice(0, 10); // Abidjan = UTC
  const nomJour = (j: string) => (j === jourDe(0) ? "Aujourd’hui" : j === jourDe(1) ? "Demain" : j === jourDe(-1) ? "Hier" : new Date(`${j}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }));
  const lien = (o: { v?: string; s?: string }) => { const q = new URLSearchParams(Object.entries({ v: vue, s: sport ?? "", ...o }).filter(([, x]) => x)).toString(); return q ? `/sports?${q}` : "/sports"; };

  return (
    <>
      <PageHeader title="Autres sports" subtitle="Tous les sports dans une seule liste, du match le plus proche au plus tard." />
      <nav aria-label="Vue" className="mb-2 flex flex-wrap gap-1.5">
        {VUES.map(([k, nom]) => <Link key={nom} href={lien({ v: k })} scroll={false} aria-current={k === vue ? "page" : undefined} className={pilule(k === vue)}>{nom}{k === "opportunites" && nbOpp ? ` (${nbOpp})` : ""}</Link>)}
      </nav>
      <details key={sport ?? "tous"} className="mb-3 rounded-xl border border-line bg-surface">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between px-3 text-[13px] text-ink-soft"><span>Sport : <b className="text-ink">{sport ? `${SPORTS[sport].emoji} ${SPORTS[sport].nom}` : "tous"}</b></span><span className="font-semibold text-brand">Filtrer</span></summary>
        <div className="flex flex-wrap gap-1.5 border-t border-line p-3">
          <Link href={lien({ s: "" })} scroll={false} className={pilule(!sport)}>Tous</Link>
          {LISTE_SPORTS.map((s) => <Link key={s} href={lien({ s })} scroll={false} className={pilule(s === sport)}>{SPORTS[s].emoji} {SPORTS[s].nom}</Link>)}
        </div>
      </details>
      <div className={`mb-4 rounded-xl border p-3 text-[12.5px] leading-snug ${b.n < SEUIL_RODAGE ? "border-draw/40 bg-draw-soft text-draw-ink" : "border-line bg-surface text-ink-soft"}`}>
        {vue === "opportunites" && <p className="mb-1">Favori à 65 % ou plus, cote d’au moins 1,25, et au moins 4 bookmakers d’accord.</p>}
        {b.n ? <p>{b.n < SEUIL_RODAGE ? "En rodage. " : ""}Sur {b.n} {sujet}{b.n > 1 ? "s" : ""} vérifié{sujet === "match" ? "" : "e"}{b.n > 1 ? "s" : ""} : {pc(b.annonce)} annoncés, {pc(b.reel)} gagnés. 1 000 F misés sur chacun{sujet === "match" ? "" : "e"} auraient {b.unites >= 0 ? "rapporté" : "perdu"} {Math.abs(Math.round(b.unites * 1000)).toLocaleString("fr-FR")} F.</p>
          : <p>En rodage : rien de vérifié pour l’instant.</p>}
      </div>
      {parJour(liste).map(({ jour, matchs }) => (
        <section key={jour} className="mb-4">
          <h2 className="mb-1.5 px-1 text-[15px] font-bold first-letter:uppercase">{nomJour(jour)}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-card">{matchs.map((m) => <CarteSport key={m.id} m={m} commence={resultats} />)}</ul>
        </section>
      ))}
      {!liste.length && <p className="rounded-xl border border-dashed border-line bg-surface p-6 text-center text-sm text-ink-muted">{error ? "Les rencontres n’ont pas pu être lues. Réessaie dans un instant." : vue === "opportunites" ? "Aucune opportunité pour l’instant. Mieux vaut ne rien jouer que forcer un pari." : "Aucun match avec assez de cotes. Elles arrivent vers 6 h 30 et 15 h 30."}</p>}
      {liste.length > 0 && !resultats && <p className="px-1 text-[11.5px] leading-snug text-ink-muted">Prolongations comprises. Au handball, au rugby et au foot US, une égalité est en général remboursée. Un favori à 70 % perd encore trois fois sur dix.</p>}
    </>
  );
}
