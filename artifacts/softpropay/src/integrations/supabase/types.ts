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
      ai_post_autopilot: {
        Row: {
          enabled: boolean
          id: number
          last_result: string | null
          last_run_at: string | null
          locked_until: string | null
          paused_reason: string | null
          updated_at: string
        }
        Insert: {
          enabled?: boolean
          id?: number
          last_result?: string | null
          last_run_at?: string | null
          locked_until?: string | null
          paused_reason?: string | null
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          id?: number
          last_result?: string | null
          last_run_at?: string | null
          locked_until?: string | null
          paused_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_type: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          expires_at: string | null
          id: string
          max_uses: number | null
          min_order: number | null
          used_count: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          min_order?: number | null
          used_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_type?: Database["public"]["Enums"]["discount_type"]
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          min_order?: number | null
          used_count?: number
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          duration: string | null
          id: string
          order_id: string
          package_id: string | null
          package_name: string | null
          product_id: string | null
          quantity: number
          snapshot: Json | null
          title: string
          unit_price: number
        }
        Insert: {
          created_at?: string
          duration?: string | null
          id?: string
          order_id: string
          package_id?: string | null
          package_name?: string | null
          product_id?: string | null
          quantity?: number
          snapshot?: Json | null
          title: string
          unit_price: number
        }
        Update: {
          created_at?: string
          duration?: string | null
          id?: string
          order_id?: string
          package_id?: string | null
          package_name?: string | null
          product_id?: string | null
          quantity?: number
          snapshot?: Json | null
          title?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "product_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_note: string | null
          created_at: string
          customer_name: string
          delivery_method: string
          email: string | null
          id: string
          note: string | null
          order_reference: string
          payment_method: string | null
          phone: string
          preferred_contact: string
          status: Database["public"]["Enums"]["order_status"]
          total_amount: number
          txn_id: string | null
          updated_at: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          customer_name: string
          delivery_method?: string
          email?: string | null
          id?: string
          note?: string | null
          order_reference: string
          payment_method?: string | null
          phone: string
          preferred_contact?: string
          status?: Database["public"]["Enums"]["order_status"]
          total_amount?: number
          txn_id?: string | null
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          customer_name?: string
          delivery_method?: string
          email?: string | null
          id?: string
          note?: string | null
          order_reference?: string
          payment_method?: string | null
          phone?: string
          preferred_contact?: string
          status?: Database["public"]["Enums"]["order_status"]
          total_amount?: number
          txn_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          account_holder: string
          account_type: string
          active: boolean
          color: string | null
          created_at: string
          id: string
          instructions: string[] | null
          name: string
          number: string
          sort_order: number
          type: string
          updated_at: string
        }
        Insert: {
          account_holder?: string
          account_type?: string
          active?: boolean
          color?: string | null
          created_at?: string
          id?: string
          instructions?: string[] | null
          name: string
          number: string
          sort_order?: number
          type: string
          updated_at?: string
        }
        Update: {
          account_holder?: string
          account_type?: string
          active?: boolean
          color?: string | null
          created_at?: string
          id?: string
          instructions?: string[] | null
          name?: string
          number?: string
          sort_order?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          author: string
          body: string
          cover_url: string | null
          created_at: string
          direct_answer: string
          faqs: Json
          id: string
          meta_description: string
          published_at: string | null
          question: string
          related_product_ids: string[]
          slug: string
          source: string
          status: string
          title: string
          topic: string
          updated_at: string
        }
        Insert: {
          author?: string
          body?: string
          cover_url?: string | null
          created_at?: string
          direct_answer?: string
          faqs?: Json
          id?: string
          meta_description?: string
          published_at?: string | null
          question?: string
          related_product_ids?: string[]
          slug: string
          source?: string
          status?: string
          title: string
          topic?: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string
          cover_url?: string | null
          created_at?: string
          direct_answer?: string
          faqs?: Json
          id?: string
          meta_description?: string
          published_at?: string | null
          question?: string
          related_product_ids?: string[]
          slug?: string
          source?: string
          status?: string
          title?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_packages: {
        Row: {
          account_type: string | null
          created_at: string
          description: string | null
          duration: string
          id: string
          name: string
          original_price: number | null
          price: number
          product_id: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          account_type?: string | null
          created_at?: string
          description?: string | null
          duration: string
          id?: string
          name: string
          original_price?: number | null
          price: number
          product_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          account_type?: string | null
          created_at?: string
          description?: string | null
          duration?: string
          id?: string
          name?: string
          original_price?: number | null
          price?: number
          product_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_packages_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          activation_steps: string[] | null
          active: boolean
          availability: Database["public"]["Enums"]["availability_status"]
          badge: string | null
          brand: string
          category_id: string | null
          created_at: string
          currency: string
          delivery_method: string[] | null
          delivery_time: string | null
          description: string | null
          features: string[] | null
          id: string
          is_best_seller: boolean
          is_featured: boolean
          is_instant_delivery: boolean
          is_verified: boolean
          license_type: string | null
          logo_url: string | null
          original_price: number | null
          rating: number
          refund_policy: string | null
          region: string | null
          replacement_policy: string | null
          requirements: string[] | null
          restrictions: string[] | null
          review_count: number
          short_description: string | null
          slug: string
          starting_price: number
          supported_devices: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          activation_steps?: string[] | null
          active?: boolean
          availability?: Database["public"]["Enums"]["availability_status"]
          badge?: string | null
          brand?: string
          category_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string[] | null
          delivery_time?: string | null
          description?: string | null
          features?: string[] | null
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_instant_delivery?: boolean
          is_verified?: boolean
          license_type?: string | null
          logo_url?: string | null
          original_price?: number | null
          rating?: number
          refund_policy?: string | null
          region?: string | null
          replacement_policy?: string | null
          requirements?: string[] | null
          restrictions?: string[] | null
          review_count?: number
          short_description?: string | null
          slug: string
          starting_price?: number
          supported_devices?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          activation_steps?: string[] | null
          active?: boolean
          availability?: Database["public"]["Enums"]["availability_status"]
          badge?: string | null
          brand?: string
          category_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string[] | null
          delivery_time?: string | null
          description?: string | null
          features?: string[] | null
          id?: string
          is_best_seller?: boolean
          is_featured?: boolean
          is_instant_delivery?: boolean
          is_verified?: boolean
          license_type?: string | null
          logo_url?: string | null
          original_price?: number | null
          rating?: number
          refund_policy?: string | null
          region?: string | null
          replacement_policy?: string | null
          requirements?: string[] | null
          restrictions?: string[] | null
          review_count?: number
          short_description?: string | null
          slug?: string
          starting_price?: number
          supported_devices?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          announcement: string | null
          facebook_url: string | null
          hero_headline: string | null
          hero_subheadline: string | null
          id: number
          instagram_url: string | null
          site_name: string
          support_email: string | null
          support_phone: string | null
          tagline: string | null
          telegram_username: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        Insert: {
          announcement?: string | null
          facebook_url?: string | null
          hero_headline?: string | null
          hero_subheadline?: string | null
          id?: number
          instagram_url?: string | null
          site_name?: string
          support_email?: string | null
          support_phone?: string | null
          tagline?: string | null
          telegram_username?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          announcement?: string | null
          facebook_url?: string | null
          hero_headline?: string | null
          hero_subheadline?: string | null
          id?: number
          instagram_url?: string | null
          site_name?: string
          support_email?: string | null
          support_phone?: string | null
          tagline?: string | null
          telegram_username?: string | null
          updated_at?: string
          whatsapp_number?: string | null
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
      admin_count: { Args: never; Returns: number }
      claim_first_admin: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      place_order: {
        Args: {
          p_customer_name: string
          p_delivery_method: string
          p_email: string
          p_items: Json
          p_note: string
          p_payment_method: string
          p_phone: string
          p_preferred_contact: string
          p_txn_id: string
        }
        Returns: {
          id: string
          order_reference: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      availability_status: "in_stock" | "limited" | "out_of_stock"
      discount_type: "percent" | "fixed"
      order_status: "pending" | "paid" | "delivered" | "cancelled"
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
      app_role: ["admin", "user"],
      availability_status: ["in_stock", "limited", "out_of_stock"],
      discount_type: ["percent", "fixed"],
      order_status: ["pending", "paid", "delivered", "cancelled"],
    },
  },
} as const
