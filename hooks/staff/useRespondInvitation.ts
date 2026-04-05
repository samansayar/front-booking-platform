// src/hooks/staff/useRespondInvitation.ts

import { fetchSalonStaff, respondInvitation } from '@/lib/api/staff.api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMyInvitations } from './useMyInvitations';
import { InvitationStatus, StaffInvitation } from '@/lib/types';
import { useMyInvitationsQuery } from '@/lib/queries/staff';

export const useRespondInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RespondInvitationDto }) =>
      respondInvitation(id, dto),

    // Optimistic Update - فوری UI را بروز کن
    onMutate: async ({ id, dto }) => {
      // لغو refetch های در حال اجرا
      await queryClient.cancelQueries({
        queryKey: useMyInvitations(),
      });

      // snapshot قبلی را ذخیره کن
      const previousInvitations = queryClient.getQueryData<StaffInvitation[]>(
        useMyInvitationsQuery()
      );

      // بروزرسانی optimistic
      queryClient.setQueryData<StaffInvitation[]>(
        useMyInvitationsQuery(),
        (old) =>
          old?.map((inv) =>
            inv.id === id ? { ...inv, status: dto.status } : inv
          ) ?? []
      );

      return { previousInvitations };
    },

    onSuccess: (updatedInvitation) => {
      // اگر قبول شد، لیست پرسنل آن سالن را هم بروز کن
      if (updatedInvitation.status === InvitationStatus.ACCEPTED) {
        queryClient.invalidateQueries({
          queryKey: fetchSalonStaff(updatedInvitation.salonId),
        });
      }
    },

    // rollback در صورت خطا
    onError: (error, _, context) => {
      if (context?.previousInvitations) {
        queryClient.setQueryData(
          useMyInvitationsQuery(),
          context.previousInvitations
        );
      }
      console.error('[useRespondInvitation] Error:', error);
    },

    onSettled: () => {
      // در هر صورت آخر sync کن
      queryClient.invalidateQueries({
        queryKey: staffQueryKeys.myInvitations(),
      });
    },
  });
};
