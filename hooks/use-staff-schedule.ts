// src/hooks/use-staff-schedule.ts
import { useStaffScheduleStore } from '@/lib/queries/staff-schedule-store';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Mock data - بعداً با API واقعی جایگزین می‌شود
const mockWorkingDays = [
  { id: '1', weekday: 0, openTime: '09:00', closeTime: '18:00', isClosed: false },
  { id: '2', weekday: 1, openTime: '09:00', closeTime: '18:00', isClosed: false },
  { id: '3', weekday: 2, openTime: '09:00', closeTime: '18:00', isClosed: false },
  { id: '4', weekday: 3, openTime: '09:00', closeTime: '18:00', isClosed: false },
  { id: '5', weekday: 4, openTime: '09:00', closeTime: '18:00', isClosed: false },
  { id: '6', weekday: 5, openTime: '10:00', closeTime: '16:00', isClosed: false },
  { id: '7', weekday: 6, openTime: '10:00', closeTime: '16:00', isClosed: true },
];

const mockBreakTimes = [
  { id: '1', weekday: 1, startTime: '12:00', endTime: '13:00' },
  { id: '2', weekday: 3, startTime: '12:00', endTime: '13:00' },
];

export const useStaffWorkingDays = () => {
  const setWorkingDays = useStaffScheduleStore((s) => s.setWorkingDays);

  return useQuery({
    queryKey: ['staff-working-days'],
    queryFn: async () => {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/staff/working-days');
      // return response.json();
      await new Promise((resolve) => setTimeout(resolve, 500));
      setWorkingDays(mockWorkingDays);
      return mockWorkingDays;
    },});
};

export const useStaffBreakTimes = () => {
  const setBreakTimes = useStaffScheduleStore((s) => s.setBreakTimes);

  return useQuery({
    queryKey: ['staff-break-times'],
    queryFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setBreakTimes(mockBreakTimes);
      return mockBreakTimes;
    },
  });
};

export const useUpdateWorkingDay = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { weekday: number; openTime: string; closeTime: string; isClosed: boolean }) => {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 300));
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-working-days'] });
    },
  });
};

export const useAddBreakTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { weekday?: number; date?: string; startTime: string; endTime: string }) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { id: Date.now().toString(), ...data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-break-times'] });
    },
  });
};

export const useDeleteBreakTime = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-break-times'] });
    },
  });
};
