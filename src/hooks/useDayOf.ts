import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as dayOfService from '@/services/dayOf';
import type { DayOfSlotInput } from '@/types/dayOf';

export function useDayOfSlots(weddingId: string) {
  return useQuery({
    queryKey: ['dayOf', weddingId],
    queryFn: () => dayOfService.listSlots(weddingId),
  });
}

export function useCreateSlot(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DayOfSlotInput) => dayOfService.createSlot(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dayOf', weddingId] }),
  });
}

export function useUpdateSlot(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/dayOf').DayOfSlot> }) =>
      dayOfService.updateSlot(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dayOf', weddingId] }),
  });
}

export function useDeleteSlot(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => dayOfService.deleteSlot(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dayOf', weddingId] }),
  });
}
