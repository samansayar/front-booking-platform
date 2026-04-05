// src/hooks/staff/useUpdatePermissions.ts

import { fetchSalonStaff, updateStaffPermissions } from '@/lib/api/staff.api';
import { useAuthStore } from '@/lib/store/auth-store';
import { StaffMember, UpdatePermissionsDto } from '@/lib/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';


interface UpdatePermissionsVariables {
  staffId: string;
  salonId: string;
  dto: UpdatePermissionsDto;
}

export const useUpdatePermissions = () => {
  const queryClient = useQueryClient();
const token = useAuthStore(token => token.token || "");
  return useMutation({
    mutationFn: ({ staffId, dto }: UpdatePermissionsVariables) =>
      updateStaffPermissions(token,staffId, dto),

    // Optimistic Update برای UX بهتر
    onMutate: async ({ staffId, salonId, dto }) => {
      await queryClient.cancelQueries({
        queryKey: fetchSalonStaff(salonId) as any,
      });

      const previousStaff = queryClient.getQueryData<StaffMember[]>(
        fetchSalonStaff(salonId) as any
      );

      // بروزرسانی فوری permission ها در cache
      queryClient.setQueryData<StaffMember[]>(
        fetchSalonStaff(salonId),
        (old) =>
          old?.map((member) =>
            member.id === staffId
              ? { ...member, permissions: dto.permissions }
              : member
          ) ?? []
      );

      return { previousStaff, salonId };
    },

    onError: (error, _, context) => {
      if (context?.previousStaff && context?.salonId) {
        queryClient.setQueryData(
            fetchSalonStaff(context.salonId),
          context.previousStaff
        );
      }
      console.error('[useUpdatePermissions] Error:', error);
    },

    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({
        queryKey:  fetchSalonStaff(variables.salonId),
      });
    },
  });
};
