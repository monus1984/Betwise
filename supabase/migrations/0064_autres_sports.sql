-- 0064 — Autres sports : rencontres, probabilité du vainqueur et bilan de justesse. Rien de l'existant n'est modifié.
-- Table à part de betwise.matches : toutes les règles du foot (nul, buts, mi-temps) lisent matches et ne doivent pas voir ces lignes.
-- La probabilité est figée au coup d'envoi (déclencheur) : le bilan compare ce qui a été annoncé avant le match au résultat.
-- Réversible : cron.unschedule('betwise-horloge-sports'), puis drop view betwise.sport_bilan, drop table betwise.sport_rencontres,
-- drop function betwise.figer_proba_sport.
create table if not exists betwise.sport_rencontres (
  id uuid primary key default gen_random_uuid(),
  sport text not null check (sport in ('basketball','hockey','volleyball','handball','rugby','baseball','nfl')),
  api_id integer not null,
  ligue text not null,
  pays text,
  kickoff_at timestamptz not null,
  home text not null,
  away text not null,
  statut text not null default 'programme' check (statut in ('programme','en_cours','termine','annule')),
  score_home smallint,
  score_away smallint,
  p_home numeric(5,4) check (p_home > 0 and p_home < 1),
  nb_bookmakers smallint,
  ecart numeric(5,4),
  cote_home numeric(8,3) check (cote_home > 1),
  cote_away numeric(8,3) check (cote_away > 1),
  cote_de text,
  cotes_at timestamptz,
  cotes_lues_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (sport, api_id)
);
create index if not exists sport_rencontres_date_idx on betwise.sport_rencontres (kickoff_at, sport);
alter table betwise.sport_rencontres enable row level security;
create policy sport_rencontres_lecture on betwise.sport_rencontres for select to authenticated using (true);
revoke all on betwise.sport_rencontres from anon, authenticated;
grant select on betwise.sport_rencontres to authenticated;
grant all on betwise.sport_rencontres to service_role;

create or replace function betwise.figer_proba_sport() returns trigger language plpgsql set search_path = betwise, public as $$
begin
  if old.kickoff_at <= now() then
    new.p_home := old.p_home; new.nb_bookmakers := old.nb_bookmakers; new.ecart := old.ecart;
    new.cote_home := old.cote_home; new.cote_away := old.cote_away; new.cote_de := old.cote_de; new.cotes_at := old.cotes_at;
  end if;
  new.updated_at := now();
  return new;
end $$;
revoke all on function betwise.figer_proba_sport() from public, anon, authenticated;
create trigger sport_rencontres_figer before update on betwise.sport_rencontres for each row execute function betwise.figer_proba_sport();

-- Justesse par sport : favori annoncé contre favori gagnant, sur les probabilités réellement affichées (2 bookmakers et plus).
create or replace view betwise.sport_bilan with (security_invoker = true) as
select sport, count(*) n, avg(greatest(p_home, 1 - p_home)) annonce,
  avg(case when (p_home >= 0.5) = (score_home > score_away) then 1.0 else 0.0 end) reel,
  avg(power(p_home - case when score_home > score_away then 1 else 0 end, 2)) brier
from betwise.sport_rencontres
where statut = 'termine' and p_home is not null and nb_bookmakers >= 2 and score_home <> score_away
group by sport;
revoke all on betwise.sport_bilan from anon, authenticated;
grant select on betwise.sport_bilan to authenticated, service_role;

select cron.schedule('betwise-horloge-sports', '20 6,15 * * *', $$select betwise.declencher_workflow('import-sports.yml')$$);
