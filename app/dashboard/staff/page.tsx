// app/dashboard/staff/page.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Calendar, Users, Clock, TrendingUp,
    LogOut, Settings, ChevronLeft, Phone
} from 'lucide-react';
import { format } from 'date-fns-jalali';
import { useMeQuery } from '@/lib/queries/me';
import { useStaffBookings, useStaffCustomers } from '@/hooks/use-staff-bookings';
import { useRouter } from 'next/navigation';
import { useWorkingDaysQuery } from '@/lib/queries/working-hours';
import { useBreakTimesQuery, useCreateBreakMutation } from '@/lib/queries/break-times';
import { WeeklySchedule } from './schedule/weekly-schedule';
import { BreakTimesList } from './schedule/break-times-list';
import { BreakTimeDialog } from './schedule/break-time-dialog';
import { useCreateStaffBreakMutation, useStaffBreakTimesQuery, useStaffWorkingDaysQuery } from '@/lib/queries/staff-working-hours';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useMySalonsQuery } from '@/lib/queries/salons';
import { useMyInvitationsQuery, useStaffMyByTokenQuery } from '@/lib/queries/staff';

type TabType = 'bookings' | 'customers' | 'schedule' | 'stats';

export default function StaffDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('bookings');
    const { data: profile, isLoading: isLoadingMe } = useMeQuery();
    const { data: bookings, isLoading: bookingsLoading } = useStaffBookings();
    const { data: customers } = useStaffCustomers();

    const [staffId, setstaffId] = useState<string | undefined>(undefined)
    const { data: staff, isLoading: isLoadingSalons } = useStaffMyByTokenQuery(true);

    const todayBookings = bookings?.filter(b =>
        format(new Date(b.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    ) || [];

    if (isLoadingMe && isLoadingSalons) {
        return <div>Loading...</div>
    }
    return (
        <div className="min-h-screen bg-background pb-20">


            <div>
                <Select onValueChange={(value) => setstaffId(value)}>
                    <Label className="mb-1">انتخاب سالن</Label>
                    <SelectTrigger className="mx-auto w-full">
                        <SelectValue placeholder="برای تنظیم ساعت کاری سالن خود را انتخاب کنید." />
                    </SelectTrigger>

                    <SelectContent>
                        {staff?.map((sff) => (
                            <SelectItem key={sff.id + 1} value={sff.id}>
                                {sff?.salon.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            {/* Header */}
            <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 border-b">
                <div className="container flex h-14 items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                            <AvatarImage src={profile?.photo} />
                            <AvatarFallback>{profile?.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{profile?.name}</span>
                            <span className="text-xs text-muted-foreground">{profile?.salon?.name}</span>
                        </div>
                    </div>
                    <Button onClick={() => router.push('/dashboard/profile')} variant="ghost" size="icon">
                        <Settings className="h-5 w-5" />
                    </Button>
                </div>
            </header>

            {/* Quick Stats */}
            <div className="container px-4 py-4">
                <div className="grid grid-cols-3 gap-3">
                    <Card className="p-3">
                        <div className="text-2xl font-bold">{todayBookings.length}</div>
                        <div className="text-xs text-muted-foreground">نوبت امروز</div>
                    </Card>
                    <Card className="p-3">
                        <div className="text-2xl font-bold">{customers?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">مشتری</div>
                    </Card>
                    <Card className="p-3">
                        <div className="text-2xl font-bold">
                            {bookings?.filter(b => b.status === 'CONFIRMED').length || 0}
                        </div>
                        <div className="text-xs text-muted-foreground">تایید شده</div>
                    </Card>
                </div>
            </div>

            {/* Tabs */}
            <div className="container px-4 pb-4">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)}>
                    <TabsList className="grid w-full grid-cols-4 h-11">
                        <TabsTrigger value="bookings" className="text-xs">
                            <Calendar className="h-4 w-4 ml-1" />
                            نوبت‌ها
                        </TabsTrigger>
                        <TabsTrigger value="customers" className="text-xs">
                            <Users className="h-4 w-4 ml-1" />
                            مشتریان
                        </TabsTrigger>
                        <TabsTrigger value="schedule" className="text-xs">
                            <Clock className="h-4 w-4 ml-1" />
                            برنامه
                        </TabsTrigger>
                        <TabsTrigger value="stats" className="text-xs">
                            <TrendingUp className="h-4 w-4 ml-1" />
                            آمار
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Content */}
            <div className="container px-4">
                <AnimatePresence mode="wait">
                    {activeTab === 'bookings' && <BookingsTab key="bookings" bookings={bookings} loading={bookingsLoading} />}
                    {activeTab === 'customers' && <CustomersTab key="customers" customers={customers} />}
                    {activeTab === 'schedule' && <ScheduleTab key="schedule" staffId={staffId} staff={staff} />}
                    {activeTab === 'stats' && <StatsTab key="stats" />}
                </AnimatePresence>
            </div>
        </div>
    );
}

// Bookings Tab
function BookingsTab({ bookings, loading }: any) {
    const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('today');

    const filtered = bookings?.filter((b: any) => {
        const bookingDate = new Date(b.date);
        const today = new Date();

        if (filter === 'today') {
            return format(bookingDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
        }
        if (filter === 'upcoming') {
            return bookingDate > today;
        }
        return true;
    }) || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-3"
        >
            {/* Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {(['all', 'today', 'upcoming'] as const).map(f => (
                    <Button
                        key={f}
                        variant={filter === f ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilter(f)}
                        className="shrink-0"
                    >
                        {f === 'all' ? 'همه' : f === 'today' ? 'امروز' : 'آینده'}
                    </Button>
                ))}
            </div>

            {/* Bookings List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <Card key={i} className="h-24 animate-pulse bg-muted" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <Card className="p-8 text-center text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>نوبتی وجود ندارد</p>
                </Card>
            ) : (
                <div className="space-y-2">
                    {filtered.map((booking: any) => (
                        <Card key={booking.id} className="p-4 active:scale-[0.98] transition-transform">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={booking.customer.photo} />
                                        <AvatarFallback>{booking.customer.name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-medium text-sm">{booking.customer.name}</div>
                                        <div className="text-xs text-muted-foreground">{booking.service.name}</div>
                                    </div>
                                </div>
                                <Badge variant={
                                    booking.status === 'CONFIRMED' ? 'default' :
                                        booking.status === 'PENDING' ? 'secondary' : 'destructive'
                                } className="text-xs">
                                    {booking.status === 'CONFIRMED' ? 'تایید' :
                                        booking.status === 'PENDING' ? 'در انتظار' : 'لغو'}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-3">
                                    <span>{format(new Date(booking.date), 'HH:mm')}</span>
                                    <span>{format(new Date(booking.date), 'yyyy/MM/dd')}</span>
                                </div>
                                {booking.customer.mobile && (
                                    <Button variant="ghost" size="sm" className="h-7 px-2">
                                        <Phone className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </motion.div>
    );
}

// Customers Tab
function CustomersTab({ customers }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-2"
        >
            {customers?.length === 0 ? (
                <Card className="p-8 text-center text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>مشتری‌ای ثبت نشده</p>
                </Card>
            ) : (
                customers?.map((customer: any) => (
                    <Card key={customer.id} className="p-4 active:scale-[0.98] transition-transform">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={customer.photo} />
                                    <AvatarFallback>{customer.name?.[0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <div className="font-medium text-sm">{customer.name}</div>
                                    <div className="text-xs text-muted-foreground">{customer.mobile}</div>
                                </div>
                            </div>
                            <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                        </div>
                    </Card>
                ))
            )}
        </motion.div>
    );
}

// Schedule Tab
export function ScheduleTab({
    salonId,
    staffId,
    mode = "salon",
}: {
    salonId?: string;
    staffId?: string;
    mode?: "salon" | "staff";
}) {


    // salon queries
    const salonDays = useWorkingDaysQuery(salonId);
    const salonBreaks = useBreakTimesQuery(salonId);
    const salonCreateBreak = useCreateBreakMutation(salonId);

    // staff queries
    const staffDays = useStaffWorkingDaysQuery(staffId);
    const staffBreaks = useStaffBreakTimesQuery(staffId);
    const staffCreateBreak = useCreateStaffBreakMutation(staffId);


    const loadingDays = mode === "staff"
        ? staffDays.isLoading
        : salonDays.isLoading;

    const loadingBreaks = mode === "staff"
        ? staffBreaks.isLoading
        : salonBreaks.isLoading;

    const createBreakMutation = mode === "staff"
        ? staffCreateBreak
        : salonCreateBreak;

    const [breakOpen, setBreakOpen] = useState(false);

    const [breakForm, setBreakForm] = useState({
        date: "",
        startTime: "12:00",
        endTime: "13:00",
        reason: "",
    });

    async function handleCreateBreak() {

        if (!breakForm.date) {
            toast.error("تاریخ را انتخاب کنید");
            return;
        }

        try {

            await createBreakMutation.mutateAsync({
                date: breakForm.date,
                startTime: breakForm.startTime,
                endTime: breakForm.endTime,
            });

            setBreakForm({
                date: "",
                startTime: "12:00",
                endTime: "13:00",
                reason: "",
            });

            setBreakOpen(false);

        } catch (err) {
            console.error(err);
        }
    }

    if (loadingDays || loadingBreaks) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >

            <Tabs defaultValue="weekly" className="w-full">

                <TabsList className="grid w-full grid-cols-2">

                    <TabsTrigger value="weekly" className="gap-2">
                        <Clock className="w-4 h-4" />
                        ساعت کاری هفتگی
                    </TabsTrigger>

                    <TabsTrigger value="breaks" className="gap-2">
                        <Calendar className="w-4 h-4" />
                        زمان‌های استراحت
                    </TabsTrigger>

                </TabsList>

                <TabsContent value="weekly" className="mt-6">

                    {mode === "staff" ? (
                        <WeeklySchedule staffId={staffId} />
                    ) : (
                        <WeeklySchedule salonId={salonId} />
                    )}

                </TabsContent>

                <TabsContent value="breaks" className="mt-6">

                    {mode === "staff" ? (
                        <BreakTimesList
                            salonId={salonId}
                            onOpenchange={() => setBreakOpen(true)}
                        />
                    ) : (
                        <BreakTimesList
                            salonId={salonId}
                            onOpenchange={() => setBreakOpen(true)}
                        />
                    )}

                    <BreakTimeDialog
                        open={breakOpen}
                        onOpenChange={setBreakOpen}
                        form={breakForm}
                        setForm={setBreakForm}
                        isLoading={createBreakMutation.isPending}
                        onSubmit={handleCreateBreak}
                    />

                </TabsContent>

            </Tabs>

        </motion.div>
    );
}


// Stats Tab
function StatsTab() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-3"
        >
            <Card className="p-4">
                <h3 className="font-medium mb-3">عملکرد این ماه</h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">تعداد نوبت</span>
                        <span className="text-lg font-bold">24</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">مشتری جدید</span>
                        <span className="text-lg font-bold">8</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">نرخ حضور</span>
                        <span className="text-lg font-bold">92%</span>
                    </div>
                </div>
            </Card>

            <Card className="p-4 border-destructive/50">
                <div className="flex items-start gap-3">
                    <LogOut className="h-5 w-5 text-destructive mt-0.5" />
                    <div className="flex-1">
                        <h3 className="font-medium text-destructive mb-1">خروج از سالن</h3>
                        <p className="text-xs text-muted-foreground mb-3">
                            با خروج، دسترسی شما به این سالن قطع می‌شود
                        </p>
                        <Button variant="destructive" size="sm" className="w-full">
                            خروج از سالن
                        </Button>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}
