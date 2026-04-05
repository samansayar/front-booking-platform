// src/hooks/staff/useInviteStaff.ts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InviteStaffDto } from '@/lib/types';
import { staffQueryKeys } from '@/lib/queries/staff.queryKeys';

export const useInviteStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: InviteStaffDto) => staffApi.inviteStaff(dto),

    onSuccess: (_, variables) => {
      // بعد از دعوت موفق، لیست پرسنل سالن را invalidate کن
      queryClient.invalidateQueries({
        queryKey: staffQueryKeys.salonStaffById(variables.salonId),
      });
    },

    onError: (error) => {
      console.error('[useInviteStaff] Error:', error);
    },
  });
};
