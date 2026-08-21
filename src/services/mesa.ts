import { supabase } from '@/lib/supabase';

export interface PublicWedding {
  brideName: string;
  groomName: string;
  weddingDate: string;
  venue: string;
  hashtag: string;
}

export interface MesaResult {
  found: boolean;
  guest?: {
    firstName: string;
    lastName: string;
    rsvpStatus: 'pending' | 'confirmed' | 'declined';
    menuChoice: string | null;
    plusOneName: string | null;
  };
  table?: {
    name: string;
    shape: string;
    capacity: number;
  } | null;
  tablemates?: { firstName: string; lastName: string }[];
}

export async function getPublicWedding(slug: string): Promise<PublicWedding | null> {
  const { data, error } = await supabase.rpc('get_public_wedding', { p_slug: slug });
  if (error) throw error;
  return (data as PublicWedding | null) ?? null;
}

export async function findMyTable(slug: string, guestName: string): Promise<MesaResult> {
  const { data, error } = await supabase.rpc('find_my_table', { p_slug: slug, p_guest_name: guestName });
  if (error) throw error;
  return (data as MesaResult) ?? { found: false };
}
