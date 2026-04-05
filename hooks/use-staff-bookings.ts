// hooks/use-staff-bookings.ts
import { mockBookings, mockCustomers, mockStaffProfile } from '@/lib/data';
import { useQuery } from '@tanstack/react-query';

export function useStaffBookings() {
  return useQuery({
    queryKey: ['staff-bookings'],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockBookings;
    },
    staleTime: 30000,
  });
}

// hooks/use-staff-customers.ts
export function useStaffCustomers() {
    return useQuery({
      queryKey: ['staff-customers'],
      queryFn: async () => {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockCustomers;
      },
      staleTime: 60000,
    });
  }

export function useStaffProfile() {
  const { data } = useQuery({
    queryKey: ['staff-profile'],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return mockStaffProfile;
    },
    staleTime: 300000,
  });

  return { profile: data, data };
}
