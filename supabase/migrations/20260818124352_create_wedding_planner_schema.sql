/*
# Create wedding planner schema (multi-tenant with auth)

## Overview
Creates the core tables for a multi-tenant wedding planning app. Each authenticated
user owns their wedding and all related data (guests, tables). The "mesa" (find your
table) feature is public — guests can look up their table by name without logging in.

## New Tables

1. `weddings`
   - `id` (uuid, primary key)
   - `user_id` (uuid, references auth.users, owner of the wedding)
   - `bride_name` (text)
   - `groom_name` (text)
   - `wedding_date` (date)
   - `venue` (text)
   - `cocktail_time` (text)
   - `ceremony_time` (text)
   - `dinner_time` (text)
   - `expected_guests` (integer)
   - `hashtag` (text)
   - `menu_options` (text[])
   - `engagement_date` (date)
   - `slug` (text, unique — used for public mesa URL)
   - `created_at` (timestamptz)

2. `guests`
   - `id` (uuid, primary key)
   - `wedding_id` (uuid, references weddings, cascade delete)
   - `first_name` (text)
   - `last_name` (text)
   - `email` (text)
   - `phone` (text)
   - `side` (text — bride/groom)
   - `relationship` (text — family/friend/colleague/other)
   - `group_tag` (text)
   - `is_child` (boolean)
   - `plus_one_allowed` (boolean)
   - `plus_one_name` (text, nullable)
   - `dietary_restrictions` (text[])
   - `needs_accommodation` (boolean)
   - `needs_transport` (boolean)
   - `notes` (text)
   - `rsvp_status` (text — pending/confirmed/declined)
   - `rsvp_date` (timestamptz, nullable)
   - `menu_choice` (text, nullable)
   - `table_id` (uuid, nullable, references seating_tables)
   - `gift_id` (text, nullable)
   - `created_at` (timestamptz)

3. `seating_tables`
   - `id` (uuid, primary key)
   - `wedding_id` (uuid, references weddings, cascade delete)
   - `name` (text)
   - `capacity` (integer)
   - `shape` (text — round/rectangular/banquet)
   - `position_x` (integer)
   - `position_y` (integer)
   - `created_at` (timestamptz)

## Security (RLS)

- `weddings`: owner-scoped CRUD (authenticated, user_id = auth.uid()).
  SELECT is also open to anon so the public mesa page can look up a wedding by slug.
- `guests`: owner-scoped through wedding membership. SELECT open to anon so mesa
  page can find a guest by name. INSERT/UPDATE/DELETE restricted to wedding owner.
- `seating_tables`: owner-scoped through wedding membership. SELECT open to anon
  for the mesa page. INSERT/UPDATE/DELETE restricted to wedding owner.

## Important Notes
1. The `slug` column on weddings enables public URLs like /mesa/:slug for guests
   to find their table without logging in.
2. Anon SELECT on weddings (by slug) and guests (by name) is intentional — this
   is the public mesa lookup feature. Write operations remain owner-only.
3. `user_id` defaults to auth.uid() so inserts from the client work without
   explicitly passing the owner.
*/

CREATE TABLE IF NOT EXISTS weddings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  bride_name text NOT NULL DEFAULT '',
  groom_name text NOT NULL DEFAULT '',
  wedding_date date,
  venue text NOT NULL DEFAULT '',
  cocktail_time text NOT NULL DEFAULT '',
  ceremony_time text NOT NULL DEFAULT '',
  dinner_time text NOT NULL DEFAULT '',
  expected_guests integer NOT NULL DEFAULT 0,
  hashtag text NOT NULL DEFAULT '',
  menu_options text[] NOT NULL DEFAULT '{}',
  engagement_date date,
  slug text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;

-- Owner can read their own wedding; anon can read by slug (public mesa page)
DROP POLICY IF EXISTS "select_weddings" ON weddings;
CREATE POLICY "select_weddings" ON weddings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_wedding" ON weddings;
CREATE POLICY "insert_own_wedding" ON weddings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_wedding" ON weddings;
CREATE POLICY "update_own_wedding" ON weddings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_wedding" ON weddings;
CREATE POLICY "delete_own_wedding" ON weddings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS seating_tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  capacity integer NOT NULL DEFAULT 8,
  shape text NOT NULL DEFAULT 'round',
  position_x integer NOT NULL DEFAULT 100,
  position_y integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE seating_tables ENABLE ROW LEVEL SECURITY;

-- Public read for mesa page; owner-only writes
DROP POLICY IF EXISTS "select_seating_tables" ON seating_tables;
CREATE POLICY "select_seating_tables" ON seating_tables FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_seating_tables" ON seating_tables;
CREATE POLICY "insert_own_seating_tables" ON seating_tables FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = seating_tables.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_seating_tables" ON seating_tables;
CREATE POLICY "update_own_seating_tables" ON seating_tables FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = seating_tables.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = seating_tables.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_seating_tables" ON seating_tables;
CREATE POLICY "delete_own_seating_tables" ON seating_tables FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = seating_tables.wedding_id AND weddings.user_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  first_name text NOT NULL DEFAULT '',
  last_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  side text NOT NULL DEFAULT 'bride',
  relationship text NOT NULL DEFAULT 'other',
  group_tag text NOT NULL DEFAULT '',
  is_child boolean NOT NULL DEFAULT false,
  plus_one_allowed boolean NOT NULL DEFAULT false,
  plus_one_name text,
  dietary_restrictions text[] NOT NULL DEFAULT '{}',
  needs_accommodation boolean NOT NULL DEFAULT false,
  needs_transport boolean NOT NULL DEFAULT false,
  notes text NOT NULL DEFAULT '',
  rsvp_status text NOT NULL DEFAULT 'pending',
  rsvp_date timestamptz,
  menu_choice text,
  table_id uuid REFERENCES seating_tables(id) ON DELETE SET NULL,
  gift_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

-- Public read for mesa page; owner-only writes
DROP POLICY IF EXISTS "select_guests" ON guests;
CREATE POLICY "select_guests" ON guests FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_guests" ON guests;
CREATE POLICY "insert_own_guests" ON guests FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = guests.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_guests" ON guests;
CREATE POLICY "update_own_guests" ON guests FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = guests.wedding_id AND weddings.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = guests.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_guests" ON guests;
CREATE POLICY "delete_own_guests" ON guests FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = guests.wedding_id AND weddings.user_id = auth.uid())
  );

-- Index for slug lookups (public mesa page)
CREATE INDEX IF NOT EXISTS idx_weddings_slug ON weddings(slug);
CREATE INDEX IF NOT EXISTS idx_guests_wedding_id ON guests(wedding_id);
CREATE INDEX IF NOT EXISTS idx_seating_tables_wedding_id ON seating_tables(wedding_id);
