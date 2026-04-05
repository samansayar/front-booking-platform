// src/constants/staff.queryKeys.ts

export const staffQueryKeys = {
    all: ['staff'] as const,

    invitations: () => [...staffQueryKeys.all, 'invitations'] as const,
    myInvitations: () => [...staffQueryKeys.invitations(), 'me'] as const,

    salonStaff: () => [...staffQueryKeys.all, 'salon'] as const,
    salonStaffById: (salonId: string) =>
      [...staffQueryKeys.salonStaff(), salonId] as const,

    permissions: () => [...staffQueryKeys.all, 'permissions'] as const,
    staffPermissions: (staffId: string) =>
      [...staffQueryKeys.permissions(), staffId] as const,
  } as const;
