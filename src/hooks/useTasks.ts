import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as taskService from '@/services/tasks';
import type { TodoTaskInput } from '@/types/todo';

export function useTasks(weddingId: string) {
  return useQuery({
    queryKey: ['tasks', weddingId],
    queryFn: () => taskService.listTasks(weddingId),
  });
}

export function useCreateTask(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TodoTaskInput) => taskService.createTask(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', weddingId] }),
  });
}

export function useUpdateTask(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/todo').TodoTask> }) =>
      taskService.updateTask(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', weddingId] }),
  });
}

export function useToggleTask(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      taskService.toggleTask(id, done),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', weddingId] }),
  });
}

export function useDeleteTask(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', weddingId] }),
  });
}
