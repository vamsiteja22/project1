export interface Database {
  public: {
    Tables: {
      calculations: {
        Row: {
          id: string;
          user_id: string;
          operation: string;
          operand1: number;
          operand2: number;
          result: number;
          expression: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          operation: string;
          operand1: number;
          operand2: number;
          result: number;
          expression: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          operation?: string;
          operand1?: number;
          operand2?: number;
          result?: number;
          expression?: string;
          created_at?: string;
        };
      };
    };
  };
}

export type Calculation = Database['public']['Tables']['calculations']['Row'];
