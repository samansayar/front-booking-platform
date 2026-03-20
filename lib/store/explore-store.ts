// stores/exploreStore.ts
import { create } from 'zustand';
import { ExploreFilters, Salon } from '../types';

interface ExploreState {
  salons: Salon[] | undefined;
  filteredSalons: Salon[];
  filters: ExploreFilters;
  isLoading: boolean;
  savedSalons: string[];
  setFilters: (filters: Partial<ExploreFilters>) => void;
  applyFilters: () => void;
  toggleSaveSalon: (salonId: string) => void;
  setSalons: (salons: Salon[]) => void;
}

// Mock Data
// const mockSalons: Salon[] = [
//   {
//     id: '1',
//     username: 'salon_elite',
//     name: 'سالن زیبایی الیت',
//     description: 'بهترین خدمات آرایشی و زیبایی با کادری مجرب',
//     profileImageUrl: 'https://picsum.photos/seed/salon1/400/300',
//     bannerImageUrl: 'https://picsum.photos/seed/banner1/800/400',
//     phone: '09121234567',
//     address: 'تهران، ولیعصر، خیابان توانیر',
//     city: 'تهران',
//     lat: 36.57093300180872,
//     lng: 52.00221440151906,
//     isActive: true,
//     averageRating: 4.8,
//     reviewCount: 124,
//     priceRange: 'premium',
//     distance: 2.3,
//     isOpen: true,
//     services: [
//       { id: 's1', name: 'رنگ مو', price: 500000, durationMinutes: 120, isActive: true },
//       { id: 's2', name: 'کراتینه', price: 800000, durationMinutes: 180, isActive: true },
//       { id: 's3', name: 'میکاپ', price: 300000, durationMinutes: 60, isActive: true },
//     ],
//     workingDays: [
//       {
//         id: 'w1',
//         dayOfWeek: 1,
//         workingHours: [{ startTime: '09:00', endTime: '20:00' }],
//       },],
//   },
//   {
//     id: '2',
//     username: 'beauty_paradise',
//     name: 'بهشت زیبایی',
//     description: 'تخصصی در میکاپ عروس و مراسم',
//     profileImageUrl: 'https://picsum.photos/seed/salon2/400/300',
//     bannerImageUrl: 'https://picsum.photos/seed/banner2/800/400',
//     phone: '09129876543',
//     address: 'تهران، سعادت آباد، میدان کاج',
//     city: 'تهران',
//     lat: 35.7575,
//     lng: 51.3747,
//     isActive: true,
//     averageRating: 4.5,
//     reviewCount: 89,
//     priceRange: 'moderate',
//     distance: 5.1,
//     isOpen: true,
//     services: [
//       { id: 's4', name: 'میکاپ عروس', price: 1200000, durationMinutes: 150, isActive: true },
//       { id: 's5', name: 'شینیون', price: 400000, durationMinutes: 90, isActive: true },
//     ],
//     workingDays: [
//       {
//         id: 'w2',
//         dayOfWeek: 1,
//         workingHours: [{ startTime: '10:00', endTime: '19:00' }],
//       },
//     ],
//   },
//   {
//     id: '3',
//     username: 'modern_style',
//     name: 'استایل مدرن',
//     description: 'آرایشگاه مردانه و زنانه با قیمت مناسب',
//     profileImageUrl: 'https://picsum.photos/seed/salon3/400/300',
//     bannerImageUrl: 'https://picsum.photos/seed/banner3/800/400',
//     phone: '09123456789',
//     address: 'تهران، پونک، خیابان اشرفی',
//     city: 'تهران',
//     lat: 35.7614,
//     lng: 51.3293,
//     isActive: true,
//     averageRating: 4.2,
//     reviewCount: 56,
//     priceRange: 'budget',
//     distance: 3.8,
//     isOpen: false,
//     services: [
//       { id: 's6', name: 'کوتاهی مو', price: 150000, durationMinutes: 45, isActive: true },
//       { id: 's7', name: 'اصلاح صورت', price: 100000, durationMinutes: 30, isActive: true },
//     ],
//     workingDays: [
//       {
//         id: 'w3',
//         dayOfWeek: 1,
//         workingHours: [{ startTime: '08:00', endTime: '18:00' }],
//       },
//     ],
//   },
//   {
//     id: '4',
//     username: 'luxury_salon',
//     name: 'سالن لوکس ونوس',
//     description: 'خدمات VIP با بالاترین کیفیت',
//     profileImageUrl: 'https://picsum.photos/seed/salon4/400/300',
//     bannerImageUrl: 'https://picsum.photos/seed/banner4/800/400',
//     phone: '09121111111',
//     address: 'تهران، نیاوران، خیابان شهید باهنر',
//     city: 'تهران',
//     lat: 35.8156,
//     lng: 51.4703,
//     isActive: true,
//     averageRating: 4.9,
//     reviewCount: 203,
//     priceRange: 'premium',
//     distance: 8.2,
//     isOpen: true,
//     services: [
//       { id: 's8', name: 'کراتینه برزیلی', price: 1500000, durationMinutes: 240, isActive: true },
//       { id: 's9', name: 'بوتاکس مو', price: 900000, durationMinutes: 120, isActive: true },
//     ],
//     workingDays: [
//       {
//         id: 'w4',
//         dayOfWeek: 1,
//         workingHours: [{ startTime: '10:00', endTime: '21:00' }],
//       },
//     ],
//   },
//   {
//     id: '5',
//     username: 'quick_beauty',
//     name: 'زیبایی سریع',
//     description: 'خدمات سریع و با کیفیت',
//     profileImageUrl: 'https://picsum.photos/seed/salon5/400/300',
//     bannerImageUrl: 'https://picsum.photos/seed/banner5/800/400',
//     phone: '09122222222',
//     address: 'تهران، تجریش، میدان قدس',
//     city: 'تهران',
//     lat: 35.8042,
//     lng: 51.5347,
//     isActive: true,
//     averageRating: 4.0,
//     reviewCount: 34,
//     priceRange: 'budget',
//     distance: 6.5,
//     isOpen: true,
//     services: [
//       { id: 's10', name: 'مانیکور', price: 80000, durationMinutes: 30, isActive: true },
//       { id: 's11', name: 'پدیکور', price: 100000, durationMinutes: 45, isActive: true },
//     ],
//     workingDays: [
//       {
//         id: 'w5',
//         dayOfWeek: 1,
//         workingHours: [{ startTime: '09:00', endTime: '20:00' }],
//       },
//     ],
//   },
// ];

export const useExploreStore = create<ExploreState>((set, get) => ({
  salons: [],
  filteredSalons: [],
  filters: {
    searchQuery: '',
    sortBy: 'popular',
  },
  isLoading: false,
  savedSalons: [],

  setSalons: (salons) => set({ salons, filteredSalons: salons }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  applyFilters: () => {
    const { salons, filters } = get();
    let filtered = [...salons];

    // Search
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.description?.toLowerCase().includes(query) ||
          s.services.some((srv) => srv.name.toLowerCase().includes(query))
      );
    }

    // City
    if (filters.city) {
      filtered = filtered.filter((s) => s.city === filters.city);
    }

    // Price Range
    if (filters.priceRange && filters.priceRange.length > 0) {
      filtered = filtered.filter((s) => filters.priceRange!.includes(s.priceRange));
    }

    // Rating
    if (filters.rating) {
      filtered = filtered.filter((s) => s.averageRating >= filters.rating!);
    }

    // Open Now
    if (filters.isOpenNow) {
      filtered = filtered.filter((s) => s.isOpen);
    }

    // Services
    if (filters.services && filters.services.length > 0) {
      filtered = filtered.filter((s) =>
        s.services.some((srv) => filters.services!.includes(srv.name))
      );
    }

    // Sort
    switch (filters.sortBy) {
      case 'nearest':
        filtered.sort((a, b) => (a.distance || 999) - (b.distance || 999));
        break;
      case 'rating':
        filtered.sort((a, b) => b.averageRating - a.averageRating);
        break;
      case 'price':
        filtered.sort((a, b) => {
          const priceOrder = { budget: 1, moderate: 2, premium: 3 };
          return priceOrder[a.priceRange] - priceOrder[b.priceRange];
        });
        break;
      case 'popular':
      default:
        filtered.sort((a, b) => b.reviewCount - a.reviewCount);break;
    }

    set({ filteredSalons: filtered });
  },

  toggleSaveSalon: (salonId) =>
    set((state) => ({
      savedSalons: state.savedSalons.includes(salonId)
        ? state.savedSalons.filter((id) => id !== salonId)
        : [...state.savedSalons, salonId],
    })),
}));
