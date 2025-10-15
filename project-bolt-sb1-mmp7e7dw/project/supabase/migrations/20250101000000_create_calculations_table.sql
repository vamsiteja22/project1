/*
  # Create Calculations Table

  1. New Tables
    - `calculations`
      - `id` (uuid, primary key) - Unique identifier for each calculation
      - `user_id` (uuid) - References auth.users, links calculation to user
      - `operation` (text) - Type of operation (+, -, *, /)
      - `operand1` (numeric) - First operand in calculation
      - `operand2` (numeric) - Second operand in calculation
      - `result` (numeric) - Result of the calculation
      - `expression` (text) - Full expression string (e.g., "5 + 3")
      - `created_at` (timestamptz) - Timestamp when calculation was performed

  2. Security
    - Enable RLS on `calculations` table
    - Add policy for users to view only their own calculations
    - Add policy for users to insert their own calculations
    - Add policy for users to delete their own calculations
    - All policies restricted to authenticated users only

  3. Indexes
    - Index on user_id for faster queries
    - Index on created_at for sorting by date
*/

CREATE TABLE IF NOT EXISTS calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  operation text NOT NULL,
  operand1 numeric NOT NULL,
  operand2 numeric NOT NULL,
  result numeric NOT NULL,
  expression text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_calculations_user_id ON calculations(user_id);
CREATE INDEX IF NOT EXISTS idx_calculations_created_at ON calculations(created_at DESC);

-- Enable RLS
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own calculations
CREATE POLICY "Users can view own calculations"
  ON calculations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own calculations
CREATE POLICY "Users can insert own calculations"
  ON calculations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own calculations
CREATE POLICY "Users can delete own calculations"
  ON calculations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
