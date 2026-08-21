import { supabase } from '@/lib/supabase';
import type { Vendor, VendorInput } from '@/types/vendor';

function mapRow(row: Record<string, unknown>): Vendor {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    name: (row.name as string) ?? '',
    category: row.category as Vendor['category'],
    status: row.status as Vendor['status'],
    quotedPrice: (row.quoted_price as number) ?? 0,
    depositPaid: (row.deposit_paid as number) ?? 0,
    contactEmail: (row.contact_email as string) ?? '',
    contactPhone: (row.contact_phone as string) ?? '',
    website: (row.website as string) ?? null,
    instagram: (row.instagram as string) ?? null,
    contractFileName: (row.contract_file_name as string) ?? null,
    notes: (row.notes as string) ?? '',
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
  };
}

export async function listVendors(weddingId: string): Promise<Vendor[]> {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function getVendor(id: string): Promise<Vendor | null> {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data) : null;
}

export async function createVendor(weddingId: string, input: VendorInput): Promise<Vendor> {
  const { data, error } = await supabase
    .from('vendors')
    .insert({
      wedding_id: weddingId,
      name: input.name,
      category: input.category,
      status: input.status,
      quoted_price: input.quotedPrice,
      deposit_paid: input.depositPaid,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone,
      website: input.website,
      instagram: input.instagram,
      contract_file_name: input.contractFileName,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateVendor(id: string, patch: Partial<Vendor>): Promise<Vendor> {
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.quotedPrice !== undefined) row.quoted_price = patch.quotedPrice;
  if (patch.depositPaid !== undefined) row.deposit_paid = patch.depositPaid;
  if (patch.contactEmail !== undefined) row.contact_email = patch.contactEmail;
  if (patch.contactPhone !== undefined) row.contact_phone = patch.contactPhone;
  if (patch.website !== undefined) row.website = patch.website;
  if (patch.instagram !== undefined) row.instagram = patch.instagram;
  if (patch.contractFileName !== undefined) row.contract_file_name = patch.contractFileName;
  if (patch.notes !== undefined) row.notes = patch.notes;

  const { data, error } = await supabase
    .from('vendors')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteVendor(id: string): Promise<void> {
  const { error } = await supabase.from('vendors').delete().eq('id', id);
  if (error) throw error;
}
