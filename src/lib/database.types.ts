// Supabase CLI ile üretildi. Elle düzenleme. Yeniden üretmek için:
//   npx supabase gen types typescript --remote > src/lib/database.types.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      attempt_sessions: {
        Row: {
          challenge_id: string
          expires_at: string
          id: string
          issued_at: string
          nonce: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          challenge_id: string
          expires_at?: string
          id?: string
          issued_at?: string
          nonce?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          expires_at?: string
          id?: string
          issued_at?: string
          nonce?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attempt_sessions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attempts: {
        Row: {
          app_version: string | null
          challenge_id: string
          completed_at: string
          created_at: string
          id: string
          invalid_count: number
          made: number
          max_score: number | null
          mode: Database["public"]["Enums"]["challenge_type"]
          model_version: string | null
          review_reason: string | null
          score: number
          session_id: string | null
          shots: Json
          shots_count: number
          started_at: string
          status: Database["public"]["Enums"]["attempt_status"]
          telemetry: Json
          user_id: string
        }
        Insert: {
          app_version?: string | null
          challenge_id: string
          completed_at: string
          created_at?: string
          id: string
          invalid_count: number
          made: number
          max_score?: number | null
          mode: Database["public"]["Enums"]["challenge_type"]
          model_version?: string | null
          review_reason?: string | null
          score: number
          session_id?: string | null
          shots: Json
          shots_count: number
          started_at: string
          status: Database["public"]["Enums"]["attempt_status"]
          telemetry?: Json
          user_id: string
        }
        Update: {
          app_version?: string | null
          challenge_id?: string
          completed_at?: string
          created_at?: string
          id?: string
          invalid_count?: number
          made?: number
          max_score?: number | null
          mode?: Database["public"]["Enums"]["challenge_type"]
          model_version?: string | null
          review_reason?: string | null
          score?: number
          session_id?: string | null
          shots?: Json
          shots_count?: number
          started_at?: string
          status?: Database["public"]["Enums"]["attempt_status"]
          telemetry?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attempts_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "attempt_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      best_scores: {
        Row: {
          achieved_at: string
          attempt_id: string
          challenge_id: string
          period: string
          score: number
          user_id: string
        }
        Insert: {
          achieved_at: string
          attempt_id: string
          challenge_id: string
          period: string
          score: number
          user_id: string
        }
        Update: {
          achieved_at?: string
          attempt_id?: string
          challenge_id?: string
          period?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "best_scores_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "best_scores_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "best_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          allowed_zones: string[] | null
          created_by: string | null
          description: string
          difficulty: Database["public"]["Enums"]["difficulty"]
          duration_sec: number | null
          extra_rules: Json
          id: string
          max_score: number | null
          name: string
          published_at: string
          source: Database["public"]["Enums"]["challenge_source"]
          status: string
          steps: Json | null
          type: Database["public"]["Enums"]["challenge_type"]
          version: number
        }
        Insert: {
          allowed_zones?: string[] | null
          created_by?: string | null
          description?: string
          difficulty: Database["public"]["Enums"]["difficulty"]
          duration_sec?: number | null
          extra_rules?: Json
          id: string
          max_score?: number | null
          name: string
          published_at?: string
          source?: Database["public"]["Enums"]["challenge_source"]
          status?: string
          steps?: Json | null
          type: Database["public"]["Enums"]["challenge_type"]
          version?: number
        }
        Update: {
          allowed_zones?: string[] | null
          created_by?: string | null
          description?: string
          difficulty?: Database["public"]["Enums"]["difficulty"]
          duration_sec?: number | null
          extra_rules?: Json
          id?: string
          max_score?: number | null
          name?: string
          published_at?: string
          source?: Database["public"]["Enums"]["challenge_source"]
          status?: string
          steps?: Json | null
          type?: Database["public"]["Enums"]["challenge_type"]
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      duel_participants: {
        Row: {
          accepted_at: string | null
          attempts: number
          best_at: string | null
          best_score: number | null
          duel_id: string
          invited_at: string
          status: string
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          attempts?: number
          best_at?: string | null
          best_score?: number | null
          duel_id: string
          invited_at?: string
          status: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          attempts?: number
          best_at?: string | null
          best_score?: number | null
          duel_id?: string
          invited_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "duel_participants_duel_id_fkey"
            columns: ["duel_id"]
            isOneToOne: false
            referencedRelation: "duels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duel_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      duels: {
        Row: {
          challenge_id: string
          created_at: string
          creator_id: string
          ends_at: string
          finished_at: string | null
          id: string
          status: string
          winner_id: string | null
        }
        Insert: {
          challenge_id: string
          created_at?: string
          creator_id: string
          ends_at?: string
          finished_at?: string | null
          id?: string
          status?: string
          winner_id?: string | null
        }
        Update: {
          challenge_id?: string
          created_at?: string
          creator_id?: string
          ends_at?: string
          finished_at?: string | null
          id?: string
          status?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duels_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duels_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duels_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_invites: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_invites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friendships: {
        Row: {
          accepted_at: string | null
          created_at: string
          requested_by: string
          status: string
          user_high: string
          user_low: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          requested_by: string
          status: string
          user_high: string
          user_low: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          requested_by?: string
          status?: string
          user_high?: string
          user_low?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_user_high_fkey"
            columns: ["user_high"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_user_low_fkey"
            columns: ["user_low"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      league_friend_invites: {
        Row: {
          created_at: string
          invited_by: string
          league_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          invited_by: string
          league_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          invited_by?: string
          league_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_friend_invites_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_friend_invites_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_friend_invites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      league_invites: {
        Row: {
          code: string
          created_at: string
          created_by: string
          expires_at: string
          league_id: string
          revoked_at: string | null
        }
        Insert: {
          code: string
          created_at?: string
          created_by: string
          expires_at?: string
          league_id: string
          revoked_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          league_id?: string
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "league_invites_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_invites_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_members: {
        Row: {
          joined_at: string
          league_id: string
          role: string
          user_id: string
        }
        Insert: {
          joined_at?: string
          league_id: string
          role?: string
          user_id: string
        }
        Update: {
          joined_at?: string
          league_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_members_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "league_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leagues_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_log: {
        Row: {
          body: string
          created_at: string
          id: number
          kind: string
          request_id: number | null
          sent_to: number
          title: string
          url: string | null
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: never
          kind: string
          request_id?: number | null
          sent_to?: number
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          kind?: string
          request_id?: number | null
          sent_to?: number
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_prefs: {
        Row: {
          duel_incoming: boolean
          duel_result: boolean
          friend_request: boolean
          league_invite: boolean
          league_passed: boolean
          regional_change: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          duel_incoming?: boolean
          duel_result?: boolean
          friend_request?: boolean
          league_invite?: boolean
          league_passed?: boolean
          regional_change?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          duel_incoming?: boolean
          duel_result?: boolean
          friend_request?: boolean
          league_invite?: boolean
          league_passed?: boolean
          regional_change?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_prefs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          analytics_opt_out: boolean
          avatar_path: string | null
          birth_date: string
          city_changed_at: string
          city_id: number
          created_at: string
          deleted_at: string | null
          display_name: string | null
          id: string
          is_premium: boolean
          premium_until: string | null
          username: string
          visibility: Database["public"]["Enums"]["profile_visibility"]
        }
        Insert: {
          analytics_opt_out?: boolean
          avatar_path?: string | null
          birth_date: string
          city_changed_at?: string
          city_id: number
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          id: string
          is_premium?: boolean
          premium_until?: string | null
          username: string
          visibility?: Database["public"]["Enums"]["profile_visibility"]
        }
        Update: {
          analytics_opt_out?: boolean
          avatar_path?: string | null
          birth_date?: string
          city_changed_at?: string
          city_id?: number
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          id?: string
          is_premium?: boolean
          premium_until?: string | null
          username?: string
          visibility?: Database["public"]["Enums"]["profile_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rank_snapshots: {
        Row: {
          board: string
          rank: number
          taken_at: string
          user_id: string
        }
        Insert: {
          board: string
          rank: number
          taken_at?: string
          user_id: string
        }
        Update: {
          board?: string
          rank?: number
          taken_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rank_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          target_user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          target_user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      revenuecat_events: {
        Row: {
          app_user_id: string | null
          id: string
          payload: Json
          received_at: string
          type: string
        }
        Insert: {
          app_user_id?: string | null
          id: string
          payload: Json
          received_at?: string
          type: string
        }
        Update: {
          app_user_id?: string | null
          id?: string
          payload?: Json
          received_at?: string
          type?: string
        }
        Relationships: []
      }
      season_badges: {
        Row: {
          board: string
          created_at: string
          period: string
          rank: number
          user_id: string
        }
        Insert: {
          board: string
          created_at?: string
          period: string
          rank: number
          user_id: string
        }
        Update: {
          board?: string
          created_at?: string
          period?: string
          rank?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      season_closures: {
        Row: {
          closed_at: string
          period: string
        }
        Insert: {
          closed_at?: string
          period: string
        }
        Update: {
          closed_at?: string
          period?: string
        }
        Relationships: []
      }
      user_totals: {
        Row: {
          mode: Database["public"]["Enums"]["challenge_type"]
          period: string
          total: number
          updated_at: string
          user_id: string
        }
        Insert: {
          mode: Database["public"]["Enums"]["challenge_type"]
          period: string
          total: number
          updated_at: string
          user_id: string
        }
        Update: {
          mode?: Database["public"]["Enums"]["challenge_type"]
          period?: string
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_totals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      zones: {
        Row: {
          code: string
          value: number
        }
        Insert: {
          code: string
          value: number
        }
        Update: {
          code?: string
          value?: number
        }
        Relationships: []
      }
    }
    Views: {
      my_challenge_stats: {
        Row: {
          attempts: number | null
          best_any: number | null
          best_valid: number | null
          challenge_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attempts_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      apply_revenuecat_event: { Args: { p_event: Json }; Returns: boolean }
      are_friends: { Args: { a: string; b: string }; Returns: boolean }
      auto_difficulty: {
        Args: { c: Database["public"]["Tables"]["challenges"]["Row"] }
        Returns: Database["public"]["Enums"]["difficulty"]
      }
      block_user: { Args: { p_username: string }; Returns: undefined }
      blocked_between: { Args: { a: string; b: string }; Returns: boolean }
      board_entries: {
        Args: {
          p_challenge: string
          p_city: number
          p_league: string
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period: string
          p_scope: string
        }
        Returns: {
          reached_at: string
          score: number
          user_id: string
        }[]
      }
      board_key: {
        Args: {
          p_city: number
          p_league: string
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period: string
          p_scope: string
        }
        Returns: string
      }
      board_ranked: {
        Args: {
          p_challenge: string
          p_city: number
          p_league: string
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period: string
          p_scope: string
        }
        Returns: {
          reached_at: string
          rk: number
          score: number
          user_id: string
        }[]
      }
      can_play: {
        Args: { p_challenge: string; p_user: string }
        Returns: boolean
      }
      cancel_league_friend_invite: {
        Args: { p_league: string; p_username: string }
        Returns: undefined
      }
      change_city: { Args: { p_city: number }; Returns: string }
      check_username: {
        Args: { candidate: string }
        Returns: {
          available: boolean
          suggestions: string[]
        }[]
      }
      city_unlock_at: { Args: never; Returns: string }
      cleanup_expired: { Args: never; Returns: undefined }
      close_previous_season: { Args: never; Returns: undefined }
      close_season: { Args: { p_period: string }; Returns: undefined }
      create_custom_challenge: { Args: { p: Json }; Returns: string }
      create_duel: {
        Args: { p_challenge: string; p_usernames: string[] }
        Returns: string
      }
      create_league: { Args: { p_name: string }; Returns: Json }
      current_period: { Args: never; Returns: string }
      delete_league: { Args: { p_league: string }; Returns: undefined }
      delete_my_account: { Args: never; Returns: undefined }
      discard_my_signup: { Args: never; Returns: undefined }
      export_my_data: { Args: never; Returns: Json }
      duel_detail: { Args: { p_duel: string }; Returns: Json }
      duel_rank: { Args: { p_duel: string; p_user: string }; Returns: number }
      expire_premiums: { Args: never; Returns: undefined }
      finish_duels: { Args: never; Returns: number }
      in_challenge_duel: {
        Args: { p_challenge: string; p_user: string }
        Returns: boolean
      }
      incoming_duel_count: { Args: never; Returns: number }
      invite_friend_to_league: {
        Args: { p_league: string; p_username: string }
        Returns: undefined
      }
      is_league_member: {
        Args: { p_league: string; p_user: string }
        Returns: boolean
      }
      join_league: { Args: { p_code: string }; Returns: string }
      leaderboard: {
        Args: {
          p_challenge?: string
          p_league?: string
          p_limit?: number
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period?: string
          p_scope: string
        }
        Returns: {
          avatar_path: string
          change: number
          games: number
          hidden: boolean
          is_me: boolean
          name: string
          rank: number
          score: number
          user_id: string
          username: string
        }[]
      }
      league_detail: { Args: { p_league: string }; Returns: Json }
      my_league_invites: {
        Args: never
        Returns: {
          invited_at: string
          inviter: string
          league_id: string
          members: number
          name: string
        }[]
      }
      accept_league_invite: { Args: { p_league: string }; Returns: string }
      decline_league_invite: { Args: { p_league: string }; Returns: undefined }
      league_invite_candidates: {
        Args: { p_league: string }
        Returns: {
          invited: boolean
          invited_at: string
          name: string
          username: string
        }[]
      }
      league_invite_code: { Args: { p_league: string }; Returns: string }
      league_invite_preview: { Args: { p_code: string }; Returns: Json }
      leave_league: { Args: { p_league: string }; Returns: undefined }
      min_app_version: { Args: { p_platform: string }; Returns: string }
      my_badges: {
        Args: never
        Returns: {
          board: string
          city: string
          period: string
          rank: number
        }[]
      }
      my_challenge_ranks: { Args: { p_challenge: string }; Returns: Json }
      my_duels: {
        Args: never
        Returns: {
          challenge_id: string
          ends_at: string
          finished_at: string
          from_name: string
          id: string
          my_attempts: number
          my_best: number
          my_rank: number
          participants: number
          state: string
          winner_name: string
          won: boolean
        }[]
      }
      my_friend_invite_code: { Args: never; Returns: string }
      my_friend_requests: {
        Args: never
        Returns: {
          city: string
          created_at: string
          direction: string
          name: string
          username: string
        }[]
      }
      my_friends: {
        Args: never
        Returns: {
          avatar_path: string
          city: string
          name: string
          since: string
          username: string
        }[]
      }
      my_leagues: {
        Args: never
        Returns: {
          id: string
          members: number
          my_rank: number
          name: string
          owned: boolean
          owner_name: string
        }[]
      }
      my_position: {
        Args: {
          p_challenge?: string
          p_league?: string
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period?: string
          p_scope: string
        }
        Returns: Json
      }
      new_invite_code: {
        Args: { p_league: string; p_user: string }
        Returns: string
      }
      notify: {
        Args: {
          p_body: string
          p_kind: string
          p_title: string
          p_url?: string
          p_user: string
        }
        Returns: undefined
      }
      pair_high: { Args: { a: string; b: string }; Returns: string }
      pair_low: { Args: { a: string; b: string }; Returns: string }
      player_name: {
        Args: { p: Database["public"]["Tables"]["profiles"]["Row"] }
        Returns: string
      }
      player_profile: { Args: { p_username: string }; Returns: Json }
      purge_deleted_accounts: { Args: never; Returns: undefined }
      rank_of: {
        Args: {
          p_challenge: string
          p_city: number
          p_league: string
          p_mode: Database["public"]["Enums"]["challenge_type"]
          p_period: string
          p_scope: string
          p_user: string
        }
        Returns: number
      }
      refresh_league_invite: { Args: { p_league: string }; Returns: string }
      register_push_token: {
        Args: { p_platform: string; p_token: string }
        Returns: undefined
      }
      relationship: { Args: { me: string; other: string }; Returns: string }
      remove_friendship: { Args: { p_username: string }; Returns: undefined }
      remove_league_member: {
        Args: { p_league: string; p_user: string }
        Returns: undefined
      }
      rename_league: {
        Args: { p_league: string; p_name: string }
        Returns: undefined
      }
      report_user: {
        Args: { p_reason: string; p_username: string }
        Returns: undefined
      }
      require_owner: { Args: { p_league: string }; Returns: string }
      resolve_friend_invite: { Args: { p_code: string }; Returns: string }
      respond_duel: {
        Args: { p_accept: boolean; p_duel: string }
        Returns: undefined
      }
      respond_friend_request: {
        Args: { p_accept: boolean; p_username: string }
        Returns: string
      }
      restore_my_account: { Args: never; Returns: undefined }
      rt_duel: { Args: { p_duel: string }; Returns: undefined }
      rt_league: { Args: { p_league: string }; Returns: undefined }
      rt_signal: {
        Args: { p_event: string; p_payload?: Json; p_user: string }
        Returns: undefined
      }
      score_shots: {
        Args: {
          c: Database["public"]["Tables"]["challenges"]["Row"]
          shots: Json
        }
        Returns: Record<string, unknown>
      }
      search_players: {
        Args: { p_query: string }
        Returns: {
          avatar_path: string
          city: string
          name: string
          relationship: string
          username: string
        }[]
      }
      season_start: { Args: never; Returns: string }
      send_friend_request: { Args: { p_username: string }; Returns: string }
      snapshot_ranks: { Args: never; Returns: undefined }
      start_attempt: {
        Args: { p_challenge: string; p_user: string }
        Returns: Json
      }
      submit_attempt: { Args: { p: Json; p_user: string }; Returns: Json }
      unregister_push_token: { Args: { p_token: string }; Returns: undefined }
      visible_user: { Args: { p_username: string }; Returns: string }
    }
    Enums: {
      attempt_status: "valid" | "under_review" | "rejected" | "practice"
      challenge_source: "CATALOG" | "CUSTOM"
      challenge_type: "CHALLENGE" | "ZAMANA_KARSI"
      difficulty: "KOLAY" | "ORTA" | "ZOR"
      profile_visibility: "public" | "private"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      attempt_status: ["valid", "under_review", "rejected", "practice"],
      challenge_source: ["CATALOG", "CUSTOM"],
      challenge_type: ["CHALLENGE", "ZAMANA_KARSI"],
      difficulty: ["KOLAY", "ORTA", "ZOR"],
      profile_visibility: ["public", "private"],
    },
  },
} as const
