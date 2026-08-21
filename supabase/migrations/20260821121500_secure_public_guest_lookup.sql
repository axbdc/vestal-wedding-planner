/*
# Fix cross-tenant data leak + add secure public "find your table" lookup

## Problem found while reviewing the schema
The original SELECT policies on `weddings`, `guests` and `seating_tables`
were written as `TO anon, authenticated USING (true)`. The intent (per the
first migration's own notes) was "public read for the mesa page", but
`USING (true)` with no ownership filter means it was **fully public for
every authenticated user too** — any signed-up user of the app could read
every other couple's wedding details, guest lists (including email, phone,
notes, dietary restrictions) and seating charts, not just their own. There
was also no actual "mesa" page in the app consuming this — the anon access
was unused, dead surface area.

This migration:
1. Replaces those SELECT policies with owner-only access (authenticated +
   `user_id = auth.uid()`, same pattern as INSERT/UPDATE/DELETE already use).
2. Adds two `SECURITY DEFINER` RPC functions that give the public "find your
   table" feature exactly the narrow data it needs — never full row access —
   so guests can look themselves up by name without an account, while every
   other table stays private to its owner.

## New functions
- `get_public_wedding(p_slug text)` — couple names, date, venue, hashtag for
  a wedding's public page header. Returns null if the slug doesn't exist.
- `find_my_table(p_slug text, p_guest_name text)` — looks up a guest by name
  within that wedding and returns their RSVP status, menu choice, assigned
  table (name/shape/capacity) and table-mate first/last names only. No
  email, phone, notes or other guests' contact info is ever returned.

Both are granted to `anon` and `authenticated` since this is meant to work
for guests who are not logged in.
*/

-- Close the cross-tenant leak: SELECT is now owner-only, matching the
-- INSERT/UPDATE/DELETE policies already in place.
DROP POLICY IF EXISTS "select_weddings" ON weddings;
CREATE POLICY "select_own_wedding" ON weddings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_guests" ON guests;
CREATE POLICY "select_own_guests" ON guests FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = guests.wedding_id AND weddings.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "select_seating_tables" ON seating_tables;
CREATE POLICY "select_own_seating_tables" ON seating_tables FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM weddings WHERE weddings.id = seating_tables.wedding_id AND weddings.user_id = auth.uid())
  );

-- Public wedding header info (couple names, date, venue, hashtag only).
CREATE OR REPLACE FUNCTION public.get_public_wedding(p_slug text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'brideName', w.bride_name,
    'groomName', w.groom_name,
    'weddingDate', w.wedding_date,
    'venue', w.venue,
    'hashtag', w.hashtag
  )
  FROM weddings w
  WHERE w.slug = p_slug;
$$;

REVOKE ALL ON FUNCTION public.get_public_wedding(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_wedding(text) TO anon, authenticated;

-- Public "find your table" lookup: matches a guest by name within one
-- wedding and returns only what a guest needs to see about themselves and
-- their table — never the full guest row, never other weddings' data.
CREATE OR REPLACE FUNCTION public.find_my_table(p_slug text, p_guest_name text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wedding_id uuid;
  v_guest guests%ROWTYPE;
  v_table seating_tables%ROWTYPE;
  v_tablemates jsonb;
BEGIN
  SELECT id INTO v_wedding_id FROM weddings WHERE slug = p_slug;
  IF v_wedding_id IS NULL THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  SELECT * INTO v_guest FROM guests
    WHERE wedding_id = v_wedding_id
      AND lower(trim(first_name || ' ' || last_name)) = lower(trim(p_guest_name))
    LIMIT 1;

  IF NOT FOUND THEN
    SELECT * INTO v_guest FROM guests
      WHERE wedding_id = v_wedding_id
        AND lower(first_name || ' ' || last_name) LIKE '%' || lower(trim(p_guest_name)) || '%'
      LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  v_tablemates := '[]'::jsonb;
  IF v_guest.table_id IS NOT NULL THEN
    SELECT * INTO v_table FROM seating_tables WHERE id = v_guest.table_id;
    SELECT COALESCE(jsonb_agg(jsonb_build_object('firstName', g.first_name, 'lastName', g.last_name) ORDER BY g.first_name), '[]'::jsonb)
      INTO v_tablemates
      FROM guests g
      WHERE g.table_id = v_guest.table_id AND g.id <> v_guest.id;
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'guest', jsonb_build_object(
      'firstName', v_guest.first_name,
      'lastName', v_guest.last_name,
      'rsvpStatus', v_guest.rsvp_status,
      'menuChoice', v_guest.menu_choice,
      'plusOneName', v_guest.plus_one_name
    ),
    'table', CASE WHEN v_table.id IS NULL THEN NULL ELSE jsonb_build_object(
      'name', v_table.name,
      'shape', v_table.shape,
      'capacity', v_table.capacity
    ) END,
    'tablemates', v_tablemates
  );
END;
$$;

REVOKE ALL ON FUNCTION public.find_my_table(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_my_table(text, text) TO anon, authenticated;
