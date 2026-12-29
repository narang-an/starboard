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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type ScoreRow = Database['public']['Tables']['scores']['Row'];
export type ScoreInsert = Database['public']['Tables']['scores']['Insert'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
