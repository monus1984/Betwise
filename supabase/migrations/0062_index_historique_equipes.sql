-- 30/11 (suite du lot 1 de l'audit) : l'historique des matchs (forme, face-à-face) est cherché par équipe, sans index :
-- 4 338 lectures complètes de la table relevées. Deux index ajoutés, rien d'autre ne change.
-- Réversible : drop index betwise.af_history_home_date_idx, betwise.af_history_away_date_idx;
create index if not exists af_history_home_date_idx on betwise.af_history (home_id, played_at desc);
create index if not exists af_history_away_date_idx on betwise.af_history (away_id, played_at desc);
