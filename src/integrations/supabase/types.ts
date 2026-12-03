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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      wedding_events: {
        Row: {
          created_at: string
          description: string | null
          event_date: string | null
          event_name: string
          event_time: string | null
          id: string
          position: number
          submission_id: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_name: string
          event_time?: string | null
          id?: string
          position?: number
          submission_id: string
          venue?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_name?: string
          event_time?: string | null
          id?: string
          position?: number
          submission_id?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wedding_events_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "wedding_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_submissions: {
        Row: {
          additional_info: string | null
          base_price: number
          bride_father: string | null
          bride_mother: string | null
          bride_name: string
          bride_nickname: string | null
          ceremony_description: string | null
          contact_email: string | null
          contact_name: string
          contact_phone: string
          couple_photo_path: string | null
          created_at: string
          family_tree: boolean
          family_tree_notes: string | null
          gallery: boolean
          gallery_photo_paths: string[]
          grandparents: string | null
          groom_father: string | null
          groom_mother: string | null
          groom_name: string
          groom_nickname: string | null
          id: string
          love_story: string | null
          maps_link: string | null
          total_price: number
          venue_address: string
          venue_name: string
          wedding_date: string
          wedding_time: string
        }
        ComputedFields: never
        Insert: {
          additional_info?: string | null
          base_price?: number
          bride_father?: string | null
          bride_mother?: string | null
          bride_name: string
          bride_nickname?: string | null
          ceremony_description?: string | null
          contact_email?: string | null
          contact_name: string
          contact_phone: string
          couple_photo_path?: string | null
          created_at?: string
          family_tree?: boolean
          family_tree_notes?: string | null
          gallery?: boolean
          gallery_photo_paths?: string[]
          grandparents?: string | null
          groom_father?: string | null
          groom_mother?: string | null
          groom_name: string
          groom_nickname?: string | null
          id?: string
          love_story?: string | null
          maps_link?: string | null
          total_price?: number
          venue_address: string
          venue_name: string
          wedding_date: string
          wedding_time: string
        }
        Update: {
          additional_info?: string | null
          base_price?: number
          bride_father?: string | null
          bride_mother?: string | null
          bride_name?: string
          bride_nickname?: string | null
          ceremony_description?: string | null
          contact_email?: string | null
          contact_name?: string
          contact_phone?: string
          couple_photo_path?: string | null
          created_at?: string
          family_tree?: boolean
          family_tree_notes?: string | null
          gallery?: boolean
          gallery_photo_paths?: string[]
          grandparents?: string | null
          groom_father?: string | null
          groom_mother?: string | null
          groom_name?: string
          groom_nickname?: string | null
          id?: string
          love_story?: string | null
          maps_link?: string | null
          total_price?: number
          venue_address?: string
          venue_name?: string
          wedding_date?: string
          wedding_time?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
