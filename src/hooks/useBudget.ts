import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as budgetService from '@/services/budget';
import type { BudgetItemInput } from '@/types/budget';

export function useBudgetItems(weddingId: string) {
  return useQuery({
    queryKey: ['budget', weddingId],
    queryFn: () => budgetService.listBudgetItems(weddingId),
  });
}

export function useCreateBudgetItem(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BudgetItemInput) => budgetService.createBudgetItem(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', weddingId] }),
  });
}

export function useUpdateBudgetItem(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/budget').BudgetItem> }) =>
      budgetService.updateBudgetItem(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', weddingId] }),
  });
}

export function useDeleteBudgetItem(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => budgetService.deleteBudgetItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget', weddingId] }),
  });
}
