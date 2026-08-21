/*
# Multi-user wedding collaboration

Adds a `wedding_collaborators` table so a couple can share management of one
wedding between two Supabase Auth accounts (e.g. bride + groom each with
their own login). Access for shared tables is centralized in the
`can_access_wedding()` SECURITY DEFINER helper so we don't have to repeat the
"owner OR invited collaborator" check in every policy by hand.

Design:
- The wedding OWNER (weddings.user_id) invites a partner by email from
  Settings. This inserts a row into wedding_collaborators.
- When that email signs up / logs in, the app (WeddingContext) looks for a
  wedding they own; if none, it looks for a wedding_collaborators row
  matching their email and adopts that wedding instead of creating a new,
  empty one.
- weddings/guests/seating_tables/vendors/budget_items/gifts/tasks/day_of_slots
  are all owner-only today (SELECT + writes), so every one of their policies
  is updated to also accept collaborators via can_access_wedding(). The
  public /mesa/:slug guest page does NOT use these table-level policies at
  all -- it goes through the get_public_wedding()/find_my_table() SECURITY
  DEFINER functions added by a later migration, which are unaffected by
  this change.
*/

CREATE TABLE IF NOT EXISTS wedding_collaborators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  email text NOT NULL,
  invited_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (wedding_id, email)
);

ALTER TABLE wedding_collaborators ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_wedding_collaborators" ON wedding_collaborators;
CREATE POLICY "select_wedding_collaborators" ON wedding_collaborators FOR SELECT
  TO authenticated USING (
    lower(email) = lower(auth.jwt() ->> 'email')
    OR EXISTS (SELECT 1 FROM weddings w WHERE w.id = wedding_collaborators.wedding_id AND w.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_wedding_collaborators" ON wedding_collaborators;
CREATE POLICY "insert_wedding_collaborators" ON wedding_collaborators FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM weddings w WHERE w.id = wedding_collaborators.wedding_id AND w.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_wedding_collaborators" ON wedding_collaborators;
CREATE POLICY "delete_wedding_collaborators" ON wedding_collaborators FOR DELETE
  TO authenticated USING (
    lower(email) = lower(auth.jwt() ->> 'email')
    OR EXISTS (SELECT 1 FROM weddings w WHERE w.id = wedding_collaborators.wedding_id AND w.user_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_wedding_collaborators_wedding_id ON wedding_collaborators(wedding_id);
CREATE INDEX IF NOT EXISTS idx_wedding_collaborators_email ON wedding_collaborators(lower(email));

-- Helper: is the current user the owner of this wedding, or an invited collaborator on it?
CREATE OR REPLACE FUNCTION public.can_access_wedding(target_wedding_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM weddings w
    WHERE w.id = target_wedding_id
      AND (
        w.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM wedding_collaborators wc
          WHERE wc.wedding_id = w.id
            AND lower(wc.email) = lower(auth.jwt() ->> 'email')
        )
      )
  );
$$;

-- weddings: owners keep INSERT/DELETE; UPDATE now also allowed for collaborators
DROP POLICY IF EXISTS "update_own_wedding" ON weddings;
CREATE POLICY "update_own_wedding" ON weddings FOR UPDATE
  TO authenticated USING (public.can_access_wedding(id)) WITH CHECK (public.can_access_wedding(id));

-- guests: SELECT stays public (mesa page); writes now also allowed for collaborators
DROP POLICY IF EXISTS "insert_own_guests" ON guests;
CREATE POLICY "insert_own_guests" ON guests FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));

DROP POLICY IF EXISTS "update_own_guests" ON guests;
CREATE POLICY "update_own_guests" ON guests FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));

DROP POLICY IF EXISTS "delete_own_guests" ON guests;
CREATE POLICY "delete_own_guests" ON guests FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- seating_tables: SELECT stays public (mesa page); writes now also allowed for collaborators
DROP POLICY IF EXISTS "insert_own_seating_tables" ON seating_tables;
CREATE POLICY "insert_own_seating_tables" ON seating_tables FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));

DROP POLICY IF EXISTS "update_own_seating_tables" ON seating_tables;
CREATE POLICY "update_own_seating_tables" ON seating_tables FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));

DROP POLICY IF EXISTS "delete_own_seating_tables" ON seating_tables;
CREATE POLICY "delete_own_seating_tables" ON seating_tables FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- vendors: fully owner-only today -> now owner-or-collaborator
DROP POLICY IF EXISTS "select_own_vendors" ON vendors;
CREATE POLICY "select_own_vendors" ON vendors FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "insert_own_vendors" ON vendors;
CREATE POLICY "insert_own_vendors" ON vendors FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "update_own_vendors" ON vendors;
CREATE POLICY "update_own_vendors" ON vendors FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "delete_own_vendors" ON vendors;
CREATE POLICY "delete_own_vendors" ON vendors FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- budget_items
DROP POLICY IF EXISTS "select_own_budget_items" ON budget_items;
CREATE POLICY "select_own_budget_items" ON budget_items FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "insert_own_budget_items" ON budget_items;
CREATE POLICY "insert_own_budget_items" ON budget_items FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "update_own_budget_items" ON budget_items;
CREATE POLICY "update_own_budget_items" ON budget_items FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "delete_own_budget_items" ON budget_items;
CREATE POLICY "delete_own_budget_items" ON budget_items FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- gifts
DROP POLICY IF EXISTS "select_own_gifts" ON gifts;
CREATE POLICY "select_own_gifts" ON gifts FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "insert_own_gifts" ON gifts;
CREATE POLICY "insert_own_gifts" ON gifts FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "update_own_gifts" ON gifts;
CREATE POLICY "update_own_gifts" ON gifts FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "delete_own_gifts" ON gifts;
CREATE POLICY "delete_own_gifts" ON gifts FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- tasks
DROP POLICY IF EXISTS "select_own_tasks" ON tasks;
CREATE POLICY "select_own_tasks" ON tasks FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "insert_own_tasks" ON tasks;
CREATE POLICY "insert_own_tasks" ON tasks FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "update_own_tasks" ON tasks;
CREATE POLICY "update_own_tasks" ON tasks FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "delete_own_tasks" ON tasks;
CREATE POLICY "delete_own_tasks" ON tasks FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- day_of_slots
DROP POLICY IF EXISTS "select_own_day_of_slots" ON day_of_slots;
CREATE POLICY "select_own_day_of_slots" ON day_of_slots FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "insert_own_day_of_slots" ON day_of_slots;
CREATE POLICY "insert_own_day_of_slots" ON day_of_slots FOR INSERT
  TO authenticated WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "update_own_day_of_slots" ON day_of_slots;
CREATE POLICY "update_own_day_of_slots" ON day_of_slots FOR UPDATE
  TO authenticated USING (public.can_access_wedding(wedding_id)) WITH CHECK (public.can_access_wedding(wedding_id));
DROP POLICY IF EXISTS "delete_own_day_of_slots" ON day_of_slots;
CREATE POLICY "delete_own_day_of_slots" ON day_of_slots FOR DELETE
  TO authenticated USING (public.can_access_wedding(wedding_id));

-- FOLLOW-UP FIX: a later security migration replaced weddings/guests/seating_tables'
-- SELECT policies with strict owner-only access (select_own_wedding, select_own_guests,
-- select_own_seating_tables), which predates this collaboration feature. Collaborators
-- need read access too, via the same can_access_wedding() helper (never fully public —
-- that was the leak the security migration fixed).
DROP POLICY IF EXISTS "select_own_wedding" ON weddings;
CREATE POLICY "select_own_wedding" ON weddings FOR SELECT
  TO authenticated USING (public.can_access_wedding(id));

DROP POLICY IF EXISTS "select_own_guests" ON guests;
CREATE POLICY "select_own_guests" ON guests FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));

DROP POLICY IF EXISTS "select_own_seating_tables" ON seating_tables;
CREATE POLICY "select_own_seating_tables" ON seating_tables FOR SELECT
  TO authenticated USING (public.can_access_wedding(wedding_id));
