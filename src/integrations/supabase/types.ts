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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          id: string
          m1: number
          m2: number
          m3: number
          name: string
          plan_id: string
          position: number
          responsible: string
          target: number
        }
        Insert: {
          id?: string
          m1?: number
          m2?: number
          m3?: number
          name: string
          plan_id: string
          position?: number
          responsible?: string
          target?: number
        }
        Update: {
          id?: string
          m1?: number
          m2?: number
          m3?: number
          name?: string
          plan_id?: string
          position?: number
          responsible?: string
          target?: number
        }
        Relationships: [
          {
            foreignKeyName: "activities_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          position: number
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          position?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      objectives: {
        Row: {
          baseline: number
          code: string
          created_at: string
          goal_id: string
          id: string
          kpi: string
          name: string
          position: number
          unit: string
        }
        Insert: {
          baseline?: number
          code: string
          created_at?: string
          goal_id: string
          id?: string
          kpi?: string
          name: string
          position?: number
          unit?: string
        }
        Update: {
          baseline?: number
          code?: string
          created_at?: string
          goal_id?: string
          id?: string
          kpi?: string
          name?: string
          position?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "objectives_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      org_units: {
        Row: {
          code: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["org_unit_kind"]
          name: string
          parent_id: string | null
          position: number
          updated_at: string
          wing: Database["public"]["Enums"]["wing"] | null
        }
        Insert: {
          code?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["org_unit_kind"]
          name: string
          parent_id?: string | null
          position?: number
          updated_at?: string
          wing?: Database["public"]["Enums"]["wing"] | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["org_unit_kind"]
          name?: string
          parent_id?: string | null
          position?: number
          updated_at?: string
          wing?: Database["public"]["Enums"]["wing"] | null
        }
        Relationships: [
          {
            foreignKeyName: "org_units_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "org_units"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_comments: {
        Row: {
          author_id: string | null
          author_name: string
          created_at: string
          id: string
          plan_id: string
          text: string
        }
        Insert: {
          author_id?: string | null
          author_name: string
          created_at?: string
          id?: string
          plan_id: string
          text: string
        }
        Update: {
          author_id?: string | null
          author_name?: string
          created_at?: string
          id?: string
          plan_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_comments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          annual_target: number
          created_at: string
          fiscal_year: string
          goal_id: string | null
          id: string
          objective_id: string | null
          quarter: string
          status: string
          submitted_at: string | null
          unit_name: string
          updated_at: string
          user_id: string
          wing: Database["public"]["Enums"]["wing"]
        }
        Insert: {
          annual_target?: number
          created_at?: string
          fiscal_year: string
          goal_id?: string | null
          id?: string
          objective_id?: string | null
          quarter: string
          status?: string
          submitted_at?: string | null
          unit_name: string
          updated_at?: string
          user_id: string
          wing: Database["public"]["Enums"]["wing"]
        }
        Update: {
          annual_target?: number
          created_at?: string
          fiscal_year?: string
          goal_id?: string | null
          id?: string
          objective_id?: string | null
          quarter?: string
          status?: string
          submitted_at?: string | null
          unit_name?: string
          updated_at?: string
          user_id?: string
          wing?: Database["public"]["Enums"]["wing"]
        }
        Relationships: [
          {
            foreignKeyName: "plans_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plans_objective_id_fkey"
            columns: ["objective_id"]
            isOneToOne: false
            referencedRelation: "objectives"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar: string
          created_at: string
          id: string
          name: string
          unit: string
          updated_at: string
          wing: Database["public"]["Enums"]["wing"] | null
        }
        Insert: {
          avatar?: string
          created_at?: string
          id: string
          name: string
          unit?: string
          updated_at?: string
          wing?: Database["public"]["Enums"]["wing"] | null
        }
        Update: {
          avatar?: string
          created_at?: string
          id?: string
          name?: string
          unit?: string
          updated_at?: string
          wing?: Database["public"]["Enums"]["wing"] | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "system_admin"
        | "dept_head"
        | "college_dean"
        | "academic_vp"
        | "admin_unit"
        | "central_dean"
        | "admin_vp"
        | "research_unit"
        | "research_director"
        | "research_vp"
        | "strategic_exec"
      org_unit_kind: "college" | "department" | "unit" | "office" | "other"
      wing: "academic" | "admin" | "research"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: [
        "system_admin",
        "dept_head",
        "college_dean",
        "academic_vp",
        "admin_unit",
        "central_dean",
        "admin_vp",
        "research_unit",
        "research_director",
        "research_vp",
        "strategic_exec",
      ],
      org_unit_kind: ["college", "department", "unit", "office", "other"],
      wing: ["academic", "admin", "research"],
    },
  },
} as const
