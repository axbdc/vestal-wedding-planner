import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as seatingService from '@/services/seating';
import type { SeatingTableInput } from '@/types/seating';

export function useTables(weddingId: string) {
  return useQuery({
    queryKey: ['tables', weddingId],
    queryFn: () => seatingService.listTables(weddingId),
  });
}

export function useCreateTable(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SeatingTableInput) => seatingService.createTable(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables', weddingId] }),
  });
}

export function useUpdateTable(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/seating').SeatingTable> }) =>
      seatingService.updateTable(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables', weddingId] }),
  });
}

export function useDeleteTable(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => seatingService.deleteTable(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables', weddingId] }),
  });
}

export function useAssignGuest(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ tableId, guestId }: { tableId: string; guestId: string }) =>
      seatingService.assignGuestToTable(tableId, guestId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tables', weddingId] });
      qc.invalidateQueries({ queryKey: ['guests', weddingId] });
    },
  });
}

export function useUnassignGuest(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (guestId: string) => seatingService.unassignGuest(guestId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tables', weddingId] });
      qc.invalidateQueries({ queryKey: ['guests', weddingId] });
    },
  });
}
