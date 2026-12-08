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
      event_bookings: {
        Row: {
          add_ons: Json
          created_at: string
          id: string
          qr_payload: string
          selected_seats: string[]
          slot_id: string
          status: Database["public"]["Enums"]["event_booking_status"]
          total_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          add_ons?: Json
          created_at?: string
          id?: string
          qr_payload: string
          selected_seats: string[]
          slot_id: string
          status?: Database["public"]["Enums"]["event_booking_status"]
          total_amount: number
          updated_at?: string
          user_id: string
        }
        Update: {
          add_ons?: Json
          created_at?: string
          id?: string
          qr_payload?: string
          selected_seats?: string[]
          slot_id?: string
          status?: Database["public"]["Enums"]["event_booking_status"]
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_bookings_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "slots"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          base_price: number
          city: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          event_date: string
          id: string
          school_id: string
          title: string
          type: Database["public"]["Enums"]["event_type"]
          updated_at: string
        }
        Insert: {
          base_price?: number
          city?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          event_date: string
          id?: string
          school_id: string
          title: string
          type: Database["public"]["Enums"]["event_type"]
          updated_at?: string
        }
        Update: {
          base_price?: number
          city?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          event_date?: string
          id?: string
          school_id?: string
          title?: string
          type?: Database["public"]["Enums"]["event_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          branch_location: string | null
          breakdown: Json | null
          created_at: string
          grade: string
          id: string
          payment_method: string | null
          plan_months: number
          school_id: string | null
          school_name: string
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          branch_location?: string | null
          breakdown?: Json | null
          created_at?: string
          grade: string
          id?: string
          payment_method?: string | null
          plan_months?: number
          school_id?: string | null
          school_name: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          branch_location?: string | null
          breakdown?: Json | null
          created_at?: string
          grade?: string
          id?: string
          payment_method?: string | null
          plan_months?: number
          school_id?: string | null
          school_name?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      school_media: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          media_type: string
          school_id: string
          sort_order: number
          url: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          media_type: string
          school_id: string
          sort_order?: number
          url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          media_type?: string
          school_id?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_media_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          academic_fee: number
          admissions_status: string
          available_seats: number
          branch_location: string
          created_at: string
          description: string | null
          external_id: string
          extracurricular_fee: number
          grades_offered: string
          hero_image_url: string | null
          id: string
          name: string
          rating: number
          sports_fee: number
          syllabus_type: string
          total_fee: number
          transport_fee: number
          trip_fee: number
          updated_at: string
          video_url: string | null
        }
        Insert: {
          academic_fee?: number
          admissions_status: string
          available_seats?: number
          branch_location: string
          created_at?: string
          description?: string | null
          external_id: string
          extracurricular_fee?: number
          grades_offered: string
          hero_image_url?: string | null
          id?: string
          name: string
          rating?: number
          sports_fee?: number
          syllabus_type: string
          total_fee?: number
          transport_fee?: number
          trip_fee?: number
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          academic_fee?: number
          admissions_status?: string
          available_seats?: number
          branch_location?: string
          created_at?: string
          description?: string | null
          external_id?: string
          extracurricular_fee?: number
          grades_offered?: string
          hero_image_url?: string | null
          id?: string
          name?: string
          rating?: number
          sports_fee?: number
          syllabus_type?: string
          total_fee?: number
          transport_fee?: number
          trip_fee?: number
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      slots: {
        Row: {
          booked_seats: string[]
          created_at: string
          event_id: string
          id: string
          layout: Json
          start_time: string
          total_capacity: number
          updated_at: string
        }
        Insert: {
          booked_seats?: string[]
          created_at?: string
          event_id: string
          id?: string
          layout?: Json
          start_time: string
          total_capacity: number
          updated_at?: string
        }
        Update: {
          booked_seats?: string[]
          created_at?: string
          event_id?: string
          id?: string
          layout?: Json
          start_time?: string
          total_capacity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "slots_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      reserve_seats: {
        Args: {
          _add_ons: Json
          _amount: number
          _seats: string[]
          _slot_id: string
        }
        Returns: {
          booking_id: string
          qr_payload: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "parent"
      event_booking_status: "pending" | "confirmed" | "cancelled"
      event_type: "open_house" | "exam" | "tour"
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
      app_role: ["admin", "parent"],
      event_booking_status: ["pending", "confirmed", "cancelled"],
      event_type: ["open_house", "exam", "tour"],
    },
  },
} as const
