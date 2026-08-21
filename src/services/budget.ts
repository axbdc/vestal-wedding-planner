import { supabase } from '@/lib/supabase';
import type { BudgetItem, BudgetItemInput } from '@/types/budget';

function mapRow(row: Record<string, unknown>): BudgetItem {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    category: row.category as BudgetItem['category'],
    description: (row.description as string) ?? '',
    vendorId: (row.vendor_id as string) ?? null,
    estimated: (row.estimated as number) ?? 0,
    actual: (row.actual as number) ?? 0,
    deposit: (row.deposit as number) ?? 0,
    balance: (row.balance as number) ?? 0,
    paidDate: (row.paid_date as string) ?? null,
    paymentMethod: (row.payment_method as BudgetItem['paymentMethod']) ?? null,
    notes: (row.notes as string) ?? '',
  };
}

export async function listBudgetItems(weddingId: string): Promise<BudgetItem[]> {
  const { data, error } = await supabase
    .from('budget_items')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function createBudgetItem(weddingId: string, input: BudgetItemInput): Promise<BudgetItem> {
  const { data, error } = await supabase
    .from('budget_items')
    .insert({
      wedding_id: weddingId,
      category: input.category,
      description: input.description,
      vendor_id: input.vendorId,
      estimated: input.estimated,
      actual: input.actual,
      deposit: input.deposit,
      balance: input.balance,
      paid_date: input.paidDate,
      payment_method: input.paymentMethod,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateBudgetItem(id: string, patch: Partial<BudgetItem>): Promise<BudgetItem> {
  const row: Record<string, unknown> = {};
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.vendorId !== undefined) row.vendor_id = patch.vendorId;
  if (patch.estimated !== undefined) row.estimated = patch.estimated;
  if (patch.actual !== undefined) row.actual = patch.actual;
  if (patch.deposit !== undefined) row.deposit = patch.deposit;
  if (patch.balance !== undefined) row.balance = patch.balance;
  if (patch.paidDate !== undefined) row.paid_date = patch.paidDate;
  if (patch.paymentMethod !== undefined) row.payment_method = patch.paymentMethod;
  if (patch.notes !== undefined) row.notes = patch.notes;

  const { data, error } = await supabase
    .from('budget_items')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteBudgetItem(id: string): Promise<void> {
  const { error } = await supabase.from('budget_items').delete().eq('id', id);
  if (error) throw error;
}
