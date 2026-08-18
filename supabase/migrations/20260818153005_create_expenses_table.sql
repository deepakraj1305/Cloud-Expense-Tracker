/*
# Create expenses table (single-tenant, no auth)

1. New Tables
- `expenses`
  - `id` (uuid, primary key)
  - `title` (text, not null) — short description of the expense
  - `amount` (numeric(12,2), not null) — monetary value, always stored as positive
  - `category` (text, not null) — one of: food, transport, shopping, bills, entertainment, health, education, other
  - `type` (text, not null) — 'expense' or 'income'
  - `date` (date, not null) — the date the expense occurred
  - `note` (text, nullable) — optional longer note
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `expenses`.
- Allow anon + authenticated full CRUD because this is a single-tenant app with no sign-in (data is intentionally shared/public).
3. Indexes
- Index on `date` for date-range queries used by the dashboard.
- Index on `category` for category filtering.
4. Notes
- `amount` is stored as numeric to avoid floating-point rounding errors in money math.
- `type` allows the same table to hold both expenses and income, which the dashboard uses to compute net balance.
*/

CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  category text NOT NULL DEFAULT 'other',
  type text NOT NULL DEFAULT 'expense' CHECK (type IN ('expense','income')),
  date date NOT NULL DEFAULT CURRENT_DATE,
  note text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_expenses" ON expenses;
CREATE POLICY "anon_select_expenses" ON expenses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_expenses" ON expenses;
CREATE POLICY "anon_insert_expenses" ON expenses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_expenses" ON expenses;
CREATE POLICY "anon_update_expenses" ON expenses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_expenses" ON expenses;
CREATE POLICY "anon_delete_expenses" ON expenses FOR DELETE
  TO anon, authenticated USING (true);