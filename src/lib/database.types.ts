// Hand-written to match supabase/migrations. Can be replaced later with
// `supabase gen types typescript --project-id <ref>`.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          timezone: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          timezone?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      scores: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          puzzle_key: string;
          puzzle_date: string;
          raw_text: string;
          raw_score: number;
          normalized_score: number;
          solved: boolean;
          details: Json;
          submitted_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          game_id: string;
          puzzle_key: string;
          puzzle_date: string;
          raw_text: string;
          raw_score: number;
          normalized_score: number;
          solved: boolean;
          details?: Json;
          submitted_at?: string;
        };
        Update: Partial<Database['public']['Tables']['scores']['Insert']>;
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          name: string;
          invite_code: string;
          created_by: string;
          created_at: string;
        };
        Insert: never; // created via create_group()
        Update: never; // renamed via rename_group()
        Relationships: [];
      };
      group_members: {
        Row: {
          group_id: string;
          user_id: string;
          role: 'owner' | 'member';
          joined_at: string;
        };
        Insert: never; // changed via join_group() / leave_group()
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_group: { Args: { p_name: string }; Returns: string };
      join_group: { Args: { p_code: string }; Returns: string };
      leave_group: { Args: { p_group_id: string }; Returns: undefined };
      rename_group: { Args: { p_group_id: string; p_name: string }; Returns: undefined };
      get_group_preview: {
        Args: { p_code: string };
        Returns: { id: string; name: string; member_count: number }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ScoreRow = Database['public']['Tables']['scores']['Row'];
export type ScoreInsert = Database['public']['Tables']['scores']['Insert'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Group = Database['public']['Tables']['groups']['Row'];
export type GroupMember = Database['public']['Tables']['group_members']['Row'];
