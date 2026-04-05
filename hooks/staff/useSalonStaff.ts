// src/hooks/staff/useSalonStaff.ts

import { useQuery } from '@tanstack/react-query';
import { staffApi } from '@/api/staff.api';
import { staffQueryKeys } from '@/constants/staff.queryKeys';

interface UseSalonStaffOptions {
  enabled?: boolean;
}

export const useSalonStaff = (
  salonId: string,
  options: UseSalonStaffOptions = {}
) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: staffQueryKeys.salonStaffById(salonId),
    queryFn: () => staffApi.getSalonStaff(salonId),

    // فقط وقتی salonId معتبر است اجرا شود
    enabled: enabled && !!salonId,

    // لیست پرسنل کمتر تغییر میکند، 3 دقیقه stale
    staleTime: 3 * 60 * 1000,

    gcTime: 15 * 60 * 1000,

    retry: 2,

    // در نوبت‌دهی نیاز به دقت بالاست
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
};
