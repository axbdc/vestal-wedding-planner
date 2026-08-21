import { supabase } from '@/lib/supabase';
import type { TodoTask, TodoTaskInput } from '@/types/todo';

function mapRow(row: Record<string, unknown>): TodoTask {
  return {
    id: row.id as string,
    weddingId: row.wedding_id as string,
    title: (row.title as string) ?? '',
    description: (row.description as string) ?? '',
    category: (row.category as string) ?? '',
    assignee: row.assignee as TodoTask['assignee'],
    dueDate: (row.due_date as string) ?? '',
    done: (row.done as boolean) ?? false,
    phase: row.phase as TodoTask['phase'],
  };
}

export async function listTasks(weddingId: string): Promise<TodoTask[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('due_date', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function createTask(weddingId: string, input: TodoTaskInput): Promise<TodoTask> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      wedding_id: weddingId,
      title: input.title,
      description: input.description,
      category: input.category,
      assignee: input.assignee,
      due_date: input.dueDate,
      done: input.done,
      phase: input.phase,
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateTask(id: string, patch: Partial<TodoTask>): Promise<TodoTask> {
  const row: Record<string, unknown> = {};
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.assignee !== undefined) row.assignee = patch.assignee;
  if (patch.dueDate !== undefined) row.due_date = patch.dueDate;
  if (patch.done !== undefined) row.done = patch.done;
  if (patch.phase !== undefined) row.phase = patch.phase;

  const { data, error } = await supabase
    .from('tasks')
    .update(row)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleTask(id: string, done: boolean): Promise<TodoTask> {
  return updateTask(id, { done });
}
