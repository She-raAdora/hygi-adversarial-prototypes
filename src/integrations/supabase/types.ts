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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      backlink_alert_settings: {
        Row: {
          abuse_enabled: boolean
          abuse_threshold: number
          created_at: string
          enabled: boolean
          id: string
          threshold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          abuse_enabled?: boolean
          abuse_threshold?: number
          created_at?: string
          enabled?: boolean
          id?: string
          threshold?: number
          updated_at?: string
        }
        Update: {
          abuse_enabled?: boolean
          abuse_threshold?: number
          created_at?: string
          enabled?: boolean
          id?: string
          threshold?: number
          updated_at?: string
        }
        Relationships: []
      }
      backlink_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          category: string
          created_at: string
          id: string
          kind: string
          level: string
          reasons: string[]
          score: number
          snapshot_id: string | null
          target: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          category?: string
          created_at?: string
          id?: string
          kind: string
          level: string
          reasons?: string[]
          score: number
          snapshot_id?: string | null
          target: string
          updated_at?: string
          value: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          category?: string
          created_at?: string
          id?: string
          kind?: string
          level?: string
          reasons?: string[]
          score?: number
          snapshot_id?: string | null
          target?: string
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "backlink_alerts_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "backlink_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      backlink_snapshots: {
        Row: {
          anchors: NonNullable<Json>
          authority_score: number | null
          captured_at: string
          domains: NonNullable<Json>
          follow_links: number | null
          id: string
          lost_domains: NonNullable<Json>
          new_domains: NonNullable<Json>
          nofollow_links: number | null
          referring_domains: number | null
          referring_ips: number | null
          target: string
          total_backlinks: number | null
          trust_score: number | null
        }
        ComputedFields: never
        Insert: {
          anchors?: NonNullable<Json>
          authority_score?: number | null
          captured_at?: string
          domains?: NonNullable<Json>
          follow_links?: number | null
          id?: string
          lost_domains?: NonNullable<Json>
          new_domains?: NonNullable<Json>
          nofollow_links?: number | null
          referring_domains?: number | null
          referring_ips?: number | null
          target: string
          total_backlinks?: number | null
          trust_score?: number | null
        }
        Update: {
          anchors?: NonNullable<Json>
          authority_score?: number | null
          captured_at?: string
          domains?: NonNullable<Json>
          follow_links?: number | null
          id?: string
          lost_domains?: NonNullable<Json>
          new_domains?: NonNullable<Json>
          nofollow_links?: number | null
          referring_domains?: number | null
          referring_ips?: number | null
          target?: string
          total_backlinks?: number | null
          trust_score?: number | null
        }
        Relationships: []
      }
      backlink_trusted_entries: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          note: string | null
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          note?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          note?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      contact_requests: {
        Row: {
          captcha_verified: boolean
          created_at: string
          email: string
          id: string
          kind: string
          message: string
        }
        ComputedFields: never
        Insert: {
          captcha_verified?: boolean
          created_at?: string
          email: string
          id?: string
          kind: string
          message: string
        }
        Update: {
          captcha_verified?: boolean
          created_at?: string
          email?: string
          id?: string
          kind?: string
          message?: string
        }
        Relationships: []
      }
      disavow_domain_statuses: {
        Row: {
          domain: string
          id: string
          status: string
          threat_category: string | null
          updated_at: string
          updated_by: string | null
          upload_id: string
        }
        ComputedFields: never
        Insert: {
          domain: string
          id?: string
          status?: string
          threat_category?: string | null
          updated_at?: string
          updated_by?: string | null
          upload_id: string
        }
        Update: {
          domain?: string
          id?: string
          status?: string
          threat_category?: string | null
          updated_at?: string
          updated_by?: string | null
          upload_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disavow_domain_statuses_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "disavow_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      disavow_uploads: {
        Row: {
          created_by: string
          domains: string[]
          domains_accepted: number
          domains_selected: number
          id: string
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          created_by?: string
          domains?: string[]
          domains_accepted: number
          domains_selected: number
          id?: string
          uploaded_at?: string
        }
        Update: {
          created_by?: string
          domains?: string[]
          domains_accepted?: number
          domains_selected?: number
          id?: string
          uploaded_at?: string
        }
        Relationships: []
      }
      email_preferences: {
        Row: {
          admin_role_emails: boolean
          created_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_role_emails?: boolean
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_role_emails?: boolean
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learner_progress: {
        Row: {
          badges: NonNullable<Json>
          created_at: string
          extras: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badges?: NonNullable<Json>
          created_at?: string
          extras?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          badges?: NonNullable<Json>
          created_at?: string
          extras?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_metric_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          landing_path: string | null
          lesson_id: string | null
          lesson_title: string | null
          question: string | null
          question_index: number | null
          referrer_domain: string | null
          share_format: string | null
          term: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          landing_path?: string | null
          lesson_id?: string | null
          lesson_title?: string | null
          question?: string | null
          question_index?: number | null
          referrer_domain?: string | null
          share_format?: string | null
          term?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          landing_path?: string | null
          lesson_id?: string | null
          lesson_title?: string | null
          question?: string | null
          question_index?: number | null
          referrer_domain?: string | null
          share_format?: string | null
          term?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      pathway_credentials: {
        Row: {
          completed_at: string
          created_at: string
          credential_id: string
          id: string
          pathway_id: string
          renew_by: string
          score: number
        }
        ComputedFields: never
        Insert: {
          completed_at: string
          created_at?: string
          credential_id: string
          id?: string
          pathway_id: string
          renew_by: string
          score: number
        }
        Update: {
          completed_at?: string
          created_at?: string
          credential_id?: string
          id?: string
          pathway_id?: string
          renew_by?: string
          score?: number
        }
        Relationships: []
      }
      pitch_material_downloads: {
        Row: {
          admin_email: string | null
          admin_user_id: string
          downloaded_at: string
          file_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          admin_email?: string | null
          admin_user_id: string
          downloaded_at?: string
          file_name: string
          id?: string
        }
        Update: {
          admin_email?: string | null
          admin_user_id?: string
          downloaded_at?: string
          file_name?: string
          id?: string
        }
        Relationships: []
      }
      seo_scan_runs: {
        Row: {
          base_url: string
          checks: NonNullable<Json>
          created_at: string
          failing_count: number
          id: string
          passing_count: number
          ran_at: string
          regressions: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          base_url: string
          checks?: NonNullable<Json>
          created_at?: string
          failing_count?: number
          id?: string
          passing_count?: number
          ran_at?: string
          regressions?: NonNullable<Json>
          status: string
        }
        Update: {
          base_url?: string
          checks?: NonNullable<Json>
          created_at?: string
          failing_count?: number
          id?: string
          passing_count?: number
          ran_at?: string
          regressions?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
      spam_link_entries: {
        Row: {
          created_at: string
          created_by: string
          duplicate_flag: boolean
          id: string
          link: string
          normalized_link: string
          status: string
          threat_category: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          duplicate_flag?: boolean
          id?: string
          link: string
          normalized_link: string
          status?: string
          threat_category?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          duplicate_flag?: boolean
          id?: string
          link?: string
          normalized_link?: string
          status?: string
          threat_category?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_first_admin_seat: { Args: { _user_id: string }; Returns: boolean }
      contact_request_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          last_7_days: number
          total: number
        }[]
      }
      current_session_is_verified: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      current_user_has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
