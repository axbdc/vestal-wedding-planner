import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as collaboratorService from '@/services/collaborators';

export function useCollaborators(weddingId: string) {
  return useQuery({
    queryKey: ['collaborators', weddingId],
    queryFn: () => collaboratorService.listCollaborators(weddingId),
    enabled: !!weddingId,
  });
}

export function useInviteCollaborator(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => collaboratorService.inviteCollaborator(weddingId, email),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['collaborators', weddingId] }),
  });
}

export function useRemoveCollaborator(weddingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => collaboratorService.removeCollaborator(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['collaborators', weddingId] }),
  });
}
