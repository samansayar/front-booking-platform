// src/stores/staff-schedule-store.ts
import { create } from 'zustand';

interface WorkingDay {
  id?: string;
  weekday: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

interface BreakTime {
  id?: string;
  weekday?: number;
  date?: string;
  startTime: string;
  endTime: string;
}

interface StaffScheduleState {
  workingDays: WorkingDay[];
  breakTimes: BreakTime[];
  setWorkingDays: (days: WorkingDay[]) => void;
  setBreakTimes: (breaks: BreakTime[]) => void;
  updateWorkingDay: (weekday: number, data: Partial<WorkingDay>) => void;
  addBreakTime: (breakTime: BreakTime) => void;
  removeBreakTime: (id: string) => void;
}

export const useStaffScheduleStore = create<StaffScheduleState>((set) => ({
  workingDays: [],
  breakTimes: [],
  setWorkingDays: (days) => set({ workingDays: days }),
  setBreakTimes: (breaks) => set({ breakTimes: breaks }),
  updateWorkingDay: (weekday, data) =>
    set((state) => ({
      workingDays: state.workingDays.map((day) =>
        day.weekday === weekday ? { ...day, ...data } : day
      ),
    })),
  addBreakTime: (breakTime) =>
    set((state) => ({
      breakTimes: [...state.breakTimes, breakTime],
    })),
  removeBreakTime: (id) =>
    set((state) => ({
      breakTimes: state.breakTimes.filter((b) => b.id !== id),
    })),
}));
