/*
# Add remaining planning tables (budget, vendors, gifts, tasks, day-of schedule)

## Overview
The initial schema only covered `weddings`, `guests` and `seating_tables`. The
app's Budget, Vendors, Gifts, To-do and Day-of pages were still running on
in-memory mock data that reset on every page reload. This migration adds the
missing tables so every feature persists to the database, following the same
multi-tenant, owner-scoped pattern used by the existing tables.

## New Tables

1. `vendors` — suppliers being tracked for the wedding (photographer, caterer, etc).
2. `budget_items` — line items in the wedding budget, optionally linked to a vendor.
3. `gifts` — gift registry items, optionally linked to the guest who gave them.
4. `tasks` — the wedding planning to-do list.
5. `day_of_slots` — the wedding-day run-of-show schedule.

## Security (RLS)
All five tables are owner-scoped: only the authenticated user who owns the
parent `weddings` row (via `wedding_id`) can select/insert/update/delete their
rows. Unlike `guests`/`seating_tables`, these tables hold private planning and
financial information, so there is no anonymous read policy.

## Notes
- `budget_items.vendor_id` and `gifts.given_by_guest_id` are nullable foreign
  keys with `ON DELETE SET NULL`, so deleting a vendor or guest never deletes
  budget/gift history — it just clears the link.
- All tables index `wedding_id` for fast per-wedding lookups.
*/

CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'other',
  status text NOT NULL DEFAULT 'researching',
  quoted_price numeric NOT NULL DEFAULT 0,
  deposit_paid numeric NOT NULL DEFAULT 0,
  contact_email text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  website text,
  instagram text,
  contract_file_name text,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_vendors" ON vendors;
CREATE POLICY "select_own_vendors" ON vendors FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = vendors.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_vendors" ON vendors;
CREATE POLICY "insert_own_vendors" ON vendors FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = vendors.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_vendors" ON vendors;
CREATE POLICY "update_own_vendors" ON vendors FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = vendors.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = vendors.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_vendors" ON vendors;
CREATE POLICY "delete_own_vendors" ON vendors FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = vendors.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  category text NOT NULL DEFAULT 'other',
  description text NOT NULL DEFAULT '',
  vendor_id uuid REFERENCES vendors(id) ON DELETE SET NULL,
  estimated numeric NOT NULL DEFAULT 0,
  actual numeric NOT NULL DEFAULT 0,
  deposit numeric NOT NULL DEFAULT 0,
  balance numeric NOT NULL DEFAULT 0,
  paid_date date,
  payment_method text,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_budget_items" ON budget_items;
CREATE POLICY "select_own_budget_items" ON budget_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = budget_items.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_budget_items" ON budget_items;
CREATE POLICY "insert_own_budget_items" ON budget_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = budget_items.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_budget_items" ON budget_items;
CREATE POLICY "update_own_budget_items" ON budget_items FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = budget_items.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = budget_items.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_budget_items" ON budget_items;
CREATE POLICY "delete_own_budget_items" ON budget_items FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = budget_items.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  item_name text NOT NULL DEFAULT '',
  link text,
  store text NOT NULL DEFAULT '',
  estimated_price numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'available',
  given_by_guest_id uuid REFERENCES guests(id) ON DELETE SET NULL,
  date_received date,
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE gifts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_gifts" ON gifts;
CREATE POLICY "select_own_gifts" ON gifts FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = gifts.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_gifts" ON gifts;
CREATE POLICY "insert_own_gifts" ON gifts FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = gifts.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_gifts" ON gifts;
CREATE POLICY "update_own_gifts" ON gifts FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = gifts.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = gifts.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_gifts" ON gifts;
CREATE POLICY "delete_own_gifts" ON gifts FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = gifts.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  assignee text NOT NULL DEFAULT 'both',
  due_date date,
  done boolean NOT NULL DEFAULT false,
  phase text NOT NULL DEFAULT 'phase12Months',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_tasks" ON tasks;
CREATE POLICY "select_own_tasks" ON tasks FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = tasks.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_tasks" ON tasks;
CREATE POLICY "insert_own_tasks" ON tasks FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = tasks.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_tasks" ON tasks;
CREATE POLICY "update_own_tasks" ON tasks FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = tasks.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = tasks.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_tasks" ON tasks;
CREATE POLICY "delete_own_tasks" ON tasks FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = tasks.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS day_of_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  time text NOT NULL DEFAULT '',
  activity text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  responsible text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE day_of_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_day_of_slots" ON day_of_slots;
CREATE POLICY "select_own_day_of_slots" ON day_of_slots FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = day_of_slots.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_day_of_slots" ON day_of_slots;
CREATE POLICY "insert_own_day_of_slots" ON day_of_slots FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = day_of_slots.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_day_of_slots" ON day_of_slots;
CREATE POLICY "update_own_day_of_slots" ON day_of_slots FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = day_of_slots.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = day_of_slots.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_day_of_slots" ON day_of_slots;
CREATE POLICY "delete_own_day_of_slots" ON day_of_slots FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = day_of_slots.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_vendors_wedding_id ON vendors(wedding_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_wedding_id ON budget_items(wedding_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_vendor_id ON budget_items(vendor_id);
CREATE INDEX IF NOT EXISTS idx_gifts_wedding_id ON gifts(wedding_id);
CREATE INDEX IF NOT EXISTS idx_tasks_wedding_id ON tasks(wedding_id);
CREATE INDEX IF NOT EXISTS idx_day_of_slots_wedding_id ON day_of_slots(wedding_id);
