// Supabase tarafından üretildi (MCP generate_typescript_types, proje: Basketbol). Elle düzenleme.
// Yeniden üretmek için: npx supabase gen types typescript --project-id woljkbvrkcihpqbsjhhn > src/lib/database.types.ts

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
        Relationships: [
        ]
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
      check_username: {
        Args: { candidate: string }
        Returns: {
          available: boolean
          suggestions: string[]
        }[]
      }
      close_previous_season: { Args: never; Returns: undefined }
      close_season: { Args: { p_period: string }; Returns: undefined }
      create_league: { Args: { p_name: string }; Returns: Json }
      current_period: { Args: never; Returns: string }
      delete_league: { Args: { p_league: string }; Returns: undefined }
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
        }[]
      }
      league_detail: { Args: { p_league: string }; Returns: Json }
      league_invite_code: { Args: { p_league: string }; Returns: string }
      league_invite_preview: { Args: { p_code: string }; Returns: Json }
      leave_league: { Args: { p_league: string }; Returns: undefined }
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
      player_name: {
        Args: { p: Database["public"]["Tables"]["profiles"]["Row"] }
        Returns: string
      }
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
      remove_league_member: {
        Args: { p_league: string; p_user: string }
        Returns: undefined
      }
      rename_league: {
        Args: { p_league: string; p_name: string }
        Returns: undefined
      }
      require_owner: { Args: { p_league: string }; Returns: string }
      score_shots: {
        Args: {
          c: Database["public"]["Tables"]["challenges"]["Row"]
          shots: Json
        }
        Returns: Record<string, unknown>
      }
      season_start: { Args: never; Returns: string }
      snapshot_ranks: { Args: never; Returns: undefined }
      start_attempt: {
        Args: { p_challenge: string; p_user: string }
        Returns: Json
      }
      submit_attempt: { Args: { p: Json; p_user: string }; Returns: Json }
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
