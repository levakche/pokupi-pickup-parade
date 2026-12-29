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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      customer_addresses: {
        Row: {
          address: string
          building_type: string
          city: string
          created_at: string
          door: string
          floor: string
          id: string
          label: string
          latitude: number | null
          located_at: string | null
          longitude: number | null
          notes: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          building_type?: string
          city: string
          created_at?: string
          door?: string
          floor?: string
          id?: string
          label?: string
          latitude?: number | null
          located_at?: string | null
          longitude?: number | null
          notes?: string
          user_id: string
        }
        Update: {
          address?: string
          building_type?: string
          city?: string
          created_at?: string
          door?: string
          floor?: string
          id?: string
          label?: string
          latitude?: number | null
          located_at?: string | null
          longitude?: number | null
          notes?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_orders: {
        Row: {
          code: string
          created_at: string
          delivery_address: string | null
          delivery_cents: number
          id: string
          is_demo: boolean
          items: NonNullable<Json>
          mode: string
          note: string | null
          payment_label: string
          payment_session_id: string | null
          restaurant_address: string
          restaurant_id: string
          restaurant_name: string
          status: string
          subtotal_cents: number
          total_cents: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          delivery_address?: string | null
          delivery_cents?: number
          id?: string
          is_demo?: boolean
          items: NonNullable<Json>
          mode: string
          note?: string | null
          payment_label: string
          payment_session_id?: string | null
          restaurant_address: string
          restaurant_id: string
          restaurant_name: string
          status?: string
          subtotal_cents: number
          total_cents: number
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          delivery_address?: string | null
          delivery_cents?: number
          id?: string
          is_demo?: boolean
          items?: NonNullable<Json>
          mode?: string
          note?: string | null
          payment_label?: string
          payment_session_id?: string | null
          restaurant_address?: string
          restaurant_id?: string
          restaurant_name?: string
          status?: string
          subtotal_cents?: number
          total_cents?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_catalog_options: {
        Row: {
          active: boolean
          id: string
          kind: string
          name: string
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          kind: string
          name: string
          parent_id?: string | null
        }
        Update: {
          active?: boolean
          id?: string
          kind?: string
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "merchant_catalog_options_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "merchant_catalog_options"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_applications: {
        Row: {
          company_iban: string
          company_oib: string
          contact_email: string | null
          created_at: string
          headquarters_address: string
          id: string
          monthly_orders: number
          owner_name: string
          restaurant_name: string
        }
        ComputedFields: never
        Insert: {
          company_iban: string
          company_oib: string
          contact_email?: string | null
          created_at?: string
          headquarters_address: string
          id?: string
          monthly_orders: number
          owner_name: string
          restaurant_name: string
        }
        Update: {
          company_iban?: string
          company_oib?: string
          contact_email?: string | null
          created_at?: string
          headquarters_address?: string
          id?: string
          monthly_orders?: number
          owner_name?: string
          restaurant_name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          active_address_id: string | null
          app_appearance: string
          app_language: string
          display_name: string
          id: string
          saved_address: string | null
          saved_city: string | null
        }
        ComputedFields: never
        Insert: {
          active_address_id?: string | null
          app_appearance?: string
          app_language?: string
          display_name?: string
          id: string
          saved_address?: string | null
          saved_city?: string | null
        }
        Update: {
          active_address_id?: string | null
          app_appearance?: string
          app_language?: string
          display_name?: string
          id?: string
          saved_address?: string | null
          saved_city?: string | null
        }
        Relationships: []
      }
      restaurant_catalog_selections: {
        Row: {
          option_id: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          option_id: string
          restaurant_id: string
        }
        Update: {
          option_id?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_catalog_selections_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "merchant_catalog_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurant_catalog_selections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_payouts: {
        Row: {
          gross_cents: number
          id: string
          orders: number
          paid_at: string | null
          period_end: string
          period_start: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          gross_cents?: number
          id?: string
          orders?: number
          paid_at?: string | null
          period_end: string
          period_start: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          gross_cents?: number
          id?: string
          orders?: number
          paid_at?: string | null
          period_end?: string
          period_start?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_payouts_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string
          business_oib: string
          contact_email: string | null
          cover_path: string
          created_at: string
          cuisine: string
          delivery_available: boolean
          description: string
          holiday_hours: NonNullable<Json>
          id: string
          is_frozen: boolean
          latitude: number | null
          legal_name: string
          logo_path: string
          longitude: number | null
          max_orders_per_slot: number
          minimum_order_cents: number
          name: string
          opening_hours: NonNullable<Json>
          owner_user_id: string | null
          phone: string
          pickup_available: boolean
          postal_code: string
          preparation_minutes: number
          profile_ready: boolean
          street_address: string
          temporarily_closed: boolean
          website: string
        }
        ComputedFields: never
        Insert: {
          address: string
          business_oib?: string
          contact_email?: string | null
          cover_path?: string
          created_at?: string
          cuisine?: string
          delivery_available?: boolean
          description?: string
          holiday_hours?: NonNullable<Json>
          id?: string
          is_frozen?: boolean
          latitude?: number | null
          legal_name?: string
          logo_path?: string
          longitude?: number | null
          max_orders_per_slot?: number
          minimum_order_cents?: number
          name: string
          opening_hours?: NonNullable<Json>
          owner_user_id?: string | null
          phone?: string
          pickup_available?: boolean
          postal_code?: string
          preparation_minutes?: number
          profile_ready?: boolean
          street_address?: string
          temporarily_closed?: boolean
          website?: string
        }
        Update: {
          address?: string
          business_oib?: string
          contact_email?: string | null
          cover_path?: string
          created_at?: string
          cuisine?: string
          delivery_available?: boolean
          description?: string
          holiday_hours?: NonNullable<Json>
          id?: string
          is_frozen?: boolean
          latitude?: number | null
          legal_name?: string
          logo_path?: string
          longitude?: number | null
          max_orders_per_slot?: number
          minimum_order_cents?: number
          name?: string
          opening_hours?: NonNullable<Json>
          owner_user_id?: string | null
          phone?: string
          pickup_available?: boolean
          postal_code?: string
          preparation_minutes?: number
          profile_ready?: boolean
          street_address?: string
          temporarily_closed?: boolean
          website?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      admin_list_restaurants: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          cuisine: string
          id: string
          is_frozen: boolean
          name: string
        }[]
      }
      admin_period_orders: {
        Args: {
          p_period_end: string
          p_period_start: string
          p_restaurant_id: string
        }
        Returns: {
          code: string
          subtotal_cents: number
        }[]
      }
      admin_restaurants: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          contact_email: string
          cuisine: string
          id: string
          is_frozen: boolean
          name: string
        }[]
      }
      city_high_demand: { Args: { p_city: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      public_frozen_restaurant_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
        }[]
      }
      public_merchant_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          cover_path: string
          cuisine: string
          delivery_available: boolean
          description: string
          holiday_hours: Json
          id: string
          logo_path: string
          minimum_order_cents: number
          name: string
          opening_hours: Json
          pickup_available: boolean
          preparation_minutes: number
          profile_ready: boolean
          selections: Json
          temporarily_closed: boolean
        }[]
      }
      save_address_details: {
        Args: { p_data: Json; p_id: string }
        Returns: {
          address: string
          building_type: string
          city: string
          created_at: string
          door: string
          floor: string
          id: string
          label: string
          latitude: number | null
          located_at: string | null
          longitude: number | null
          notes: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "customer_addresses"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      save_merchant_profile: {
        Args: { p_data: Json; p_option_ids: string[]; p_restaurant_id: string }
        Returns: undefined
      }
      select_saved_address: {
        Args: { p_id: string }
        Returns: {
          address: string
          building_type: string
          city: string
          created_at: string
          door: string
          floor: string
          id: string
          label: string
          latitude: number | null
          located_at: string | null
          longitude: number | null
          notes: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "customer_addresses"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "restaurant" | "customer"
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
      app_role: ["admin", "restaurant", "customer"],
    },
  },
} as const
