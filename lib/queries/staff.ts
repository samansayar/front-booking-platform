// src/hooks/staff.query.ts

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  fetchMyInvitations,
  fetchSalonStaff,
  inviteStaff,
  respondInvitation,
  updateStaffPermissions,
  updateStaffRole,
  updateStaffStatus,
  removeStaff,
  cancelInvitation,
  resendInvitation,
  fetchMyInvitationsBySalonId,
  fetchMySalons,
} from "../api/staff.api"
import { useAuthStore } from "../store/auth-store"
import {
  InvitationStatus,
  type InviteStaffDto,
  type RespondInvitationDto,
  type StaffInvitation,
  type StaffMember,
  type UpdatePermissionsDto,
} from "@/lib/types"

// ─────────────────────────────────────────────
// Query Keys - مرکزی و ثابت
// ─────────────────────────────────────────────
export const staffKeys = {
  myInvitations: (token: string | null) =>
    ["staff-invitations-me", token] as const,

  myInvitationsBySalon: (token: string | null, salonId: string) =>
    ["staff-invitations-by-salon", token, salonId] as const,

  myStaffByToken: (token: string | null) =>
    ["my-staff-by-userId", token] as const,

  salonStaff: (salonId: string) =>
    ["staff-salon", salonId] as const,
} as const

// ─────────────────────────────────────────────
// GET: دریافت دعوت‌نامه‌های من
// ─────────────────────────────────────────────
export function useMyInvitationsQuery(isOpen: boolean) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: staffKeys.myInvitations(token),
    queryFn: () => fetchMyInvitations(token!),
    enabled: !!token && isOpen,
    staleTime: 30000,
  })
}

export function useStaffMyByTokenQuery(isOpen: boolean) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: staffKeys.myStaffByToken(token),
    queryFn: () => fetchMySalons(token!),
    enabled: !!token && isOpen,
    staleTime: 30000,
  })
}

export function useMyInvitationsBySalonIdQuery(salonId: string) {
  const token = useAuthStore((s) => s.token);

  return useQuery({
    queryKey: staffKeys.myInvitationsBySalon(token, salonId),
    queryFn: () => fetchMyInvitationsBySalonId(token!, salonId),
    enabled: !!token && !!salonId,
    staleTime: 30000,
  });
}

// ─────────────────────────────────────────────
// GET: دریافت پرسنل تایید شده یک سالن
// این route نیاز به auth ندارد (public)
// ─────────────────────────────────────────────
export function useSalonStaffQuery(salonId: string) {
  return useQuery({
    queryKey: staffKeys.salonStaff(salonId),
    queryFn: () => fetchSalonStaff(salonId),
    enabled: !!salonId,
    staleTime: 60000,
  })
}

// ─────────────────────────────────────────────
// MUTATION: دعوت پرسنل جدید
// ─────────────────────────────────────────────
export function useInviteStaffMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dto: InviteStaffDto) => inviteStaff(token!, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(variables.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: قبول یا رد دعوت‌نامه (با Optimistic Update)
// ─────────────────────────────────────────────
export function useRespondInvitationMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RespondInvitationDto }) =>
      respondInvitation(token!, id, dto),

    onMutate: async ({ id, dto }) => {
      await queryClient.cancelQueries({
        queryKey: staffKeys.myInvitations(token),
      })

      const previousInvitations = queryClient.getQueryData<StaffInvitation[]>(
        staffKeys.myInvitations(token)
      )

      queryClient.setQueryData<StaffInvitation[]>(
        staffKeys.myInvitations(token),
        (old) =>
          old?.map((inv) =>
            inv.id === id ? { ...inv, status: dto.status } : inv
          ) ?? []
      )

      return { previousInvitations }
    },

    onSuccess: (updatedInvitation) => {
      if (updatedInvitation.status === InvitationStatus.ACCEPTED) {
        queryClient.invalidateQueries({
          queryKey: staffKeys.salonStaff(updatedInvitation.salonId),
        })
      }
    },

    onError: (_error, _variables, context) => {
      if (context?.previousInvitations) {
        queryClient.setQueryData(
          staffKeys.myInvitations(token),
          context.previousInvitations
        )
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.myInvitations(token),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: آپدیت دسترسی‌های پرسنل (با Optimistic Update)
// ─────────────────────────────────────────────
export function useUpdatePermissionsMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      staffId,
      dto,
    }: {
      staffId: string
      salonId: string
      dto: UpdatePermissionsDto
    }) => updateStaffPermissions(token!, staffId, dto),

    onMutate: async ({ staffId, salonId, dto }) => {
      await queryClient.cancelQueries({
        queryKey: staffKeys.salonStaff(salonId),
      })

      const previousStaff = queryClient.getQueryData<StaffMember[]>(
        staffKeys.salonStaff(salonId)
      )

      queryClient.setQueryData<StaffMember[]>(
        staffKeys.salonStaff(salonId),
        (old) =>
          old?.map((member) =>
            member.id === staffId
              ? { ...member, permissions: dto.permissions }
              : member
          ) ?? []
      )

      return { previousStaff, salonId }
    },

    onError: (_error, _variables, context) => {
      if (context?.previousStaff) {
        queryClient.setQueryData(
          staffKeys.salonStaff(context.salonId),
          context.previousStaff
        )
      }
    },

    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(variables.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: تغییر نقش پرسنل
// ─────────────────────────────────────────────
export function useUpdateStaffRoleMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ staffId, role }: { staffId: string; role: "STAFF" | "MANAGER" }) =>
      updateStaffRole(staffId,role,token!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(data.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: تغییر وضعیت پرسنل
// ─────────────────────────────────────────────
export function useUpdateStaffStatusMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ staffId, status }: { staffId: string; status: "ACCEPTED" | "REJECTED" }) =>
      updateStaffStatus(staffId,status,token!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(data.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: حذف پرسنل
// ─────────────────────────────────────────────
export function useRemoveStaffMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ staffId, salonId }: { staffId: string; salonId: string }) =>
      removeStaff(staffId, token!),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(variables.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: لغو دعوت‌نامه
// ─────────────────────────────────────────────
export function useCancelInvitationMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ invitationId, salonId }: { invitationId: string; salonId: string }) =>
      cancelInvitation(token!, invitationId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(variables.salonId),
      })
    },
  })
}

// ─────────────────────────────────────────────
// MUTATION: ارسال مجدد دعوت‌نامه
// ─────────────────────────────────────────────
export function useResendInvitationMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (invitationId: string) => resendInvitation(invitationId,token!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.salonStaff(data.salonId),
      })
    },
  })
}
