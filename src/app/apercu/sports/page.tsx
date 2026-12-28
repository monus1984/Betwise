import { notFound } from "next/navigation";
import { CarteSport, type LigneSport } from "@/components/carte-sport";

/** Cartes des autres sports, rencontres FICTIVES. N'existe pas en production. */
const base = { sport: "rugby" as string, ligue: "DEMO", pays: null, kickoff_at: "2026-01-10T19:45:00Z", statut: "programme", score_home: null, score_away: null, cote_de: "1xBet" };
const L: LigneSport[] = [
  { ...base, id: "1", home: "Équipe fictive A", away: "Équipe fictive B", p_home: 0.78, nb_bookmakers: 8, ecart: 0.04, cote_home: 1.3, cote_away: 3.6 },
  { ...base, id: "2", sport: "basketball", kickoff_at: "2026-01-10T20:30:00Z", home: "Très longue équipe fictive de démonstration", away: "Autre équipe fictive au nom interminable", p_home: 0.42, nb_bookmakers: 3, ecart: 0.12, cote_home: 2.3, cote_away: 1.62 },
  { ...base, id: "3", sport: "hockey", kickoff_at: "2026-01-10T21:00:00Z", home: "Équipe C", away: "Équipe D", p_home: null, nb_bookmakers: null, ecart: null, cote_home: null, cote_away: null, cote_de: null },
  { ...base, id: "4", home: "Équipe E", away: "Équipe F", statut: "termine", score_home: 31, score_away: 12, p_home: 0.66, nb_bookmakers: 7, ecart: 0.03, cote_home: 1.44, cote_away: 2.8 },
  { ...base, id: "5", home: "Équipe G", away: "Équipe H", statut: "termine", score_home: 10, score_away: 12, p_home: 0.55, nb_bookmakers: 7, ecart: 0.03, cote_home: 1.75, cote_away: 2.1 },
];
export default function ApercuSports() {
  if (process.env.NODE_ENV === "production") notFound();
  return <div className="mx-auto max-w-xl px-4 pb-24 pt-5"><p className="mb-3 rounded-lg bg-surface-2 px-3 py-1.5 text-center text-[11px] text-ink-muted">Planche de contrôle, données fictives</p><ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-card">{L.map((m) => <CarteSport key={m.id} m={m} commence={m.statut !== "programme"} />)}</ul></div>;
}
