import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as vendorService from '@/services/vendors';
import type { VendorInput } from '@/types/vendor';

export function useVendors(weddingId: string) {
  return useQuery({
    queryKey: ['vendors', weddingId],
    queryFn: () => vendorService.listVendors(weddingId),
  });
}

export function useVendor(id: string | undefined) {
  return useQuery({
    queryKey: ['vendor', id],
    queryFn: () => (id ? vendorService.getVendor(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

export function useCreateVendor(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VendorInput) => vendorService.createVendor(weddingId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', weddingId] }),
  });
}

export function useUpdateVendor(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<import('@/types/vendor').Vendor> }) =>
      vendorService.updateVendor(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', weddingId] }),
  });
}

export function useDeleteVendor(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vendorService.deleteVendor(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors', weddingId] }),
  });
}
