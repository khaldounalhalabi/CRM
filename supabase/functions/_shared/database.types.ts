export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  freelance_crm: {
    Tables: {
      activities: {
        Row: {
          details: NonNullable<Json>;
          event_type: string;
          id: string;
          lead_id: string | null;
          occurred_at: string;
        };
        ComputedFields: never;
        Insert: {
          details?: NonNullable<Json>;
          event_type: string;
          id?: string;
          lead_id?: string | null;
          occurred_at?: string;
        };
        Update: {
          details?: NonNullable<Json>;
          event_type?: string;
          id?: string;
          lead_id?: string | null;
          occurred_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      automation_runs: {
        Row: {
          details: NonNullable<Json>;
          finished_at: string | null;
          id: string;
          started_at: string;
          status: string;
          task_name: string;
        };
        ComputedFields: never;
        Insert: {
          details?: NonNullable<Json>;
          finished_at?: string | null;
          id?: string;
          started_at?: string;
          status?: string;
          task_name: string;
        };
        Update: {
          details?: NonNullable<Json>;
          finished_at?: string | null;
          id?: string;
          started_at?: string;
          status?: string;
          task_name?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          created_at: string;
          domain: string;
          id: string;
          market: string | null;
          name: string;
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          domain: string;
          id?: string;
          market?: string | null;
          name: string;
          website?: string | null;
        };
        Update: {
          created_at?: string;
          domain?: string;
          id?: string;
          market?: string | null;
          name?: string;
          website?: string | null;
        };
        Relationships: [];
      };
      contacts: {
        Row: {
          apollo_id: string | null;
          company_id: string;
          created_at: string;
          email: string | null;
          id: string;
          job_title: string | null;
          name: string | null;
          source_url: string | null;
          verification_status: string;
        };
        ComputedFields: never;
        Insert: {
          apollo_id?: string | null;
          company_id: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          job_title?: string | null;
          name?: string | null;
          source_url?: string | null;
          verification_status?: string;
        };
        Update: {
          apollo_id?: string | null;
          company_id?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          job_title?: string | null;
          name?: string | null;
          source_url?: string | null;
          verification_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      follow_ups: {
        Row: {
          created_at: string;
          due_at: string;
          id: string;
          lead_id: string;
          sent_message_id: string | null;
          state: string;
          step: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          due_at: string;
          id?: string;
          lead_id: string;
          sent_message_id?: string | null;
          state?: string;
          step: number;
        };
        Update: {
          created_at?: string;
          due_at?: string;
          id?: string;
          lead_id?: string;
          sent_message_id?: string | null;
          state?: string;
          step?: number;
        };
        Relationships: [
          {
            foreignKeyName: "follow_ups_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_ups_sent_message_id_fkey";
            columns: ["sent_message_id"];
            isOneToOne: false;
            referencedRelation: "messages";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_notes: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          lead_id: string;
          note_type: string;
          source_message_id: string | null;
          source_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          lead_id: string;
          note_type: string;
          source_message_id?: string | null;
          source_url?: string | null;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          lead_id?: string;
          note_type?: string;
          source_message_id?: string | null;
          source_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lead_notes_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          company_id: string;
          context_updated_at: string | null;
          created_at: string;
          demand_type: string;
          eligibility_notes: string | null;
          evidence_date: string | null;
          evidence_url: string | null;
          evidence_verified_at: string | null;
          first_contact_draft: string | null;
          fit_reason: string | null;
          fit_score: number | null;
          handover_summary: string | null;
          id: string;
          next_action: string | null;
          opportunity_key: string;
          recommended_service: string | null;
          research_context: NonNullable<Json>;
          status: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          context_updated_at?: string | null;
          created_at?: string;
          demand_type?: string;
          eligibility_notes?: string | null;
          evidence_date?: string | null;
          evidence_url?: string | null;
          evidence_verified_at?: string | null;
          first_contact_draft?: string | null;
          fit_reason?: string | null;
          fit_score?: number | null;
          handover_summary?: string | null;
          id?: string;
          next_action?: string | null;
          opportunity_key: string;
          recommended_service?: string | null;
          research_context?: NonNullable<Json>;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          context_updated_at?: string | null;
          created_at?: string;
          demand_type?: string;
          eligibility_notes?: string | null;
          evidence_date?: string | null;
          evidence_url?: string | null;
          evidence_verified_at?: string | null;
          first_contact_draft?: string | null;
          fit_reason?: string | null;
          fit_score?: number | null;
          handover_summary?: string | null;
          id?: string;
          next_action?: string | null;
          opportunity_key?: string;
          recommended_service?: string | null;
          research_context?: NonNullable<Json>;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "leads_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          body_text: string | null;
          classification: string | null;
          contact_id: string | null;
          created_at: string;
          direction: string;
          gmail_message_id: string;
          gmail_thread_id: string;
          id: string;
          lead_id: string;
          notification_recorded_at: string | null;
          occurred_at: string;
          recipient: string;
          sender: string;
          subject: string | null;
          summary: string | null;
        };
        ComputedFields: never;
        Insert: {
          body_text?: string | null;
          classification?: string | null;
          contact_id?: string | null;
          created_at?: string;
          direction: string;
          gmail_message_id: string;
          gmail_thread_id: string;
          id?: string;
          lead_id: string;
          notification_recorded_at?: string | null;
          occurred_at: string;
          recipient: string;
          sender: string;
          subject?: string | null;
          summary?: string | null;
        };
        Update: {
          body_text?: string | null;
          classification?: string | null;
          contact_id?: string | null;
          created_at?: string;
          direction?: string;
          gmail_message_id?: string;
          gmail_thread_id?: string;
          id?: string;
          lead_id?: string;
          notification_recorded_at?: string | null;
          occurred_at?: string;
          recipient?: string;
          sender?: string;
          subject?: string | null;
          summary?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "messages_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: {
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      suppression_list: {
        Row: {
          created_at: string;
          email: string;
          reason: string;
          source_message_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          reason: string;
          source_message_id?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          reason?: string;
          source_message_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "freelance_crm"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  freelance_crm: {
    Enums: {},
  },
} as const;
