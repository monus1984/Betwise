import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { CarteSport, type LigneSport } from "@/components/carte-sport";
import { createClient } from "@/lib/supabase/server";
import { LISTE_SPORTS, phraseBilan, solidite, SPORTS, type Sport } from "@/lib/sports";

export const dynamic = "force-dynamic";
const JOURS = [["hier", "Hier", -1], ["", "Aujourd’hui", 0], ["demain", "Demain", 1]] as const;
const pilule = (actif: boolean) => `flex min-h-10 items-center rounded-full border px-3.5 text-[13px] font-medium ${actif ? "border-inverse bg-inverse text-on-inverse" : "border-line bg-surface text-ink-soft"}`;

export default async function SportsPage({ searchParams }: { searchParams: Promise<{ s?: string; j?: string; tri?: string }> }) {
  const sp = await searchParams;
  const sport: Sport = LISTE_SPORTS.includes(sp.s as Sport) ? (sp.s as Sport) : "basketball";
  const [cle, , decalage] = JOURS.find(([k]) => k === (sp.j ?? "")) ?? JOURS[1];
  const parChances = sp.tri === "chances";
  const debut = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").getTime() + decalage * 86400000; // Abidjan = UTC
  const supabase = await createClient();
  const [{ data, error }, { data: bilans }] = await Promise.all([
    supabase.from("sport_rencontres").select("id, sport, ligue, pays, kickoff_at, home, away, statut, score_home, score_away, p_home, nb_bookmakers, ecart, cote_home, cote_away, cote_de")
      .eq("sport", sport).neq("statut", "annule").gte("kickoff_at", new Date(debut).toISOString()).lt("kickoff_at", new Date(debut + 86400000).toISOString()).order("kickoff_at").limit(500),
    supabase.from("sport_bilan").select("sport, n, annonce, reel"),
  ]);
  const toutes = (data ?? []) as LigneSport[];
  const chiffrees = toutes.filter((m) => m.p_home !== null && solidite(m.nb_bookmakers, m.ecart === null ? null : Number(m.ecart)));
  const forceDe = (m: LigneSport) => Math.max(Number(m.p_home), 1 - Number(m.p_home));
  const groupes = new Map<string, LigneSport[]>();
  if (parChances) { if (chiffrees.length) groupes.set("Du plus probable au moins probable", [...chiffrees].sort((a, b) => forceDe(b) - forceDe(a))); }
  else for (const m of chiffrees) { const k = `${m.ligue}${m.pays ? ` · ${m.pays}` : ""}`; groupes.set(k, [...(groupes.get(k) ?? []), m]); }
  const ordre = [...groupes].sort(([, a], [, b]) => Number(SPORTS[sport].majeures.test(b[0].ligue)) - Number(SPORTS[sport].majeures.test(a[0].ligue)) || Date.parse(a[0].kickoff_at) - Date.parse(b[0].kickoff_at));
  const bilan = phraseBilan((bilans ?? []).find((b) => b.sport === sport));
  const lien = (o: { s?: string; j?: string; tri?: string }) => { const q = new URLSearchParams(Object.entries({ s: sport, j: cle, tri: parChances ? "chances" : "", ...o }).filter(([, v]) => v)); return `/sports?${q}`; };

  return (
    <>
      <PageHeader title="Autres sports" subtitle="La chance du favori de gagner le match, d’après l’accord de plusieurs bookmakers." />
      <nav aria-label="Sports" className="mb-3 flex flex-wrap gap-1.5">
        <Link href="/matchs" className={pilule(false)}>⚽ Foot</Link>
        {LISTE_SPORTS.map((s) => <Link key={s} href={lien({ s })} scroll={false} aria-current={s === sport ? "page" : undefined} className={pilule(s === sport)}>{SPORTS[s].emoji} {SPORTS[s].nom}</Link>)}
      </nav>
      <nav aria-label="Jour et tri" className="mb-3 flex flex-wrap gap-1.5">
        {JOURS.map(([k, nom]) => <Link key={nom} href={lien({ j: k })} scroll={false} aria-current={k === cle ? "page" : undefined} className={pilule(k === cle)}>{nom}</Link>)}
        <Link href={lien({ tri: parChances ? "" : "chances" })} scroll={false} className={pilule(parChances)}>Les plus probables</Link>
      </nav>
      <p className={`mb-4 rounded-xl border p-3 text-[12.5px] leading-snug ${bilan.rodage ? "border-draw/40 bg-draw-soft text-draw-ink" : "border-line bg-surface text-ink-soft"}`}>{bilan.texte}</p>
      {ordre.map(([nom, l]) => (
        <section key={nom} className="mb-4">
          <h2 className="mb-1.5 px-1 text-[15px] font-bold">{nom}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-card">{l.map((m) => <CarteSport key={m.id} m={m} />)}</ul>
        </section>
      ))}
      {!chiffrees.length && <p className="rounded-xl border border-dashed border-line bg-surface p-6 text-center text-sm text-ink-muted">{error ? "Les rencontres n’ont pas pu être lues. Réessaie dans un instant." : "Aucune rencontre avec assez de cotes ce jour-là. Les cotes arrivent vers 6 h 30 et 15 h 30."}</p>}
      {chiffrees.length > 0 && <p className="px-1 text-[11.5px] leading-snug text-ink-muted">
        {toutes.length > chiffrees.length && <>{toutes.length - chiffrees.length} autre{toutes.length - chiffrees.length > 1 ? "s" : ""} rencontre{toutes.length - chiffrees.length > 1 ? "s" : ""} sans assez de cotes, donc sans pourcentage. </>}
        {SPORTS[sport].nul ? "En cas d’égalité, ce pari est en général remboursé. " : "Prolongations comprises. "}Un favori à 70 % perd encore trois fois sur dix.
      </p>}
    </>
  );
}
