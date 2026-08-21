import { supabase } from '@/lib/supabase';
import type { SeatingTable, SeatingTableInput } from '@/types/seating';

function mapRow(row: Record<string, unknown>): SeatingTable {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    name: row.name as string,
    capacity: row.capacity as number,
    shape: row.shape as SeatingTable['shape'],
    positionX: row.position_x as number,
    positionY: row.position_y as number,
    guestIds: [],
  };
}

export async function listTables(weddingId: string): Promise<SeatingTable[]> {
  const { data: tables, error } = await supabase
    .from('seating_tables')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: true });
  if (error) throw error;

  const { data: guests, error: guestError } = await supabase
    .from('guests')
    .select('id, table_id')
    .eq('wedding_id', weddingId)
    .not('table_id', 'is', null);
  if (guestError) throw guestError;

  const guestMap = new Map<string, string[]>();
  for (const g of guests ?? []) {
    const list = guestMap.get(g.table_id as string) ?? [];
    list.push(g.id as string);
    guestMap.set(g.table_id as string, list);
  }

  return (tables ?? []).map((t) => ({
    ...mapRow(t),
    guestIds: guestMap.get(t.id) ?? [],
  }));
}

export async function createTable(weddingId: string, input: SeatingTableInput): Promise<SeatingTable> {
  const { data, error } = await supabase
    .from('seating_tables')
    .insert({
      wedding_id: weddingId,
      name: input.name,
      capacity: input.capacity,
      shape: input.shape,
      position_x: input.positionX,
      position_y: input.positionY,
    })
    .select()
    .single();
  if (error) throw error;
  return { ...mapRow(data), guestIds: [] };
}

export async function updateTable(id: string, patch: Partial<SeatingTable>): Promise<SeatingTable> {
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.capacity !== undefined) row.capacity = patch.capacity;
  if (patch.shape !== undefined) row.shape = patch.shape;
  if (patch.positionX !== undefined) row.position_x = patch.positionX;
  if (patch.positionY !== undefined) row.position_y = patch.positionY;

  const { data, error } = await supabase
    .from('seating_tables')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteTable(id: string): Promise<void> {
  const { error } = await supabase.from('seating_tables').delete().eq('id', id);
  if (error) throw error;
}

export async function assignGuestToTable(tableId: string, guestId: string): Promise<void> {
  const { error } = await supabase
    .from('guests')
    .update({ table_id: tableId })
    .eq('id', guestId);
  if (error) throw error;
}

export async function unassignGuest(guestId: string): Promise<void> {
  const { error } = await supabase
    .from('guests')
    .update({ table_id: null })
    .eq('id', guestId);
  if (error) throw error;
}
