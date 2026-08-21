import { supabase } from '@/lib/supabase';

export interface Collaborator {
  id: string;
  weddingId: string;
  email: string;
  createdAt: string;
}

function mapRow(row: Record<string, unknown>): Collaborator {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    email: row.email as string,
    createdAt: row.created_at as string,
  };
}

export async function listCollaborators(weddingId: string): Promise<Collaborator[]> {
  const { data, error } = await supabase
    .from('wedding_collaborators')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function inviteCollaborator(weddingId: string, email: string): Promise<Collaborator> {
  const { data, error } = await supabase
    .from('wedding_collaborators')
    .insert({ wedding_id: weddingId, email: email.trim().toLowerCase() })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function removeCollaborator(id: string): Promise<void> {
  const { error } = await supabase.from('wedding_collaborators').delete().eq('id', id);
  if (error) throw error;
}
