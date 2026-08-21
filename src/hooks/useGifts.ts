import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as giftService from '@/services/gifts';
import type { GiftInput } from '@/types/gift';

export function useGifts(weddingId: string) {
  return useQuery({
    queryKey: ['gifts', weddingId],
    queryFn: () => giftService.listGifts(weddingId),
  });
}

export function useCreateGift(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GiftInput) => giftService.createGift(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gifts', weddingId] }),
  });
}

export function useUpdateGift(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/gift').Gift> }) =>
      giftService.updateGift(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gifts', weddingId] }),
  });
}

export function useDeleteGift(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftService.deleteGift(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gifts', weddingId] }),
  });
}
