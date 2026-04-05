// src/hooks/staff/useMyInvitations.ts

import { useQuery } from '@tanstack/react-query';
import { staffApi } from '@/api/staff.api';
import { staffQueryKeys } from '@/constants/staff.queryKeys';

interface UseMyInvitationsOptions {
  enabled?: boolean;
}

export const useMyInvitations = (options: UseMyInvitationsOptions = {}) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: staffQueryKeys.myInvitations(),
    queryFn: staffApi.getMyInvitations,
    enabled,

    // دعوت‌نامه‌ها نسبتاً پایدار هستند، 5 دقیقه stale
    staleTime: 5 * 60 * 1000,

    // cache را 10 دقیقه نگه دار
    gcTime: 10 * 60 * 1000,

    // در صورت خطا 2 بار retry
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),

    // refetch هنگام focus مجدد برای بروز بودن وضعیت دعوت‌نامه
    refetchOnWindowFocus: true,
  });
};
