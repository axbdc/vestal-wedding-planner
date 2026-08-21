import { supabase } from '@/lib/supabase';
import type { DayOfSlot, DayOfSlotInput } from '@/types/dayOf';

function mapRow(row: Record<string, unknown>): DayOfSlot {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    time: (row.time as string) ?? '',
    activity: (row.activity as string) ?? '',
    location: (row.location as string) ?? '',
    responsible: (row.responsible as string) ?? '',
    notes: (row.notes as string) ?? '',
  };
}

export async function listSlots(weddingId: string): Promise<DayOfSlot[]> {
  const { data, error } = await supabase
    .from('day_of_slots')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('time', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function createSlot(weddingId: string, input: DayOfSlotInput): Promise<DayOfSlot> {
  const { data, error } = await supabase
    .from('day_of_slots')
    .insert({
      wedding_id: weddingId,
      time: input.time,
      activity: input.activity,
      location: input.location,
      responsible: input.responsible,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateSlot(id: string, patch: Partial<DayOfSlot>): Promise<DayOfSlot> {
  const row: Record<string, unknown> = {};
  if (patch.time !== undefined) row.time = patch.time;
  if (patch.activity !== undefined) row.activity = patch.activity;
  if (patch.location !== undefined) row.location = patch.location;
  if (patch.responsible !== undefined) row.responsible = patch.responsible;
  if (patch.notes !== undefined) row.notes = patch.notes;

  const { data, error } = await supabase
    .from('day_of_slots')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteSlot(id: string): Promise<void> {
  const { error } = await supabase.from('day_of_slots').delete().eq('id', id);
  if (error) throw error;
}
