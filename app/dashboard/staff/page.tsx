// app/dashboard/staff/page.tsx
'use client';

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
import { useMemo, useState } from 'react';
import { useMeQuery } from '@/lib/queries/me';
import {
    useStaffBookingsQuery,
    useUniqueStaffCustomers,
    type StaffBookingUi,
} from '@/lib/queries/staff-bookings';
import { useRouter } from 'next/navigation';
import { WeeklySchedule } from './schedule/weekly-schedule';
import { BreakTimesList } from './schedule/break-times-list';
import { BreakTimeDialog } from './schedule/break-time-dialog';
import {
    useCreateStaffBreakMutation,
    useStaffBreakTimesQuery,
    useStaffWorkingDaysQuery,
} from '@/lib/queries/staff-working-hours';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useStaffMyByTokenQuery } from '@/lib/queries/staff';

type TabType = 'bookings' | 'customers' | 'schedule' | 'stats';

export default function StaffDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('bookings');
    const { data: profile, isLoading: isLoadingMe } = useMeQuery();
    const { data: bookings, isLoading: bookingsLoading } = useStaffBookingsQuery();
    const customers = useUniqueStaffCustomers(bookings);

    const [membershipId, setMembershipId] = useState<string | undefined>();
    const { data: staffRows, isLoading: isLoadingSalons } = useStaffMyByTokenQuery(true);

    const acceptedMemberships = useMemo(
        () => staffRows?.filter((m) => m.status === 'ACCEPTED') ?? [],
        [staffRows]
    );

    const selectedMembership = useMemo(
        () => acceptedMemberships.find((m) => m.id === membershipId),
        [acceptedMemberships, membershipId]
    );

    const salonIdForSchedule = selectedMembership?.salonId;
    const salonStaffIdForSchedule = selectedMembership?.id;

    const todayBookings = bookings?.filter((b) =>
        format(new Date(b.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
    ) ?? [];

    if (isLoadingMe || isLoadingSalons) {
        return <div className="container p-4 text-muted-foreground">در حال بارگذاری…</div>;
    }
    return (
        <div className="min-h-screen bg-background pb-20">


            <div className="container px-4 pt-4">
                <Label className="mb-1 block text-sm">سالن (برای بخش برنامه و ساعت کاری)</Label>
                <Select
                    value={membershipId ?? ''}
                    onValueChange={(value) => setMembershipId(value || undefined)}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="سالنی که در آن پرسنل هستید را انتخاب کنید" />
                    </SelectTrigger>
                    <SelectContent>
                        {acceptedMemberships.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                                {m.salon?.name ?? 'سالن'}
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
                            <AvatarImage src={profile?.photo ?? undefined} />
                            <AvatarFallback>{profile?.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{profile?.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {selectedMembership?.salon?.name ?? 'داشبورد پرسنل'}
                            </span>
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
                    {activeTab === 'schedule' && (
                        <ScheduleTab
                            key="schedule"
                            salonId={salonIdForSchedule}
                            salonStaffId={salonStaffIdForSchedule}
                        />
                    )}
                    {activeTab === 'stats' && <StatsTab key="stats" />}
                </AnimatePresence>
            </div>
        </div>
    );
}

// Bookings Tab
function BookingsTab({
    bookings,
    loading,
}: {
    bookings: StaffBookingUi[] | undefined;
    loading: boolean;
}) {
    const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('today');

    const filtered =
        bookings?.filter((b) => {
            const bookingDate = new Date(b.date);
            const today = new Date();

            if (filter === 'today') {
                return format(bookingDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
            }
            if (filter === 'upcoming') {
                return b.startAt > new Date();
            }
            return true;
        }) ?? [];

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
                    {filtered.map((booking) => (
                        <Card key={booking.id} className="p-4 active:scale-[0.98] transition-transform">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={booking.customer.photo ?? undefined} />
                                        <AvatarFallback>{booking.customer.name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-medium text-sm">{booking.customer.name}</div>
                                        <div className="text-xs text-muted-foreground">{booking.service.name}</div>
                                        {booking.salon?.name ? (
                                            <div className="text-[10px] text-muted-foreground">{booking.salon.name}</div>
                                        ) : null}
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
                                    <span>{format(booking.startAt, 'HH:mm')}</span>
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

// Schedule Tab — ساعت کاری و استراحت «پرسنل» در سالن انتخاب‌شده
export function ScheduleTab({
    salonId,
    salonStaffId,
}: {
    salonId?: string;
    salonStaffId?: string;
}) {
    const staffDays = useStaffWorkingDaysQuery(salonId, salonStaffId);
    const staffBreaks = useStaffBreakTimesQuery(salonId, salonStaffId);
    const staffCreateBreak = useCreateStaffBreakMutation(salonId, salonStaffId);

    const [breakOpen, setBreakOpen] = useState(false);

    const [breakForm, setBreakForm] = useState({
        date: '',
        startTime: '12:00',
        endTime: '13:00',
        reason: '',
    });

    async function handleCreateBreak() {
        if (!salonId || !salonStaffId) {
            toast.error('ابتدا سالن را از بالای صفحه انتخاب کنید');
            return;
        }
        if (!breakForm.date) {
            toast.error('تاریخ را انتخاب کنید');
            return;
        }

        try {
            await staffCreateBreak.mutateAsync({
                date: breakForm.date,
                startTime: breakForm.startTime,
                endTime: breakForm.endTime,
            });
            toast.success('استراحت ثبت شد');
            setBreakForm({
                date: '',
                startTime: '12:00',
                endTime: '13:00',
                reason: '',
            });
            setBreakOpen(false);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'ثبت استراحت ناموفق بود'
            );
        }
    }

    if (!salonId || !salonStaffId) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground"
            >
                برای ویرایش برنامه کاری، از بالای صفحه یک سالن انتخاب کنید.
            </motion.div>
        );
    }

    if (staffDays.isLoading || staffBreaks.isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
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
                <TabsList className="grid h-11 w-full grid-cols-2">
                    <TabsTrigger value="weekly" className="gap-2 text-xs">
                        <Clock className="h-4 w-4" />
                        ساعت کاری هفتگی
                    </TabsTrigger>
                    <TabsTrigger value="breaks" className="gap-2 text-xs">
                        <Calendar className="h-4 w-4" />
                        استراحت‌ها
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="weekly" className="mt-6">
                    <WeeklySchedule
                        variant="staff"
                        salonId={salonId}
                        salonStaffId={salonStaffId}
                    />
                </TabsContent>

                <TabsContent value="breaks" className="mt-6 space-y-4">
                    <BreakTimesList
                        mode="staff"
                        salonId={salonId}
                        salonStaffId={salonStaffId}
                        onOpenChange={() => setBreakOpen(true)}
                    />
                    <BreakTimeDialog
                        open={breakOpen}
                        onOpenChange={setBreakOpen}
                        form={breakForm}
                        setForm={setBreakForm}
                        isLoading={staffCreateBreak.isPending}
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
