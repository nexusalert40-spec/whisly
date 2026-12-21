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
      app_controls: {
        Row: {
          credits_enabled: boolean
          gifts_enabled: boolean
          id: boolean
          updated_at: string
          upgrades_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          credits_enabled?: boolean
          gifts_enabled?: boolean
          id?: boolean
          updated_at?: string
          upgrades_enabled?: boolean
        }
        Update: {
          credits_enabled?: boolean
          gifts_enabled?: boolean
          id?: boolean
          updated_at?: string
          upgrades_enabled?: boolean
        }
        Relationships: []
      }
      credit_transfers: {
        Row: {
          amount: number
          created_at: string
          id: string
          recipient_id: string
          sender_id: string
          story_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          recipient_id: string
          sender_id: string
          story_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          recipient_id?: string
          sender_id?: string
          story_id?: string | null
        }
        Relationships: []
      }
      crypto_payments: {
        Row: {
          created_at: string
          credits: number | null
          id: string
          network: string
          pack_id: string
          reviewed_at: string | null
          status: string
          tx_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number | null
          id?: string
          network: string
          pack_id: string
          reviewed_at?: string | null
          status?: string
          tx_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number | null
          id?: string
          network?: string
          pack_id?: string
          reviewed_at?: string | null
          status?: string
          tx_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      crypto_upgrade_payments: {
        Row: {
          created_at: string
          days: number | null
          id: string
          network: string
          plan_id: string
          reviewed_at: string | null
          status: string
          tx_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number | null
          id?: string
          network: string
          plan_id: string
          reviewed_at?: string | null
          status?: string
          tx_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          days?: number | null
          id?: string
          network?: string
          plan_id?: string
          reviewed_at?: string | null
          status?: string
          tx_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      featured_story_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          story_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          story_key: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          story_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_story_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_story_likes: {
        Row: {
          created_at: string
          story_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_story_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          followed_id: string
          follower_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          followed_id: string
          follower_id: string
        }
        Update: {
          created_at?: string
          followed_id?: string
          follower_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_followed_id_fkey"
            columns: ["followed_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      likes: {
        Row: {
          created_at: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      member_bans: {
        Row: {
          banned_by: string | null
          created_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_by?: string | null
          created_at?: string
          reason?: string
          user_id: string
        }
        Update: {
          banned_by?: string | null
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          amount: number | null
          created_at: string
          id: string
          kind: string
          read: boolean
          story_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          amount?: number | null
          created_at?: string
          id?: string
          kind: string
          read?: boolean
          story_id?: string | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          amount?: number | null
          created_at?: string
          id?: string
          kind?: string
          read?: boolean
          story_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          credits: number | null
          currency: string
          id: string
          kind: string
          paypal_order_id: string
          plan_id: string | null
          processed_at: string | null
          status: string
          story_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          credits?: number | null
          currency?: string
          id?: string
          kind: string
          paypal_order_id: string
          plan_id?: string | null
          processed_at?: string | null
          status?: string
          story_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          credits?: number | null
          currency?: string
          id?: string
          kind?: string
          paypal_order_id?: string
          plan_id?: string | null
          processed_at?: string | null
          status?: string
          story_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      payoneer_payments: {
        Row: {
          created_at: string
          credits: number | null
          id: string
          pack_id: string
          reference: string
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number | null
          id?: string
          pack_id: string
          reference: string
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number | null
          id?: string
          pack_id?: string
          reference?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_level: string
          avatar_url: string | null
          bio: string
          birth_date: string | null
          city: string | null
          country: string | null
          created_at: string
          credits: number
          discoverable: boolean
          email: string | null
          first_name: string
          gender: string | null
          id: string
          last_name: string
          name: string
          phone: string | null
          preferred_language: string | null
          show_bio: boolean
          show_birth_date: boolean
          show_city: boolean
          show_country: boolean
          show_gender: boolean
          show_support_activity: boolean
          subscription_expiry_date: string | null
          username: string | null
          web_public: boolean
          withdrawable_credits: number
        }
        ComputedFields: never
        Insert: {
          account_level?: string
          avatar_url?: string | null
          bio?: string
          birth_date?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          credits?: number
          discoverable?: boolean
          email?: string | null
          first_name?: string
          gender?: string | null
          id: string
          last_name?: string
          name?: string
          phone?: string | null
          preferred_language?: string | null
          show_bio?: boolean
          show_birth_date?: boolean
          show_city?: boolean
          show_country?: boolean
          show_gender?: boolean
          show_support_activity?: boolean
          subscription_expiry_date?: string | null
          username?: string | null
          web_public?: boolean
          withdrawable_credits?: number
        }
        Update: {
          account_level?: string
          avatar_url?: string | null
          bio?: string
          birth_date?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          credits?: number
          discoverable?: boolean
          email?: string | null
          first_name?: string
          gender?: string | null
          id?: string
          last_name?: string
          name?: string
          phone?: string | null
          preferred_language?: string | null
          show_bio?: boolean
          show_birth_date?: boolean
          show_city?: boolean
          show_country?: boolean
          show_gender?: boolean
          show_support_activity?: boolean
          subscription_expiry_date?: string | null
          username?: string | null
          web_public?: boolean
          withdrawable_credits?: number
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          details: string
          id: string
          kind: string
          reporter_id: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          id?: string
          kind: string
          reporter_id?: string
          target_user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          kind?: string
          reporter_id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      saves: {
        Row: {
          created_at: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saves_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          audio_url: string
          category: string
          country: string
          created_at: string
          description: string
          duration_seconds: number
          id: string
          is_public: boolean
          language: string | null
          likes_count: number
          plays_count: number
          support_amount: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_url: string
          category: string
          country?: string
          created_at?: string
          description?: string
          duration_seconds?: number
          id?: string
          is_public?: boolean
          language?: string | null
          likes_count?: number
          plays_count?: number
          support_amount?: number
          title: string
          user_id: string
        }
        Update: {
          audio_url?: string
          category?: string
          country?: string
          created_at?: string
          description?: string
          duration_seconds?: number
          id?: string
          is_public?: boolean
          language?: string | null
          likes_count?: number
          plays_count?: number
          support_amount?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_comments: {
        Row: {
          body: string
          created_at: string
          id: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          story_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_comments_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          story_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          story_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_reports_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_payments: {
        Row: {
          amount: number
          created_at: string
          credits: number | null
          currency: string
          id: string
          item_id: string
          kind: string
          processed_at: string | null
          status: string
          stripe_payment_intent: string | null
          stripe_session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          credits?: number | null
          currency?: string
          id?: string
          item_id: string
          kind: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          credits?: number | null
          currency?: string
          id?: string
          item_id?: string
          kind?: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      support_payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          processed_at: string | null
          status: string
          stripe_payment_intent: string | null
          stripe_session_id: string
          supporter_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id: string
          supporter_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          processed_at?: string | null
          status?: string
          stripe_payment_intent?: string | null
          stripe_session_id?: string
          supporter_id?: string | null
        }
        Relationships: []
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id?: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      withdrawal_requests: {
        Row: {
          amount_usd: number
          created_at: string
          credits: number
          fee_usd: number | null
          id: string
          payout_details: string
          reviewed_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          created_at?: string
          credits: number
          fee_usd?: number | null
          id?: string
          payout_details: string
          reviewed_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount_usd?: number
          created_at?: string
          credits?: number
          fee_usd?: number | null
          id?: string
          payout_details?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_withdrawal_quote: {
        Args: { _accept: boolean; _id: string }
        Returns: undefined
      }
      can_follow: { Args: { _target: string }; Returns: boolean }
      can_message: { Args: { _recipient: string }; Returns: boolean }
      can_view_discoverable_creator: {
        Args: { _folder: string }
        Returns: boolean
      }
      comment_author_visible: { Args: { _author: string }; Returns: boolean }
      current_user_country: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ensure_profile: { Args: Record<PropertyKey, never>; Returns: undefined }
      featured_story_comment_list: {
        Args: { _key: string }
        Returns: {
          author: string
          body: string
          created_at: string
          id: string
          removable: boolean
        }[]
      }
      featured_story_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          comments: number
          liked: boolean
          likes: number
          story_key: string
        }[]
      }
      fulfil_payment: { Args: { _order_id: string }; Returns: boolean }
      fulfil_stripe_payment: {
        Args: { _payment_intent: string; _session_id: string }
        Returns: boolean
      }
      get_display_names: {
        Args: { _ids: string[] }
        Returns: {
          id: string
          name: string
        }[]
      }
      gift_credits: {
        Args: { _amount: number; _story_id: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mark_withdrawal_paid: { Args: { _id: string }; Returns: undefined }
      public_stories: {
        Args: { _category?: string; _id?: string; _limit?: number }
        Returns: {
          author_name: string
          category: string
          created_at: string
          description: string
          duration_seconds: number
          id: string
          title: string
        }[]
      }
      recent_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor: string
          amount: number
          at: string
          kind: string
        }[]
      }
      record_play: { Args: { _story_id: string }; Returns: undefined }
      request_withdrawal: {
        Args: { _amount: number; _payout_details: string }
        Returns: string
      }
      review_crypto_payment: {
        Args: { _approve: boolean; _id: string }
        Returns: undefined
      }
      review_crypto_upgrade_payment: {
        Args: { _approve: boolean; _id: string }
        Returns: undefined
      }
      review_payoneer_payment: {
        Args: { _approve: boolean; _id: string }
        Returns: undefined
      }
      review_withdrawal: {
        Args: { _approve: boolean; _fee: number; _id: string }
        Returns: undefined
      }
      search_members: {
        Args: { _q: string }
        Returns: {
          avatar_url: string
          display_name: string
          id: string
          username: string
        }[]
      }
      set_app_controls: {
        Args: { _credits: boolean; _gifts: boolean; _upgrades: boolean }
        Returns: undefined
      }
      set_story_public: {
        Args: { _id: string; _public: boolean }
        Returns: undefined
      }
      story_comment_counts: {
        Args: { _ids: string[] }
        Returns: {
          comments: number
          story_id: string
        }[]
      }
      suggested_creators: {
        Args: { _category?: string }
        Returns: {
          avatar_url: string
          creator_id: string
          display_name: string
          story_category: string
          story_id: string
          story_likes: number
          story_plays: number
          story_title: string
          total_likes: number
          total_plays: number
          username: string
        }[]
      }
      transfer_credits: {
        Args: { _amount: number; _recipient_id: string }
        Returns: number
      }
      transfer_credits_by_username: {
        Args: { _amount: number; _username: string }
        Returns: number
      }
      username_available: { Args: { _username: string }; Returns: boolean }
      web_profiles: {
        Args: { _after?: string; _handle?: string; _limit?: number }
        Returns: {
          about: string
          handle: string
          portrait: string
          story_ids: string[]
        }[]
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
