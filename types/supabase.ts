export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      conversations: {
        Row: {
          id: string;
          user_id: string;
          character_slug: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          character_slug: string;
          title: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          character_slug?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      messages: {
        Row: {
          id: string;
          conversation_id: string;
          role: "assistant" | "user" | "system";
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          role: "assistant" | "user" | "system";
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          role?: "assistant" | "user" | "system";
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      custom_characters: {
        Row: {
          id: string;
          user_id: string;
          slug: string;
          name: string;
          archetype: string;
          headline: string;
          description: string;
          greeting: string;
          preview_message: string;
          backstory: string;
          tags: string[];
          trait_badges: Json;
          scenario: Json;
          metadata: Json;
          payload: Json;
          avatar_image_id: string | null;
          primary_reference_image_id: string | null;
          primary_image_url: string | null;
          image_status: string;
          image_visibility: string;
          image_prompt_version: number;
          image_last_generated_at: string | null;
          image_generation_enabled: boolean;
          style_type: "realistic" | "anime" | null;
          consistency_status: "draft" | "locked" | "ready";
          base_generation_id: string | null;
          builder_mode: "preset" | "custom_prompt" | null;
          prompt_version: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          slug: string;
          name: string;
          archetype: string;
          headline: string;
          description: string;
          greeting: string;
          preview_message: string;
          backstory: string;
          tags?: string[];
          trait_badges?: Json;
          scenario?: Json;
          metadata?: Json;
          payload?: Json;
          avatar_image_id?: string | null;
          primary_reference_image_id?: string | null;
          primary_image_url?: string | null;
          image_status?: string;
          image_visibility?: string;
          image_prompt_version?: number;
          image_last_generated_at?: string | null;
          image_generation_enabled?: boolean;
          style_type?: "realistic" | "anime" | null;
          consistency_status?: "draft" | "locked" | "ready";
          base_generation_id?: string | null;
          builder_mode?: "preset" | "custom_prompt" | null;
          prompt_version?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          slug?: string;
          name?: string;
          archetype?: string;
          headline?: string;
          description?: string;
          greeting?: string;
          preview_message?: string;
          backstory?: string;
          tags?: string[];
          trait_badges?: Json;
          scenario?: Json;
          metadata?: Json;
          payload?: Json;
          avatar_image_id?: string | null;
          primary_reference_image_id?: string | null;
          primary_image_url?: string | null;
          image_status?: string;
          image_visibility?: string;
          image_prompt_version?: number;
          image_last_generated_at?: string | null;
          image_generation_enabled?: boolean;
          style_type?: "realistic" | "anime" | null;
          consistency_status?: "draft" | "locked" | "ready";
          base_generation_id?: string | null;
          builder_mode?: "preset" | "custom_prompt" | null;
          prompt_version?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      built_in_character_overrides: {
        Row: {
          id: string;
          character_slug: string;
          role_label: string | null;
          headline: string | null;
          description: string | null;
          is_listed_in_professional: boolean;
          is_chat_enabled: boolean;
          is_visible_in_sidebar: boolean;
          is_visible_in_photo_studio: boolean;
          sort_order: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          character_slug: string;
          role_label?: string | null;
          headline?: string | null;
          description?: string | null;
          is_listed_in_professional?: boolean;
          is_chat_enabled?: boolean;
          is_visible_in_sidebar?: boolean;
          is_visible_in_photo_studio?: boolean;
          sort_order?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          character_slug?: string;
          role_label?: string | null;
          headline?: string | null;
          description?: string | null;
          is_listed_in_professional?: boolean;
          is_chat_enabled?: boolean;
          is_visible_in_sidebar?: boolean;
          is_visible_in_photo_studio?: boolean;
          sort_order?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      user_token_balances: {
        Row: {
          user_id: string;
          balance: number;
          last_reset_at: string | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          balance?: number;
          last_reset_at?: string | null;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          balance?: number;
          last_reset_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };

      token_ledger: {
        Row: {
          id: string;
          user_id: string;
          delta: number;
          reason: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          delta: number;
          reason: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          delta?: number;
          reason?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };

      user_collections: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      user_collection_items: {
        Row: {
          id: string;
          collection_id: string;
          user_id: string;
          source: string;
          built_in_character_slug: string | null;
          custom_character_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          collection_id: string;
          user_id: string;
          source: string;
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          collection_id?: string;
          user_id?: string;
          source?: string;
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };

      feedback_reports: {
        Row: {
          id: string;
          user_id: string;
          page_path: string;
          message: string;
          screenshot_url: string | null;
          current_plan: string | null;
          feature_context: string | null;
          user_agent: string | null;
          token_balance: number | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          page_path: string;
          message: string;
          screenshot_url?: string | null;
          current_plan?: string | null;
          feature_context?: string | null;
          user_agent?: string | null;
          token_balance?: number | null;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          page_path?: string;
          message?: string;
          screenshot_url?: string | null;
          current_plan?: string | null;
          feature_context?: string | null;
          user_agent?: string | null;
          token_balance?: number | null;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      content_reports: {
        Row: {
          id: string;
          user_id: string;
          custom_character_id: string;
          reason: string;
          message: string | null;
          page_path: string;
          status: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          custom_character_id: string;
          reason: string;
          message?: string | null;
          page_path?: string;
          status?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          custom_character_id?: string;
          reason?: string;
          message?: string | null;
          page_path?: string;
          status?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };

      analytics_events: {
        Row: {
          id: string;
          user_id: string | null;
          event_name: string;
          page_path: string;
          plan_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          event_name: string;
          page_path?: string;
          plan_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          event_name?: string;
          page_path?: string;
          plan_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };

      rate_limits: {
        Row: {
          key: string;
          count: number;
          window_start: string;
        };
        Insert: {
          key: string;
          count?: number;
          window_start?: string;
        };
        Update: {
          key?: string;
          count?: number;
          window_start?: string;
        };
        Relationships: [];
      };

      subscription_codes: {
        Row: {
          id: string;
          code_hash: string;
          plan_id: string;
          duration_days: number;
          status: string;
          redeemed_by: string | null;
          redeemed_at: string | null;
          expires_at: string | null;
          subscribestar_customer_id: string | null;
          subscribestar_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code_hash: string;
          plan_id: string;
          duration_days?: number;
          status?: string;
          redeemed_by?: string | null;
          redeemed_at?: string | null;
          expires_at?: string | null;
          subscribestar_customer_id?: string | null;
          subscribestar_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code_hash?: string;
          plan_id?: string;
          duration_days?: number;
          status?: string;
          redeemed_by?: string | null;
          redeemed_at?: string | null;
          expires_at?: string | null;
          subscribestar_customer_id?: string | null;
          subscribestar_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      custom_conversations: {
        Row: {
          id: string;
          user_id: string;
          custom_character_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          custom_character_id: string;
          title: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          custom_character_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      custom_messages: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          role: "user" | "assistant";
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          user_id: string;
          role: "user" | "assistant";
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          user_id?: string;
          role?: "user" | "assistant";
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      character_images: {
        Row: {
          id: string;
          user_id: string;
          character_id: string;
          job_id: string | null;
          kind: string;
          source: string;
          visibility: string;
          storage_bucket: string | null;
          storage_path: string | null;
          public_url: string | null;
          width: number | null;
          height: number | null;
          mime_type: string | null;
          file_size_bytes: number | null;
          seed: number | null;
          steps: number | null;
          cfg_scale: number | null;
          sampler: string | null;
          model: string | null;
          workflow_name: string | null;
          prompt_version: number;
          prompt_input: Json;
          resolved_prompt: string | null;
          negative_prompt: string | null;
          is_primary: boolean;
          sort_order: number;
          is_adult_only: boolean;
          subject_declared_18_plus: boolean;
          consent_confirmed: boolean;
          depicts_real_person: boolean;
          depicts_public_figure: boolean;
          moderation_status: "pending" | "approved" | "blocked";
          moderation_notes: string | null;
          image_type: "avatar" | "reference" | "variation" | "gallery" | null;
          variant_kind:
            | "base"
            | "outfit"
            | "selfie"
            | "pose"
            | "location"
            | "full_body"
            | null;
          is_reference: boolean;
          model_used: string | null;
          provider_used: string | null;
          prompt_snapshot: string | null;
          negative_prompt_snapshot: string | null;
          feedback_type: "like_reference" | "reject_result" | "prefer_this_style" | null;
          is_liked_reference: boolean;
          reference_rank: number | null;
          quality_score: number | null;
          quality_flags: Json;
          judge_version: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          character_id: string;
          job_id?: string | null;
          kind?: string;
          source?: string;
          visibility?: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          public_url?: string | null;
          width?: number | null;
          height?: number | null;
          mime_type?: string | null;
          file_size_bytes?: number | null;
          seed?: number | null;
          steps?: number | null;
          cfg_scale?: number | null;
          sampler?: string | null;
          model?: string | null;
          workflow_name?: string | null;
          prompt_version?: number;
          prompt_input?: Json;
          resolved_prompt?: string | null;
          negative_prompt?: string | null;
          is_primary?: boolean;
          sort_order?: number;
          is_adult_only?: boolean;
          subject_declared_18_plus?: boolean;
          consent_confirmed?: boolean;
          depicts_real_person?: boolean;
          depicts_public_figure?: boolean;
          moderation_status?: "pending" | "approved" | "blocked";
          moderation_notes?: string | null;
          image_type?: "avatar" | "reference" | "variation" | "gallery" | null;
          variant_kind?:
            | "base"
            | "outfit"
            | "selfie"
            | "pose"
            | "location"
            | "full_body"
            | null;
          is_reference?: boolean;
          model_used?: string | null;
          provider_used?: string | null;
          prompt_snapshot?: string | null;
          negative_prompt_snapshot?: string | null;
          feedback_type?: "like_reference" | "reject_result" | "prefer_this_style" | null;
          is_liked_reference?: boolean;
          reference_rank?: number | null;
          quality_score?: number | null;
          quality_flags?: Json;
          judge_version?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          character_id?: string;
          job_id?: string | null;
          kind?: string;
          source?: string;
          visibility?: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          public_url?: string | null;
          width?: number | null;
          height?: number | null;
          mime_type?: string | null;
          file_size_bytes?: number | null;
          seed?: number | null;
          steps?: number | null;
          cfg_scale?: number | null;
          sampler?: string | null;
          model?: string | null;
          workflow_name?: string | null;
          prompt_version?: number;
          prompt_input?: Json;
          resolved_prompt?: string | null;
          negative_prompt?: string | null;
          is_primary?: boolean;
          sort_order?: number;
          is_adult_only?: boolean;
          subject_declared_18_plus?: boolean;
          consent_confirmed?: boolean;
          depicts_real_person?: boolean;
          depicts_public_figure?: boolean;
          moderation_status?: "pending" | "approved" | "blocked";
          moderation_notes?: string | null;
          image_type?: "avatar" | "reference" | "variation" | "gallery" | null;
          variant_kind?:
            | "base"
            | "outfit"
            | "selfie"
            | "pose"
            | "location"
            | "full_body"
            | null;
          is_reference?: boolean;
          model_used?: string | null;
          provider_used?: string | null;
          prompt_snapshot?: string | null;
          negative_prompt_snapshot?: string | null;
          feedback_type?: "like_reference" | "reject_result" | "prefer_this_style" | null;
          is_liked_reference?: boolean;
          reference_rank?: number | null;
          quality_score?: number | null;
          quality_flags?: Json;
          judge_version?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      user_character_favorites: {
        Row: {
          id: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug: string | null;
          custom_character_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          source?: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };

      character_relationship_state: {
        Row: {
          id: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug: string | null;
          custom_character_id: string | null;
          trust: number;
          comfort: number;
          tension: number;
          attachment: number;
          openness: number;
          progression_stage: string;
          last_meaningful_shift_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          trust?: number;
          comfort?: number;
          tension?: number;
          attachment?: number;
          openness?: number;
          progression_stage?: string;
          last_meaningful_shift_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          source?: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          trust?: number;
          comfort?: number;
          tension?: number;
          attachment?: number;
          openness?: number;
          progression_stage?: string;
          last_meaningful_shift_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      creator_follows: {
        Row: {
          id: string;
          user_id: string;
          creator_user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          creator_user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          creator_user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      character_likes: {
        Row: {
          id: string;
          user_id: string;
          custom_character_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          custom_character_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          custom_character_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      saved_studio_looks: {
        Row: {
          id: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug: string | null;
          custom_character_id: string | null;
          label: string;
          form_state: Json;
          selection_summary: Json;
          preview_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          label: string;
          form_state?: Json;
          selection_summary?: Json;
          preview_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          source?: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          label?: string;
          form_state?: Json;
          selection_summary?: Json;
          preview_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      studio_sessions: {
        Row: {
          id: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug: string | null;
          custom_character_id: string | null;
          form_state: Json;
          selection_summary: Json;
          last_preview_image_url: string | null;
          last_saved_image_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          source: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          form_state?: Json;
          selection_summary?: Json;
          last_preview_image_url?: string | null;
          last_saved_image_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          source?: "professional" | "community" | "custom";
          built_in_character_slug?: string | null;
          custom_character_id?: string | null;
          form_state?: Json;
          selection_summary?: Json;
          last_preview_image_url?: string | null;
          last_saved_image_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
