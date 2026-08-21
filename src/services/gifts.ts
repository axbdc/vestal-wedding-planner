import { supabase } from '@/lib/supabase';
import type { Gift, GiftInput } from '@/types/gift';

function mapRow(row: Record<string, unknown>): Gift {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    itemName: (row.item_name as string) ?? '',
    link: (row.link as string) ?? null,
    store: (row.store as string) ?? '',
    estimatedPrice: (row.estimated_price as number) ?? 0,
    status: row.status as Gift['status'],
    givenByGuestId: (row.given_by_guest_id as string) ?? null,
    dateReceived: (row.date_received as string) ?? null,
    isPublic: (row.is_public as boolean) ?? true,
  };
}

export async function listGifts(weddingId: string): Promise<Gift[]> {
  const { data, error } = await supabase
    .from('gifts')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function createGift(weddingId: string, input: GiftInput): Promise<Gift> {
  const { data, error } = await supabase
    .from('gifts')
    .insert({
      wedding_id: weddingId,
      item_name: input.itemName,
      link: input.link,
      store: input.store,
      estimated_price: input.estimatedPrice,
      status: input.status,
      given_by_guest_id: input.givenByGuestId,
      date_received: input.dateReceived,
      is_public: input.isPublic,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateGift(id: string, patch: Partial<Gift>): Promise<Gift> {
  const row: Record<string, unknown> = {};
  if (patch.itemName !== undefined) row.item_name = patch.itemName;
  if (patch.link !== undefined) row.link = patch.link;
  if (patch.store !== undefined) row.store = patch.store;
  if (patch.estimatedPrice !== undefined) row.estimated_price = patch.estimatedPrice;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.givenByGuestId !== undefined) row.given_by_guest_id = patch.givenByGuestId;
  if (patch.dateReceived !== undefined) row.date_received = patch.dateReceived;
  if (patch.isPublic !== undefined) row.is_public = patch.isPublic;

  const { data, error } = await supabase
    .from('gifts')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteGift(id: string): Promise<void> {
  const { error } = await supabase.from('gifts').delete().eq('id', id);
  if (error) throw error;
}
