import { supabase } from '@/lib/supabase';
import type { Guest, GuestInput } from '@/types/guest';

function mapRow(row: Record<string, unknown>): Guest {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    firstName: row.first_name as string,
    lastName: row.last_name as string,
    email: (row.email as string) ?? '',
    phone: (row.phone as string) ?? '',
    side: (row.side as Guest['side']) ?? 'bride',
    relationship: (row.relationship as Guest['relationship']) ?? 'other',
    groupTag: (row.group_tag as string) ?? '',
    isChild: (row.is_child as boolean) ?? false,
    plusOneAllowed: (row.plus_one_allowed as boolean) ?? false,
    plusOneName: (row.plus_one_name as string) ?? null,
    dietaryRestrictions: (row.dietary_restrictions as Guest['dietaryRestrictions']) ?? [],
    needsAccommodation: (row.needs_accommodation as boolean) ?? false,
    needsTransport: (row.needs_transport as boolean) ?? false,
    notes: (row.notes as string) ?? '',
    rsvpStatus: (row.rsvp_status as Guest['rsvpStatus']) ?? 'pending',
    rsvpDate: (row.rsvp_date as string) ?? null,
    menuChoice: (row.menu_choice as string) ?? null,
    tableId: (row.table_id as string) ?? null,
    giftId: (row.gift_id as string) ?? null,
  };
}

export async function listGuests(weddingId: string): Promise<Guest[]> {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function getGuest(id: string): Promise<Guest | null> {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data) : null;
}

export async function createGuest(weddingId: string, input: GuestInput): Promise<Guest> {
  const { data, error } = await supabase
    .from('guests')
    .insert({
      wedding_id: weddingId,
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
      phone: input.phone,
      side: input.side,
      relationship: input.relationship,
      group_tag: input.groupTag,
      is_child: input.isChild,
      plus_one_allowed: input.plusOneAllowed,
      plus_one_name: input.plusOneName,
      dietary_restrictions: input.dietaryRestrictions,
      needs_accommodation: input.needsAccommodation,
      needs_transport: input.needsTransport,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateGuest(id: string, patch: Partial<Guest>): Promise<Guest> {
  const row: Record<string, unknown> = {};
  if (patch.firstName !== undefined) row.first_name = patch.firstName;
  if (patch.lastName !== undefined) row.last_name = patch.lastName;
  if (patch.email !== undefined) row.email = patch.email;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.side !== undefined) row.side = patch.side;
  if (patch.relationship !== undefined) row.relationship = patch.relationship;
  if (patch.groupTag !== undefined) row.group_tag = patch.groupTag;
  if (patch.isChild !== undefined) row.is_child = patch.isChild;
  if (patch.plusOneAllowed !== undefined) row.plus_one_allowed = patch.plusOneAllowed;
  if (patch.plusOneName !== undefined) row.plus_one_name = patch.plusOneName;
  if (patch.dietaryRestrictions !== undefined) row.dietary_restrictions = patch.dietaryRestrictions;
  if (patch.needsAccommodation !== undefined) row.needs_accommodation = patch.needsAccommodation;
  if (patch.needsTransport !== undefined) row.needs_transport = patch.needsTransport;
  if (patch.notes !== undefined) row.notes = patch.notes;
  if (patch.rsvpStatus !== undefined) row.rsvp_status = patch.rsvpStatus;
  if (patch.rsvpDate !== undefined) row.rsvp_date = patch.rsvpDate;
  if (patch.menuChoice !== undefined) row.menu_choice = patch.menuChoice;
  if (patch.tableId !== undefined) row.table_id = patch.tableId;

  const { data, error } = await supabase
    .from('guests')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteGuest(id: string): Promise<void> {
  const { error } = await supabase.from('guests').delete().eq('id', id);
  if (error) throw error;
}

export async function updateRSVP(
  id: string,
  status: Guest['rsvpStatus'],
  menuChoice?: string | null
): Promise<Guest> {
  const patch: Partial<Guest> = {
    rsvpStatus: status,
    rsvpDate: status === 'pending' ? null : new Date().toISOString(),
    menuChoice: status === 'confirmed' ? menuChoice ?? null : null,
  };
  return updateGuest(id, patch);
}

export async function assignTable(id: string, tableId: string | null): Promise<Guest> {
  return updateGuest(id, { tableId });
}


