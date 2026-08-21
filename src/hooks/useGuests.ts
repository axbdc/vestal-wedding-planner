import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as guestService from '@/services/guests';
import type { GuestInput } from '@/types/guest';

export function useGuests(weddingId: string) {
  return useQuery({
    queryKey: ['guests', weddingId],
    queryFn: () => guestService.listGuests(weddingId),
  });
}

export function useGuest(id: string | undefined) {
  return useQuery({
    queryKey: ['guest', id],
    queryFn: () => (id ? guestService.getGuest(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

export function useCreateGuest(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GuestInput) => guestService.createGuest(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', weddingId] }),
  });
}

export function useUpdateGuest(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/guest').Guest> }) =>
      guestService.updateGuest(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', weddingId] }),
  });
}

export function useDeleteGuest(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => guestService.deleteGuest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', weddingId] }),
  });
}

export function useUpdateRSVP(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, menuChoice }: { id: string; status: 'pending' | 'confirmed' | 'declined'; menuChoice?: string | null }) =>
      guestService.updateRSVP(id, status, menuChoice),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', weddingId] }),
  });
}

export function useAssignTable(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tableId }: { id: string; tableId: string | null }) =>
      guestService.assignTable(id, tableId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guests', weddingId] }),
  });
}
