// Généré par scripts/gen-types.py — ne pas éditer à la main. `npm run db:types` pour régénérer.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  betwise: {
    Tables: {
      competitions: {
        Row: {
          id: string
          code_externe: string | null
          nom: string
          pays: string | null
          saison: string
          couverte_auto: boolean
          created_at: string
        }
        Insert: {
          id?: string
          code_externe?: string | null
          nom: string
          pays?: string | null
          saison: string
          couverte_auto?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          code_externe?: string | null
          nom?: string
          pays?: string | null
          saison?: string
          couverte_auto?: boolean
          created_at?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          id: string
          code_externe: string | null
          nom: string
          alias: string[]
          competition_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code_externe?: string | null
          nom: string
          alias?: string[]
          competition_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          code_externe?: string | null
          nom?: string
          alias?: string[]
          competition_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          id: string
          code_externe: string | null
          competition_id: string
          home_team_id: string
          away_team_id: string
          kickoff_at: string
          statut: Database["betwise"]["Enums"]["match_status"]
          score_home: number | null
          score_away: number | null
          source_resultat: string | null
          result_at: string | null
          af_fixture_id: number | null
          af_home_id: number | null
          af_away_id: number | null
          minute: number | null
          live_at: string | null
          ht_home: number | null
          ht_away: number | null
          details: Json | null
          details_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          code_externe?: string | null
          competition_id: string
          home_team_id: string
          away_team_id: string
          kickoff_at: string
          statut?: Database["betwise"]["Enums"]["match_status"]
          score_home?: number | null
          score_away?: number | null
          source_resultat?: string | null
          result_at?: string | null
          af_fixture_id?: number | null
          af_home_id?: number | null
          af_away_id?: number | null
          minute?: number | null
          live_at?: string | null
          ht_home?: number | null
          ht_away?: number | null
          details?: Json | null
          details_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          code_externe?: string | null
          competition_id?: string
          home_team_id?: string
          away_team_id?: string
          kickoff_at?: string
          statut?: Database["betwise"]["Enums"]["match_status"]
          score_home?: number | null
          score_away?: number | null
          source_resultat?: string | null
          result_at?: string | null
          af_fixture_id?: number | null
          af_home_id?: number | null
          af_away_id?: number | null
          minute?: number | null
          live_at?: string | null
          ht_home?: number | null
          ht_away?: number | null
          details?: Json | null
          details_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      markets: {
        Row: {
          code: string
          libelle_fr: string
          a_parametre: boolean
          version: number
        }
        Insert: {
          code: string
          libelle_fr: string
          a_parametre?: boolean
          version?: number
        }
        Update: {
          code?: string
          libelle_fr?: string
          a_parametre?: boolean
          version?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          user_id: string
          pseudo: string
          devise: string
          role: string
          created_at: string
        }
        Insert: {
          user_id: string
          pseudo: string
          devise?: string
          role?: string
          created_at?: string
        }
        Update: {
          user_id?: string
          pseudo?: string
          devise?: string
          role?: string
          created_at?: string
        }
        Relationships: []
      }
      bankrolls: {
        Row: {
          id: string
          user_id: string
          capital_initial: number
          devise: string
          active: boolean
          created_at: string
          verifie_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          capital_initial?: number
          devise?: string
          active?: boolean
          created_at?: string
          verifie_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          capital_initial?: number
          devise?: string
          active?: boolean
          created_at?: string
          verifie_at?: string | null
        }
        Relationships: []
      }
      user_limits: {
        Row: {
          id: string
          user_id: string
          mise_max: number | null
          perte_max_jour: number | null
          perte_max_semaine: number | null
          nb_paris_max_jour: number | null
          valid_from: string
        }
        Insert: {
          id?: string
          user_id: string
          mise_max?: number | null
          perte_max_jour?: number | null
          perte_max_semaine?: number | null
          nb_paris_max_jour?: number | null
          valid_from?: string
        }
        Update: {
          id?: string
          user_id?: string
          mise_max?: number | null
          perte_max_jour?: number | null
          perte_max_semaine?: number | null
          nb_paris_max_jour?: number | null
          valid_from?: string
        }
        Relationships: []
      }
      sources: {
        Row: {
          id: string
          type: Database["betwise"]["Enums"]["source_type"]
          nom: string
          identifiant_externe: string | null
          description: string | null
          lien: string | null
          visibilite: Database["betwise"]["Enums"]["source_visibility"]
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          type: Database["betwise"]["Enums"]["source_type"]
          nom: string
          identifiant_externe?: string | null
          description?: string | null
          lien?: string | null
          visibilite?: Database["betwise"]["Enums"]["source_visibility"]
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          type?: Database["betwise"]["Enums"]["source_type"]
          nom?: string
          identifiant_externe?: string | null
          description?: string | null
          lien?: string | null
          visibilite?: Database["betwise"]["Enums"]["source_visibility"]
          created_by?: string | null
          created_at?: string
        }
        Relationships: []
      }
      source_follows: {
        Row: {
          user_id: string
          source_id: string
          followed_at: string
        }
        Insert: {
          user_id: string
          source_id: string
          followed_at?: string
        }
        Update: {
          user_id?: string
          source_id?: string
          followed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_follows_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      uploads: {
        Row: {
          id: string
          user_id: string
          storage_path: string
          kind: string
          json_extrait: Json | null
          confiance: Json | null
          corrections: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          storage_path: string
          kind: string
          json_extrait?: Json | null
          confiance?: Json | null
          corrections?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          storage_path?: string
          kind?: string
          json_extrait?: Json | null
          confiance?: Json | null
          corrections?: Json | null
          created_at?: string
        }
        Relationships: []
      }
      predictions: {
        Row: {
          id: string
          source_id: string
          match_id: string | null
          match_libre: string | null
          market_code: string
          market_param: number | null
          selection: string
          cote_annoncee: number | null
          probabilite_annoncee: number | null
          risque_annonce: Database["betwise"]["Enums"]["risk_category"] | null
          risque_calcule: Database["betwise"]["Enums"]["risk_category"] | null
          published_at: string | null
          logged_at: string
          statut: Database["betwise"]["Enums"]["prediction_status"]
          motif_annulation: string | null
          submitted_by: string | null
          upload_id: string | null
          resultat: Database["betwise"]["Enums"]["settle_result"]
          settled_at: string | null
          dedupe_key: string | null
        }
        Insert: {
          id?: string
          source_id: string
          match_id?: string | null
          match_libre?: string | null
          market_code: string
          market_param?: number | null
          selection: string
          cote_annoncee?: number | null
          probabilite_annoncee?: number | null
          risque_annonce?: Database["betwise"]["Enums"]["risk_category"] | null
          risque_calcule?: Database["betwise"]["Enums"]["risk_category"] | null
          published_at?: string | null
          logged_at?: string
          statut?: Database["betwise"]["Enums"]["prediction_status"]
          motif_annulation?: string | null
          submitted_by?: string | null
          upload_id?: string | null
          resultat?: Database["betwise"]["Enums"]["settle_result"]
          settled_at?: string | null
          dedupe_key?: string | null
        }
        Update: {
          id?: string
          source_id?: string
          match_id?: string | null
          match_libre?: string | null
          market_code?: string
          market_param?: number | null
          selection?: string
          cote_annoncee?: number | null
          probabilite_annoncee?: number | null
          risque_annonce?: Database["betwise"]["Enums"]["risk_category"] | null
          risque_calcule?: Database["betwise"]["Enums"]["risk_category"] | null
          published_at?: string | null
          logged_at?: string
          statut?: Database["betwise"]["Enums"]["prediction_status"]
          motif_annulation?: string | null
          submitted_by?: string | null
          upload_id?: string | null
          resultat?: Database["betwise"]["Enums"]["settle_result"]
          settled_at?: string | null
          dedupe_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "predictions_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "predictions_market_code_fkey"
            columns: ["market_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "predictions_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_versions: {
        Row: {
          id: string
          prediction_id: string
          changes: Json
          changed_by: string | null
          changed_at: string
        }
        Insert: {
          id?: string
          prediction_id: string
          changes: Json
          changed_by?: string | null
          changed_at?: string
        }
        Update: {
          id?: string
          prediction_id?: string
          changes?: Json
          changed_by?: string | null
          changed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prediction_versions_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmaker_odds: {
        Row: {
          match_id: string
          bookmaker: string
          market_code: string
          market_param: number | null
          selection: string
          cote: number
          releve_at: string
          source: string
          imported_at: string
        }
        Insert: {
          match_id: string
          bookmaker: string
          market_code: string
          market_param?: number | null
          selection: string
          cote: number
          releve_at: string
          source: string
          imported_at?: string
        }
        Update: {
          match_id?: string
          bookmaker?: string
          market_code?: string
          market_param?: number | null
          selection?: string
          cote?: number
          releve_at?: string
          source?: string
          imported_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmaker_odds_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmaker_odds_market_code_fkey"
            columns: ["market_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["code"]
          },
        ]
      }
      odds_observations: {
        Row: {
          id: string
          match_id: string | null
          market_code: string
          market_param: number | null
          selection: string
          cote: number
          bookmaker: string | null
          origine: string
          observed_at: string
          observed_by: string | null
        }
        Insert: {
          id?: string
          match_id?: string | null
          market_code: string
          market_param?: number | null
          selection: string
          cote: number
          bookmaker?: string | null
          origine: string
          observed_at?: string
          observed_by?: string | null
        }
        Update: {
          id?: string
          match_id?: string | null
          market_code?: string
          market_param?: number | null
          selection?: string
          cote?: number
          bookmaker?: string | null
          origine?: string
          observed_at?: string
          observed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "odds_observations_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "odds_observations_market_code_fkey"
            columns: ["market_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["code"]
          },
        ]
      }
      montantes: {
        Row: {
          id: string
          user_id: string
          nom: string
          mise_depart: number
          objectif: number
          paliers_prevus: number
          niveau: string | null
          statut: string
          created_at: string
          updated_at: string
          termine_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string
          nom: string
          mise_depart: number
          objectif: number
          paliers_prevus: number
          niveau?: string | null
          statut?: string
          created_at?: string
          updated_at?: string
          termine_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          nom?: string
          mise_depart?: number
          objectif?: number
          paliers_prevus?: number
          niveau?: string | null
          statut?: string
          created_at?: string
          updated_at?: string
          termine_at?: string | null
        }
        Relationships: []
      }
      bets: {
        Row: {
          id: string
          user_id: string
          bankroll_id: string
          type: Database["betwise"]["Enums"]["bet_type"]
          mise: number
          cote_totale: number | null
          statut: Database["betwise"]["Enums"]["bet_status"]
          gain_net: number | null
          placed_at: string
          source_import: Database["betwise"]["Enums"]["import_channel"]
          raw_text: string | null
          upload_id: string | null
          settled_at: string | null
          created_at: string
          nb_selections: number | null
          detail_complet: boolean
          coupon_externe: string | null
          bookmaker: string | null
          ticket_fingerprint: string | null
          resultat_propose: Database["betwise"]["Enums"]["settle_result"] | null
          gain_propose: number | null
          propose_at: string | null
          assurance: boolean
          virtuel: boolean
          cashout: number | null
          montante_id: string | null
          palier: number | null
        }
        Insert: {
          id?: string
          user_id: string
          bankroll_id: string
          type?: Database["betwise"]["Enums"]["bet_type"]
          mise: number
          cote_totale?: number | null
          statut?: Database["betwise"]["Enums"]["bet_status"]
          gain_net?: number | null
          placed_at?: string
          source_import?: Database["betwise"]["Enums"]["import_channel"]
          raw_text?: string | null
          upload_id?: string | null
          settled_at?: string | null
          created_at?: string
          nb_selections?: number | null
          detail_complet?: boolean
          coupon_externe?: string | null
          bookmaker?: string | null
          ticket_fingerprint?: string | null
          resultat_propose?: Database["betwise"]["Enums"]["settle_result"] | null
          gain_propose?: number | null
          propose_at?: string | null
          assurance?: boolean
          virtuel?: boolean
          cashout?: number | null
          montante_id?: string | null
          palier?: number | null
        }
        Update: {
          id?: string
          user_id?: string
          bankroll_id?: string
          type?: Database["betwise"]["Enums"]["bet_type"]
          mise?: number
          cote_totale?: number | null
          statut?: Database["betwise"]["Enums"]["bet_status"]
          gain_net?: number | null
          placed_at?: string
          source_import?: Database["betwise"]["Enums"]["import_channel"]
          raw_text?: string | null
          upload_id?: string | null
          settled_at?: string | null
          created_at?: string
          nb_selections?: number | null
          detail_complet?: boolean
          coupon_externe?: string | null
          bookmaker?: string | null
          ticket_fingerprint?: string | null
          resultat_propose?: Database["betwise"]["Enums"]["settle_result"] | null
          gain_propose?: number | null
          propose_at?: string | null
          assurance?: boolean
          virtuel?: boolean
          cashout?: number | null
          montante_id?: string | null
          palier?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bets_bankroll_id_fkey"
            columns: ["bankroll_id"]
            isOneToOne: false
            referencedRelation: "bankrolls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bets_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      bet_selections: {
        Row: {
          id: string
          bet_id: string
          match_id: string | null
          match_libre: string | null
          market_code: string
          market_param: number | null
          selection: string
          cote: number
          cote_observed_at: string
          origin_source_id: string
          prediction_id: string | null
          risque_calcule: Database["betwise"]["Enums"]["risk_category"] | null
          resultat: Database["betwise"]["Enums"]["settle_result"]
          settled_at: string | null
        }
        Insert: {
          id?: string
          bet_id: string
          match_id?: string | null
          match_libre?: string | null
          market_code: string
          market_param?: number | null
          selection: string
          cote: number
          cote_observed_at?: string
          origin_source_id: string
          prediction_id?: string | null
          risque_calcule?: Database["betwise"]["Enums"]["risk_category"] | null
          resultat?: Database["betwise"]["Enums"]["settle_result"]
          settled_at?: string | null
        }
        Update: {
          id?: string
          bet_id?: string
          match_id?: string | null
          match_libre?: string | null
          market_code?: string
          market_param?: number | null
          selection?: string
          cote?: number
          cote_observed_at?: string
          origin_source_id?: string
          prediction_id?: string | null
          risque_calcule?: Database["betwise"]["Enums"]["risk_category"] | null
          resultat?: Database["betwise"]["Enums"]["settle_result"]
          settled_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bet_selections_bet_id_fkey"
            columns: ["bet_id"]
            isOneToOne: false
            referencedRelation: "bets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bet_selections_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bet_selections_market_code_fkey"
            columns: ["market_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "bet_selections_origin_source_id_fkey"
            columns: ["origin_source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bet_selections_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          user_id: string
          mise_semaine: number
          perte_max_semaine: number
          updated_at: string
        }
        Insert: {
          user_id: string
          mise_semaine: number
          perte_max_semaine: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          mise_semaine?: number
          perte_max_semaine?: number
          updated_at?: string
        }
        Relationships: []
      }
      bankroll_transactions: {
        Row: {
          id: string
          bankroll_id: string
          type: Database["betwise"]["Enums"]["tx_type"]
          montant: number
          bet_id: string | null
          note: string | null
          at: string
          bookmaker: string | null
        }
        Insert: {
          id?: string
          bankroll_id: string
          type: Database["betwise"]["Enums"]["tx_type"]
          montant: number
          bet_id?: string | null
          note?: string | null
          at?: string
          bookmaker?: string | null
        }
        Update: {
          id?: string
          bankroll_id?: string
          type?: Database["betwise"]["Enums"]["tx_type"]
          montant?: number
          bet_id?: string | null
          note?: string | null
          at?: string
          bookmaker?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bankroll_transactions_bankroll_id_fkey"
            columns: ["bankroll_id"]
            isOneToOne: false
            referencedRelation: "bankrolls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bankroll_transactions_bet_id_fkey"
            columns: ["bet_id"]
            isOneToOne: false
            referencedRelation: "bets"
            referencedColumns: ["id"]
          },
        ]
      }
      source_metrics: {
        Row: {
          source_id: string
          periode: string
          nb_declares: number
          nb_verifies: number
          nb_gagnes: number
          nb_regles: number
          taux_reussite: number | null
          rendement: number | null
          ic_bas: number | null
          ic_haut: number | null
          pire_serie: number | null
          statut_eval: Database["betwise"]["Enums"]["eval_status"]
          computed_at: string
        }
        Insert: {
          source_id: string
          periode: string
          nb_declares?: number
          nb_verifies?: number
          nb_gagnes?: number
          nb_regles?: number
          taux_reussite?: number | null
          rendement?: number | null
          ic_bas?: number | null
          ic_haut?: number | null
          pire_serie?: number | null
          statut_eval?: Database["betwise"]["Enums"]["eval_status"]
          computed_at?: string
        }
        Update: {
          source_id?: string
          periode?: string
          nb_declares?: number
          nb_verifies?: number
          nb_gagnes?: number
          nb_regles?: number
          taux_reussite?: number | null
          rendement?: number | null
          ic_bas?: number | null
          ic_haut?: number | null
          pire_serie?: number | null
          statut_eval?: Database["betwise"]["Enums"]["eval_status"]
          computed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_metrics_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      source_metrics_by_axis: {
        Row: {
          source_id: string
          periode: string
          axe: Database["betwise"]["Enums"]["metric_axis"]
          valeur: string
          nb_declares: number
          nb_gagnes: number
          rendement: number | null
          computed_at: string
        }
        Insert: {
          source_id: string
          periode: string
          axe: Database["betwise"]["Enums"]["metric_axis"]
          valeur: string
          nb_declares?: number
          nb_gagnes?: number
          rendement?: number | null
          computed_at?: string
        }
        Update: {
          source_id?: string
          periode?: string
          axe?: Database["betwise"]["Enums"]["metric_axis"]
          valeur?: string
          nb_declares?: number
          nb_gagnes?: number
          rendement?: number | null
          computed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_metrics_by_axis_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      model_estimates: {
        Row: {
          id: string
          match_id: string
          market_code: string
          market_param: number | null
          selection: string
          probabilite: number
          cote_reference: number | null
          niveau_risque: number | null
          justification: Json | null
          model_version: string
          prediction_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          match_id: string
          market_code: string
          market_param?: number | null
          selection: string
          probabilite: number
          cote_reference?: number | null
          niveau_risque?: number | null
          justification?: Json | null
          model_version: string
          prediction_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          match_id?: string
          market_code?: string
          market_param?: number | null
          selection?: string
          probabilite?: number
          cote_reference?: number | null
          niveau_risque?: number | null
          justification?: Json | null
          model_version?: string
          prediction_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_estimates_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "model_estimates_market_code_fkey"
            columns: ["market_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "model_estimates_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      match_extras: {
        Row: {
          match_id: string
          lineups: Json | null
          lineups_at: string | null
          injuries: Json | null
          injuries_at: string | null
          stats: Json | null
          stats_at: string | null
          h2h: Json | null
          h2h_at: string | null
        }
        Insert: {
          match_id: string
          lineups?: Json | null
          lineups_at?: string | null
          injuries?: Json | null
          injuries_at?: string | null
          stats?: Json | null
          stats_at?: string | null
          h2h?: Json | null
          h2h_at?: string | null
        }
        Update: {
          match_id?: string
          lineups?: Json | null
          lineups_at?: string | null
          injuries?: Json | null
          injuries_at?: string | null
          stats?: Json | null
          stats_at?: string | null
          h2h?: Json | null
          h2h_at?: string | null
        }
        Relationships: []
      }
      af_history: {
        Row: {
          fixture_id: number
          league: number
          season: number
          played_at: string
          home_id: number
          home_nom: string
          away_id: number
          away_nom: string
          home_goals: number
          away_goals: number
          xg_home: number | null
          xg_away: number | null
          shots_home: number | null
          shots_away: number | null
          sot_home: number | null
          sot_away: number | null
          stats_checked: boolean
          imported_at: string
        }
        Insert: {
          fixture_id: number
          league: number
          season: number
          played_at: string
          home_id: number
          home_nom: string
          away_id: number
          away_nom: string
          home_goals: number
          away_goals: number
          xg_home?: number | null
          xg_away?: number | null
          shots_home?: number | null
          shots_away?: number | null
          sot_home?: number | null
          sot_away?: number | null
          stats_checked?: boolean
          imported_at?: string
        }
        Update: {
          fixture_id?: number
          league?: number
          season?: number
          played_at?: string
          home_id?: number
          home_nom?: string
          away_id?: number
          away_nom?: string
          home_goals?: number
          away_goals?: number
          xg_home?: number | null
          xg_away?: number | null
          shots_home?: number | null
          shots_away?: number | null
          sot_home?: number | null
          sot_away?: number | null
          stats_checked?: boolean
          imported_at?: string
        }
        Relationships: []
      }
      objectifs: {
        Row: {
          id: string
          user_id: string
          bankroll_depart: number
          cible: number
          debut: string
          echeance: string
          paris_par_jour: number
          actif: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bankroll_depart: number
          cible: number
          debut?: string
          echeance: string
          paris_par_jour?: number
          actif?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bankroll_depart?: number
          cible?: number
          debut?: string
          echeance?: string
          paris_par_jour?: number
          actif?: boolean
          created_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent: string | null
          created_at: string
          last_ok_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          user_agent?: string | null
          created_at?: string
          last_ok_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          user_agent?: string | null
          created_at?: string
          last_ok_at?: string | null
        }
        Relationships: []
      }
      notification_prefs: {
        Row: {
          user_id: string
          resultats: boolean
          coup_envoi: boolean
          coups_du_jour: boolean
          sources: boolean
          direct: boolean
          updated_at: string
        }
        Insert: {
          user_id: string
          resultats?: boolean
          coup_envoi?: boolean
          coups_du_jour?: boolean
          sources?: boolean
          direct?: boolean
          updated_at?: string
        }
        Update: {
          user_id?: string
          resultats?: boolean
          coup_envoi?: boolean
          coups_du_jour?: boolean
          sources?: boolean
          direct?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      standings: {
        Row: {
          comp_code: string
          groupe: string
          af_team_id: number
          saison: number
          rang: number
          team_nom: string
          team_id: string | null
          joues: number
          gagnes: number
          nuls: number
          perdus: number
          bp: number
          bc: number
          diff: number
          points: number
          forme: string | null
          zone: string | null
          updated_at: string
          domicile: Json | null
          exterieur: Json | null
        }
        Insert: {
          comp_code: string
          groupe?: string
          af_team_id: number
          saison: number
          rang: number
          team_nom: string
          team_id?: string | null
          joues?: number
          gagnes?: number
          nuls?: number
          perdus?: number
          bp?: number
          bc?: number
          diff?: number
          points?: number
          forme?: string | null
          zone?: string | null
          updated_at?: string
          domicile?: Json | null
          exterieur?: Json | null
        }
        Update: {
          comp_code?: string
          groupe?: string
          af_team_id?: number
          saison?: number
          rang?: number
          team_nom?: string
          team_id?: string | null
          joues?: number
          gagnes?: number
          nuls?: number
          perdus?: number
          bp?: number
          bc?: number
          diff?: number
          points?: number
          forme?: string | null
          zone?: string | null
          updated_at?: string
          domicile?: Json | null
          exterieur?: Json | null
        }
        Relationships: []
      }
      team_follows: {
        Row: {
          user_id: string
          team_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          team_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          team_id?: string
          created_at?: string
        }
        Relationships: []
      }
      match_follows: {
        Row: {
          user_id: string
          match_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          match_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          match_id?: string
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          cle: string
          titre: string
          corps: string
          url: string
          created_at: string
          sent_at: string | null
          lu_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          cle: string
          titre: string
          corps: string
          url?: string
          created_at?: string
          sent_at?: string | null
          lu_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          cle?: string
          titre?: string
          corps?: string
          url?: string
          created_at?: string
          sent_at?: string | null
          lu_at?: string | null
        }
        Relationships: []
      }
      app_secrets: {
        Row: {
          name: string
          value: Json
          created_at: string
        }
        Insert: {
          name: string
          value: Json
          created_at?: string
        }
        Update: {
          name?: string
          value?: Json
          created_at?: string
        }
        Relationships: []
      }
      mesures_probabilites: {
        Row: {
          id: number
          mesure_le: string
          perimetre: string
          cle: string
          libelle: string
          n: number
          proba_moyenne: number | null
          frequence: number | null
          brier: number | null
          brier_reference: number | null
          log_loss: number | null
          detail: Json | null
          created_at: string
        }
        Insert: {
          id?: number
          mesure_le?: string
          perimetre: string
          cle: string
          libelle: string
          n: number
          proba_moyenne?: number | null
          frequence?: number | null
          brier?: number | null
          brier_reference?: number | null
          log_loss?: number | null
          detail?: Json | null
          created_at?: string
        }
        Update: {
          id?: number
          mesure_le?: string
          perimetre?: string
          cle?: string
          libelle?: string
          n?: number
          proba_moyenne?: number | null
          frequence?: number | null
          brier?: number | null
          brier_reference?: number | null
          log_loss?: number | null
          detail?: Json | null
          created_at?: string
        }
        Relationships: []
      }
      daily_picks: {
        Row: {
          id: string
          jour: string
          match_id: string
          market_code: string
          market_param: number | null
          selection: string
          categorie: string
          rang: number
          probabilite: number
          cote_ref: number | null
          cote_juste: number
          p_modele: number | null
          prediction_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          jour: string
          match_id: string
          market_code: string
          market_param?: number | null
          selection: string
          categorie: string
          rang: number
          probabilite: number
          cote_ref?: number | null
          cote_juste: number
          p_modele?: number | null
          prediction_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          jour?: string
          match_id?: string
          market_code?: string
          market_param?: number | null
          selection?: string
          categorie?: string
          rang?: number
          probabilite?: number
          cote_ref?: number | null
          cote_juste?: number
          p_modele?: number | null
          prediction_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      match_history: {
        Row: {
          id: string
          ligue: string
          saison: string
          played_on: string
          home_nom: string
          away_nom: string
          home_goals: number
          away_goals: number
          cote_1: number | null
          cote_n: number | null
          cote_2: number | null
          cote_plus25: number | null
          cote_moins25: number | null
          ht_home_goals: number | null
          ht_away_goals: number | null
          imported_at: string
        }
        Insert: {
          id?: string
          ligue: string
          saison: string
          played_on: string
          home_nom: string
          away_nom: string
          home_goals: number
          away_goals: number
          cote_1?: number | null
          cote_n?: number | null
          cote_2?: number | null
          cote_plus25?: number | null
          cote_moins25?: number | null
          ht_home_goals?: number | null
          ht_away_goals?: number | null
          imported_at?: string
        }
        Update: {
          id?: string
          ligue?: string
          saison?: string
          played_on?: string
          home_nom?: string
          away_nom?: string
          home_goals?: number
          away_goals?: number
          cote_1?: number | null
          cote_n?: number | null
          cote_2?: number | null
          cote_plus25?: number | null
          cote_moins25?: number | null
          ht_home_goals?: number | null
          ht_away_goals?: number | null
          imported_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          titre: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          titre?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          titre?: string | null
          created_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          role: string
          contenu: string | null
          fonctions: Json | null
          tokens_in: number | null
          tokens_out: number | null
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          role: string
          contenu?: string | null
          fonctions?: Json | null
          tokens_in?: number | null
          tokens_out?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          role?: string
          contenu?: string | null
          fonctions?: Json | null
          tokens_in?: number | null
          tokens_out?: number | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          id: string
          user_id: string | null
          ecran: string | null
          message: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          ecran?: string | null
          message: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          ecran?: string | null
          message?: string
          created_at?: string
        }
        Relationships: []
      }
      tts_usage: {
        Row: {
          user_id: string
          jour: string
          n: number
        }
        Insert: {
          user_id: string
          jour?: string
          n?: number
        }
        Update: {
          user_id?: string
          jour?: string
          n?: number
        }
        Relationships: []
      }
      bet_versions: {
        Row: {
          id: string
          bet_id: string
          selection_id: string | null
          changes: Json
          changed_by: string | null
          changed_at: string
        }
        Insert: {
          id?: string
          bet_id: string
          selection_id?: string | null
          changes: Json
          changed_by?: string | null
          changed_at?: string
        }
        Update: {
          id?: string
          bet_id?: string
          selection_id?: string | null
          changes?: Json
          changed_by?: string | null
          changed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bet_versions_bet_id_fkey"
            columns: ["bet_id"]
            isOneToOne: false
            referencedRelation: "bets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bet_versions_selection_id_fkey"
            columns: ["selection_id"]
            isOneToOne: false
            referencedRelation: "bet_selections"
            referencedColumns: ["id"]
          },
        ]
      }
      sport_rencontres: {
        Row: {
          id: string
          sport: string
          api_id: number
          ligue: string
          pays: string | null
          kickoff_at: string
          home: string
          away: string
          statut: string
          score_home: number | null
          score_away: number | null
          p_home: number | null
          nb_bookmakers: number | null
          ecart: number | null
          cote_home: number | null
          cote_away: number | null
          cote_de: string | null
          cotes_at: string | null
          cotes_lues_at: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          sport: string
          api_id: number
          ligue: string
          pays?: string | null
          kickoff_at: string
          home: string
          away: string
          statut?: string
          score_home?: number | null
          score_away?: number | null
          p_home?: number | null
          nb_bookmakers?: number | null
          ecart?: number | null
          cote_home?: number | null
          cote_away?: number | null
          cote_de?: string | null
          cotes_at?: string | null
          cotes_lues_at?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          sport?: string
          api_id?: number
          ligue?: string
          pays?: string | null
          kickoff_at?: string
          home?: string
          away?: string
          statut?: string
          score_home?: number | null
          score_away?: number | null
          p_home?: number | null
          nb_bookmakers?: number | null
          ecart?: number | null
          cote_home?: number | null
          cote_away?: number | null
          cote_de?: string | null
          cotes_at?: string | null
          cotes_lues_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      sport_bilan: {
        Row: {
          sport: string | null
          n: number | null
          annonce: number | null
          reel: number | null
          brier: number | null
        }
        Relationships: []
      }
      source_proof: {
        Row: {
          source_id: string | null
          prouves: number | null
          prouves_regles: number | null
          prouves_gagnes: number | null
          prouves_avec_cote: number | null
          prouves_unites: number | null
          attendu: number | null
          apres_coup: number | null
          apres_coup_regles: number | null
          apres_coup_gagnes: number | null
          dernier_prono: string | null
          cs_regles: number | null
          cs_gagnes: number | null
          cs_unites: number | null
        }
        Relationships: []
      }
      source_proof_by_market: {
        Row: {
          source_id: string | null
          market_code: string | null
          regles: number | null
          gagnes: number | null
          avec_cote: number | null
          unites: number | null
        }
        Relationships: []
      }
      source_trend: {
        Row: {
          source_id: string | null
          nb_declares: number | null
          nb_verifies: number | null
          nb_regles: number | null
          nb_gagnes: number | null
          nb_perdus: number | null
          unites_nettes: number | null
          nb_avec_cote: number | null
          prudent_regles: number | null
          prudent_gagnes: number | null
          moyen_regles: number | null
          moyen_gagnes: number | null
          risque_regles: number | null
          risque_gagnes: number | null
          dernier_prono: string | null
        }
        Relationships: []
      }
      my_bankroll_journal: {
        Row: {
          id: string | null
          bankroll_id: string | null
          type: Database["betwise"]["Enums"]["tx_type"] | null
          montant: number | null
          bet_id: string | null
          note: string | null
          at: string | null
          bookmaker: string | null
        }
        Relationships: []
      }
      my_bankroll_summary: {
        Row: {
          bankroll_id: string | null
          user_id: string | null
          devise: string | null
          solde: number | null
          exposition: number | null
          resultat_net: number | null
          nb_regles: number | null
          nb_gagnes: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      risk_from_odds: {
        Args: {
          c: number
        }
        Returns: Database["betwise"]["Enums"]["risk_category"]
      }
      ensure_profile: {
        Args: {
          p_pseudo?: string | null
        }
        Returns: Database["betwise"]["Tables"]["profiles"]["Row"]
      }
      place_bet: {
        Args: {
          p_mise: number
          p_selections: Json
          p_source_import?: Database["betwise"]["Enums"]["import_channel"] | null
          p_raw_text?: string | null
          p_upload_id?: string | null
          p_placed_at?: string | null
          p_summary?: Json | null
          p_virtuel?: boolean | null
        }
        Returns: string
      }
      bankroll_move: {
        Args: {
          p_type: Database["betwise"]["Enums"]["tx_type"]
          p_montant: number
          p_note?: string | null
        }
        Returns: Database["betwise"]["Tables"]["bankroll_transactions"]["Row"]
      }
      correct_bet_result: {
        Args: {
          p_bet_id: string
          p_result: Database["betwise"]["Enums"]["settle_result"]
        }
        Returns: undefined
      }
      set_bet_assurance: {
        Args: {
          p_bet_id: string
          p_on: boolean
        }
        Returns: undefined
      }
      tts_take: {
        Args: {
          p_max: number
        }
        Returns: boolean
      }
      bankroll_align: {
        Args: {
          p_solde: number
        }
        Returns: number
      }
      bet_recheck: {
        Args: {
          p_bet_id: string
        }
        Returns: string
      }
      cashout_bet: {
        Args: {
          p_bet_id: string
          p_montant: number
        }
        Returns: Database["betwise"]["Tables"]["bets"]["Row"]
      }
      bankroll_move_bk: {
        Args: {
          p_type: Database["betwise"]["Enums"]["tx_type"]
          p_montant: number
          p_bookmaker: string
          p_note?: string | null
        }
        Returns: Database["betwise"]["Tables"]["bankroll_transactions"]["Row"]
      }
      bankroll_align_bk: {
        Args: {
          p_bookmaker: string
          p_solde: number
        }
        Returns: number
      }
      notifications_read: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      montante_supprimer: {
        Args: {
          p_montante_id: string
        }
        Returns: undefined
      }
      montante_rattacher: {
        Args: {
          p_montante_id: string
          p_bet_id: string
        }
        Returns: number
      }
      settle_bet: {
        Args: {
          p_bet_id: string
          p_result: Database["betwise"]["Enums"]["settle_result"]
        }
        Returns: Database["betwise"]["Tables"]["bets"]["Row"]
      }
      settle_selection: {
        Args: {
          p_market: string
          p_param: number
          p_selection: string
          p_home: number
          p_away: number
          p_ht_home?: number | null
          p_ht_away?: number | null
        }
        Returns: Database["betwise"]["Enums"]["settle_result"]
      }
      settle_pending: {
        Args: Record<PropertyKey, never>
        Returns: { matchs: number; selections_reglees: number; pronos_regles: number; paris_finalises: number }[]
      }
      log_prediction: {
        Args: {
          p_source_id: string
          p_market_code: string
          p_selection: string
          p_match_id?: string | null
          p_match_libre?: string | null
          p_market_param?: number | null
          p_cote_annoncee?: number | null
          p_risque_annonce?: Database["betwise"]["Enums"]["risk_category"] | null
          p_published_at?: string | null
          p_upload_id?: string | null
        }
        Returns: { prediction_id: string; created: boolean; statut: Database["betwise"]["Enums"]["prediction_status"] }[]
      }
      cancel_prediction: {
        Args: {
          p_id: string
          p_motif: string
        }
        Returns: undefined
      }
      set_source_link: {
        Args: {
          p_source_id: string
          p_lien?: string | null
        }
        Returns: string
      }
      delete_duplicate_bet: {
        Args: {
          p_bet_id: string
        }
        Returns: undefined
      }
      source_cumulative: {
        Args: {
          p_source_id: string
          p_since?: string | null
        }
        Returns: { at: string; gain: number; cumul: number; resultat: Database["betwise"]["Enums"]["settle_result"]; libelle: string }[]
      }
      compute_source_metrics: {
        Args: Record<PropertyKey, never>
        Returns: { sources_calculees: number }[]
      }
      set_selection_origin: {
        Args: {
          p_selection_id: string
          p_source_id: string
        }
        Returns: undefined
      }
      update_selection: {
        Args: {
          p_selection_id: string
          p_cote?: number | null
          p_match_id?: string | null
          p_match_libre?: string | null
          p_market_code?: string | null
          p_market_param?: number | null
          p_selection?: string | null
          p_clear_match?: boolean | null
        }
        Returns: undefined
      }
      convert_bet_to_test: {
        Args: {
          p_bet_id: string
        }
        Returns: undefined
      }
      set_selection_result: {
        Args: {
          p_selection_id: string
          p_result: Database["betwise"]["Enums"]["settle_result"]
        }
        Returns: undefined
      }
      replace_bookmaker_odds: {
        Args: {
          p_bookmaker: string
          p_source: string
          p_matches: Json
        }
        Returns: number
      }
      log_libelle_inconnu: {
        Args: {
          p_bookmaker: string
          p_genre: string
          p_marche: string
          p_choix: string
          p_raison: string
        }
        Returns: undefined
      }
      update_bet: {
        Args: {
          p_bet_id: string
          p_mise?: number | null
          p_bookmaker?: string | null
          p_placed_at?: string | null
        }
        Returns: undefined
      }
    }
    Enums: {
      source_type: "perso" | "tipster" | "page_facebook" | "compte_instagram" | "canal_telegram" | "site" | "modele_betwise"
      source_visibility: "privee" | "partagee"
      prediction_status: "verifie" | "declare" | "annule"
      settle_result: "en_attente" | "gagne" | "perdu" | "rembourse"
      risk_category: "prudent" | "moyen" | "risque"
      bet_type: "simple" | "combine"
      bet_status: "en_cours" | "gagne" | "perdu" | "rembourse" | "annule"
      import_channel: "manuel" | "texte" | "capture" | "prono" | "telegram"
      tx_type: "depot" | "retrait" | "mise" | "gain" | "ajustement"
      match_status: "programme" | "en_cours" | "termine" | "reporte" | "annule"
      eval_status: "tendance" | "provisoire" | "evalue"
      metric_axis: "marche" | "competition" | "risque"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

export type Tables<
  SchemaTableName extends keyof (DatabaseWithoutInternals["betwise"]["Tables"] & DatabaseWithoutInternals["betwise"]["Views"]),
> = (DatabaseWithoutInternals["betwise"]["Tables"] & DatabaseWithoutInternals["betwise"]["Views"])[SchemaTableName]["Row"]

export type TablesInsert<SchemaTableName extends keyof DatabaseWithoutInternals["betwise"]["Tables"]> =
  DatabaseWithoutInternals["betwise"]["Tables"][SchemaTableName]["Insert"]

export type Enums<E extends keyof DatabaseWithoutInternals["betwise"]["Enums"]> = DatabaseWithoutInternals["betwise"]["Enums"][E]

export const Constants = {
  betwise: {
    Enums: {
      source_type: ["perso", "tipster", "page_facebook", "compte_instagram", "canal_telegram", "site", "modele_betwise"],
      source_visibility: ["privee", "partagee"],
      prediction_status: ["verifie", "declare", "annule"],
      settle_result: ["en_attente", "gagne", "perdu", "rembourse"],
      risk_category: ["prudent", "moyen", "risque"],
      bet_type: ["simple", "combine"],
      bet_status: ["en_cours", "gagne", "perdu", "rembourse", "annule"],
      import_channel: ["manuel", "texte", "capture", "prono", "telegram"],
      tx_type: ["depot", "retrait", "mise", "gain", "ajustement"],
      match_status: ["programme", "en_cours", "termine", "reporte", "annule"],
      eval_status: ["tendance", "provisoire", "evalue"],
      metric_axis: ["marche", "competition", "risque"],
    },
  },
} as const
