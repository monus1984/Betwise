-- 02/12 (audit du 28/11, C4) : le rappel des coups du jour parlait de « Sûr, Audacieux et Risqué » et ouvrait le Coach,
-- où les coups du jour ne sont pas affichés. Nouveaux mots (les trois niveaux en vigueur depuis le 21/11), lien vers l'accueil.
-- Seules ces deux valeurs changent ; la partie « coup d'envoi » est recopiée à l'identique.
-- Réversible : réappliquer cette fonction avec l'ancienne ligne, gardée ici :
--   p.n || ' sélections classées Sûr, Audacieux et Risqué', '/coach'
create or replace function betwise.enqueue_timed_notifications()
 returns void
 language plpgsql
 security definer
 set search_path to 'betwise', 'public'
as $function$
begin
  insert into betwise.notifications (user_id, type, cle, titre, corps, url)
  select b.user_id, 'coup_envoi', 'ko:' || to_char(m.kickoff_at, 'YYYYMMDDHH24MI'), '⏱ Coup d''envoi dans 30 min',
         case when count(distinct m.id) = 1 then max(h.nom) || ' – ' || max(a.nom) else count(distinct m.id) || ' matchs de tes paris commencent à ' || to_char(m.kickoff_at at time zone 'Africa/Abidjan', 'HH24:MI') end,
         case when count(distinct m.id) = 1 then '/matchs/' || (array_agg(m.id))[1]::text else '/paris' end
  from betwise.bets b
  join betwise.bet_selections s on s.bet_id = b.id and s.resultat = 'en_attente'
  join betwise.matches m on m.id = s.match_id and m.statut = 'programme' and m.kickoff_at between now() + interval '20 minutes' and now() + interval '35 minutes'
  join betwise.teams h on h.id = m.home_team_id join betwise.teams a on a.id = m.away_team_id
  where b.statut = 'en_cours' and betwise.notif_wanted(b.user_id, 'coup_envoi')
  group by b.user_id, m.kickoff_at
  on conflict do nothing;

  if extract(hour from now() at time zone 'Africa/Abidjan') between 7 and 12 then
    insert into betwise.notifications (user_id, type, cle, titre, corps, url)
    select distinct s.user_id, 'coups_du_jour', 'coups:' || p.jour, '⚡ Les coups du jour sont prêts', p.n || ' propositions : Prudent, Équilibré et Audacieux', '/'
    from (select jour, count(*) n from betwise.daily_picks where jour = (now() at time zone 'Africa/Abidjan')::date group by jour) p
    cross join (select distinct user_id from betwise.push_subscriptions) s
    where betwise.notif_wanted(s.user_id, 'coups_du_jour')
    on conflict do nothing;
  end if;
end $function$;
