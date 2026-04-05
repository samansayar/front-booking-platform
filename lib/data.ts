// lib/mock-data.ts
export const mockStaffProfile = {
    id: '1',
    name: 'علی احمدی',
    photo: null,
    mobile: '09123456789',
    salon: {
      id: 's1',
      name: 'آرایشگاه رویال',
      address: 'تهران، ولیعصر'
    },
    role: 'HAIRDRESSER',
    workingDays: [
      { day: 0, startTime: '09:00', endTime: '18:00' },
      { day: 1, startTime: '09:00', endTime: '18:00' },
      { day: 2, startTime: '09:00', endTime: '18:00' },
      { day: 3, startTime: '09:00', endTime: '18:00' },
      { day: 4, startTime: '09:00', endTime: '18:00' },
    ],
    breakTimes: []
  };

  export const mockBookings = [
    {
      id: 'b1',
      date: new Date().toISOString(),
      status: 'CONFIRMED',
      customer: {
        id: 'c1',
        name: 'محمد رضایی',
        mobile: '09121234567',
        photo: null
      },
      service: {
        id: 'srv1',
        name: 'اصلاح مو',
        duration: 30,
        price: 150000
      }
    },
    {
      id: 'b2',
      date: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      status: 'PENDING',
      customer: {
        id: 'c2',
        name: 'حسین کریمی',
        mobile: '09129876543',
        photo: null
      },
      service: {
        id: 'srv2',
        name: 'رنگ مو',
        duration: 60,
        price: 300000
      }
    },
    {
      id: 'b3',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      status: 'CONFIRMED',
      customer: {
        id: 'c3',
        name: 'سارا محمدی',
        mobile: '09387654321',
        photo: null
      },
      service: {
        id: 'srv3',
        name: 'کوتاهی مو',
        duration: 45,
        price: 200000
      }
    }
  ];

  export const mockCustomers = [
    {
      id: 'c1',
      name: 'محمد رضایی',
      mobile: '09121234567',
      photo: null,
      totalBookings: 12
    },
    {
      id: 'c2',
      name: 'حسین کریمی',
      mobile: '09129876543',
      photo: null,
      totalBookings: 5
    },
    {
      id: 'c3',
      name: 'سارا محمدی',
      mobile: '09387654321',
      photo: null,
      totalBookings: 8
    },
    {
      id: 'c4',
      name: 'فاطمه احمدی',
      mobile: '09351234567',
      photo: null,
      totalBookings: 3
    }
  ];
