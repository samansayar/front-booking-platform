"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
    Star,
    MapPin,
    Phone,
    Clock,
    Scissors,
    Instagram,
    MessageCircle,
    CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import {
    useSalonByUsernameQuery,
    useSalonReviewsQuery,
    useSalonServicesQuery,
} from "@/lib/queries/salons";
import type { Salon, SalonReview, SalonService } from "@/lib/queries/salons";
import { BookingSheet } from "@/components/booking/booking-sheet";
import { ReviewForm } from "@/components/booking/review-form";
import { useBookingStore } from "@/lib/store/booking-store";
import Image from "next/image";

function StatItem({
    value,
    label,
    icon: Icon,
}: {
    value: number | string;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
}) {
    return (
        <div className="flex flex-col items-center gap-0.5">
            <span className="text-base font-semibold tabular-nums text-foreground">
                {value}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                {Icon && <Icon className="size-3" />}
                {label}
            </span>
        </div>
    );
}

function StarRating({ value }: { value: number }) {
    return (
        <div className="flex gap-0.5" aria-label={`امتیاز ${value} از ۵`}>
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    className={`size-4 ${value >= i
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-muted-foreground/40"
                        }`}
                />
            ))}
        </div>
    );
}

function ServicesGrid({
    services,
    salonId,
    salonName,
}: {
    services: SalonService[];
    salonId: string;
    salonName: string;
}) {
    const openSheet = useBookingStore((s) => s.openSheet);
    const active = services.filter((s) => s.isActive !== false);
    if (active.length === 0) {
        return (
            <Empty className="border border-dashed">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <Scissors className="size-6" />
                    </EmptyMedia>
                    <EmptyTitle>هنوز خدمتی ثبت نشده</EmptyTitle>
                    <EmptyDescription>این سالن هنوز خدمات خود را اضافه نکرده است.</EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {active.map((s) => (
                <Card
                    key={s.id}
                    className="cursor-pointer overflow-hidden transition-colors hover:bg-muted/50"
                    dir="rtl"
                    onClick={() =>
                        openSheet({
                            salonId,
                            salonName,
                            serviceId: s.id,
                            serviceName: s.name,
                            serviceDuration: s.durationMinutes ?? 0,
                            servicePrice: s.price ?? 0,
                        })
                    }
                >
                    <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                        <p className="font-medium text-foreground">{s.name}</p>
                        <div className="flex shrink-0 flex-wrap gap-1">
                            {s.durationMinutes && (
                                <Badge variant="secondary" className="gap-1 text-[10px]">
                                    <Clock className="size-2.5" />
                                    {s.durationMinutes}د
                                </Badge>
                            )}
                            {typeof s.price === "number" && (
                                <Badge variant="outline" className="text-[10px]">
                                    {s.price.toLocaleString("fa-IR")} تومان
                                </Badge>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <Button variant="outline" size="sm" className="w-full gap-1 text-xs">
                            <CalendarDays className="size-3.5" />
                            رزرو نوبت
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

function ReviewsList({ reviews }: { reviews: SalonReview[] }) {
    if (reviews.length === 0) {
        return (
            <Empty className="border border-dashed">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <MessageCircle className="size-6" />
                    </EmptyMedia>
                    <EmptyTitle>هنوز نظری ثبت نشده</EmptyTitle>
                    <EmptyDescription>اولین نفری باشید که نظر خود را ثبت می‌کنید.</EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }
    return (
        <div className="space-y-4" dir="rtl">
            {reviews.map((r) => (
                <Card key={r.id} className="overflow-hidden">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                        <div className="flex items-center gap-2">
                            <StarRating value={r.rate ?? 0} />
                            <span className="text-xs text-muted-foreground">
                                {r.user?.mobile
                                    ? `${r.user.mobile.slice(0, 4)}***${r.user.mobile.slice(-2)}`
                                    : "کاربر"}
                            </span>
                        </div>
                        {r.createdAt && (
                            <span className="text-[10px] text-muted-foreground">
                                {new Date(r.createdAt).toLocaleDateString("fa-IR")}
                            </span>
                        )}
                    </CardHeader>
                    {r.comment && (
                        <CardContent className="pt-0">
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {r.comment}
                            </p>
                        </CardContent>
                    )}
                </Card>
            ))}
        </div>
    );
}

function AboutSection({ salon }: { salon: Salon }) {
    const hasInfo =
        salon.description || salon.address || salon.city || salon.phone;
    const hasSocial =
        salon.socialLinks?.instagram || salon.socialLinks?.telegram;

    if (!hasInfo && !hasSocial) {
        return (
            <Empty className="border border-dashed">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <MapPin className="size-6" />
                    </EmptyMedia>
                    <EmptyTitle>اطلاعاتی ثبت نشده</EmptyTitle>
                    <EmptyDescription>این سالن هنوز اطلاعات خود را تکمیل نکرده است.</EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }

    return (
        <div className="space-y-6" dir="rtl">
            {salon.description && (
                <Card>
                    <CardHeader>
                        <p className="text-sm font-medium text-foreground">درباره سالن</p>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            {salon.description}
                        </p>
                    </CardContent>
                </Card>
            )}
            {(salon.address || salon.city || salon.phone) && (
                <div className="grid gap-3 sm:grid-cols-2">
                    {salon.address && (
                        <Card>
                            <CardHeader className="flex flex-row items-center gap-2 pb-2">
                                <MapPin className="size-4 text-muted-foreground" />
                                <p className="text-xs font-medium text-muted-foreground">آدرس</p>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <p className="text-sm text-foreground">{salon.address}</p>
                            </CardContent>
                        </Card>
                    )}
                    {salon.city && (
                        <Card>
                            <CardHeader className="flex flex-row items-center gap-2 pb-2">
                                <MapPin className="size-4 text-muted-foreground" />
                                <p className="text-xs font-medium text-muted-foreground">شهر</p>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <p className="text-sm text-foreground">{salon.city}</p>
                            </CardContent>
                        </Card>
                    )}
                    {salon.phone && (
                        <Card>
                            <CardHeader className="flex flex-row items-center gap-2 pb-2">
                                <Phone className="size-4 text-muted-foreground" />
                                <p className="text-xs font-medium text-muted-foreground">تلفن</p>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <a
                                    href={`tel:${salon.phone}`}
                                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                                >
                                    {salon.phone}
                                </a>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}
            {hasSocial && (
                <div className="flex flex-wrap gap-2">
                    {salon.socialLinks?.instagram && (
                        <Badge asChild variant="secondary" className="gap-1.5 px-3 py-1.5">
                            <a
                                href={salon.socialLinks.instagram}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5"
                            >
                                <Instagram className="size-3.5" />
                                اینستاگرام
                            </a>
                        </Badge>
                    )}
                    {salon.socialLinks?.telegram && (
                        <Badge asChild variant="secondary" className="gap-1.5 px-3 py-1.5">
                            <a
                                href={salon.socialLinks.telegram}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5"
                            >
                                <MessageCircle className="size-3.5" />
                                تلگرام
                            </a>
                        </Badge>
                    )}
                </div>
            )}
        </div>
    );
}

export default function SalonProfilePage() {
    const params = useParams<{ username: string }>();
    const username = params?.username;
    const [activeTab, setActiveTab] = useState("services");

    const {
        data: salon,
        isLoading: salonLoading,
        isError: salonError,
    } = useSalonByUsernameQuery(username);
    const {
        data: services,
        isLoading: servicesLoading,
        isError: servicesError,
    } = useSalonServicesQuery(salon?.id);
    const {
        data: reviews,
        isLoading: reviewsLoading,
        isError: reviewsError,
    } = useSalonReviewsQuery(salon?.id);

    const loading = salonLoading;
    const servicesCount = services?.filter((s) => s.isActive !== false).length ?? 0;
    const reviewsCount = reviews?.length ?? 0;
    const avgRating =
        reviews && reviews.length > 0
            ? (
                reviews.reduce((acc, r) => acc + (r.rate ?? 0), 0) /
                reviews.length
            ).toFixed(1)
            : "0";

    return (
        <div className="min-h-screen bg-background">
            <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
                <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
                    >
                        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                            SB
                        </span>
                        Subscription Barber
                    </Link>
                    <Button asChild size="sm">
                        <Link href="/auth">ورود / ثبت‌نام</Link>
                    </Button>
                </div>
            </header>

            <main className="mx-auto max-w-2xl px-4 pb-16">
                {loading ? (
                    <div className="space-y-6 pt-8">
                        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                            <Skeleton className="size-24 shrink-0 rounded-full" />
                            <div className="flex-1 space-y-2 text-center sm:text-start">
                                <Skeleton className="h-6 w-32" />
                                <Skeleton className="h-4 w-24" />
                            </div>
                        </div>
                        <div className="flex gap-6">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-12 w-16" />
                            ))}
                        </div>
                    </div>
                ) : salonError || !salon ? (
                    <Alert variant="destructive" className="mt-8">
                        <AlertTitle>سالن پیدا نشد</AlertTitle>
                        <AlertDescription>
                            آدرس پیج وارد شده معتبر نیست یا سالن غیرفعال است.
                        </AlertDescription>
                        <Button variant="outline" asChild className="mt-4">
                            <Link href="/">بازگشت به صفحه اصلی</Link>
                        </Button>
                    </Alert>
                ) : (
                    <>
                        {/* Profile header */}
                        <div className="pt-6">
                            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                                <div className="shrink-0">
                                    <Avatar className="size-24 border-4 border-background shadow-md sm:size-28">
                                        {salon.profileImageUrl ? (
                                            <AvatarImage
                                                src={salon.profileImageUrl}
                                                alt={salon.name}
                                                className="object-cover"
                                            />
                                        ) : null}
                                        <AvatarFallback className="bg-muted text-lg font-semibold text-muted-foreground">
                                            {salon.name.slice(0, 2)}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="flex flex-1 flex-col items-center gap-3 sm:items-start sm:text-start">
                                    <div>
                                        <h1 className="text-xl font-bold tracking-tight text-foreground">
                                            {salon.name}
                                        </h1>
                                        {salon.username && (
                                            <p dir="ltr" className="text-sm text-center font-medium mt-1 text-muted-foreground">
                                                @{salon.username}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-center gap-6 sm:justify-start">
                                        <StatItem value={servicesCount} label="خدمات" icon={Scissors} />
                                        <StatItem value={reviewsCount} label="نظرات" icon={MessageCircle} />
                                        <StatItem value={avgRating} label="امتیاز" icon={Star} />
                                    </div>
                                    <Button
                                        size="lg"
                                        className="w-full sm:w-auto"
                                        onClick={() => {
                                            setActiveTab("services");
                                            document
                                                .getElementById("salon-tabs")
                                                ?.scrollIntoView({ behavior: "smooth" });
                                        }}
                                    >
                                        <CalendarDays className="ml-1 size-5" />
                                        رزرو نوبت
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Banner */}
                        {salon.bannerImageUrl && (
                            <div className="mt-6 overflow-hidden rounded-xl border">
                                <img

                                    src={salon.bannerImageUrl}
                                    alt={salon.name}
                                    className="h-40 w-full object-cover md:h-48"
                                />
                            </div>
                        )}

                        <Separator className="my-6" />

                        {/* Tabs */}
                        <Tabs id="salon-tabs" value={activeTab} onValueChange={setActiveTab}>
                            <TabsList
                                variant="line"
                                className="w-full justify-start gap-0 border-b bg-transparent p-0"
                            >
                                <TabsTrigger
                                    value="services"
                                    // className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                                >
                                    خدمات
                                </TabsTrigger>
                                <TabsTrigger
                                    value="reviews"
                                    // className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                                >
                                    نظرات
                                </TabsTrigger>
                                <TabsTrigger
                                    value="about"
                                    // className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                                >
                                    درباره
                                </TabsTrigger>
                            </TabsList>
                            <div className="mt-6">
                                <TabsContent value="services" className="mt-0">
                                    {servicesLoading ? (
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                                <Skeleton key={i} className="h-20 rounded-xl" />
                                            ))}
                                        </div>
                                    ) : servicesError ? (
                                        <Empty className="border border-dashed">
                                            <EmptyHeader>
                                                <EmptyTitle>خطا در دریافت خدمات</EmptyTitle>
                                                <EmptyDescription>
                                                    امکان دریافت خدمات وجود ندارد. لطفاً بعداً تلاش کنید.
                                                </EmptyDescription>
                                            </EmptyHeader>
                                        </Empty>
                                    ) : (
                                        <ServicesGrid
                                            services={services ?? []}
                                            salonId={salon.id}
                                            salonName={salon.name}
                                        />
                                    )}
                                </TabsContent>
                                <TabsContent value="reviews" className="mt-0">
                                    {reviewsLoading ? (
                                        <div className="space-y-4">
                                            {[1, 2, 3].map((i) => (
                                                <Skeleton key={i} className="h-24 rounded-xl" />
                                            ))}
                                        </div>
                                    ) : reviewsError ? (
                                        <Empty className="border border-dashed">
                                            <EmptyHeader>
                                                <EmptyTitle>خطا در دریافت نظرات</EmptyTitle>
                                                <EmptyDescription>
                                                    امکان دریافت نظرات وجود ندارد. لطفاً بعداً تلاش کنید.
                                                </EmptyDescription>
                                            </EmptyHeader>
                                        </Empty>
                                    ) : (
                                        <>
                                            <ReviewForm salonId={salon.id} />
                                            <ReviewsList reviews={reviews ?? []} />
                                        </>
                                    )}
                                </TabsContent>
                                <TabsContent value="about" className="mt-0">
                                    <AboutSection salon={salon} />
                                </TabsContent>
                            </div>
                        </Tabs>
                    </>
                )}
            </main>
            <BookingSheet />
        </div>
    );
}
