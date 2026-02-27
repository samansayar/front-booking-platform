"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { useAuthStore } from "@/lib/store/auth-store";
import { useSalonWizardStore } from "@/lib/store/salon-wizard-store";
import { useStatsStore } from "@/lib/store/stats-store";
import { API_BASE_URL, fetchApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SalonLocationMap } from "@/components/salon/salon-location-map";
import { UsernameSalonField } from "@/components/salon/username-salon-field";

export type SalonFormValues = {
  username: string;
  name: string;
  description: string;
  phone: string;
  address: string;
  city: string;
  instagram: string;
  telegram: string;
  lat: string;
  lng: string;
  isActive: boolean;
  profileImage?: FileList;
  bannerImage?: FileList;
};

type SalonFormPayload = {
  username: string;
  name: string;
  description?: string;
  phone: string;
  address?: string;
  city: string;
  socialLinks?: { instagram?: string; telegram?: string };
  lat?: number;
  lng?: number;
  isActive: boolean;
};

function buildPayload(values: SalonFormValues): SalonFormPayload {
  const normalizeHandle = (value: string) => value.trim().replace(/^@/, "");
  const instagramHandle = normalizeHandle(values.instagram);
  const telegramHandle = normalizeHandle(values.telegram);
  const { profileImage, bannerImage, instagram, telegram, lat, lng, ...rest } = values;
  return {
    ...rest,
    username: values.username.trim().toLowerCase(),
    ...(instagramHandle || telegramHandle
      ? {
          socialLinks: {
            instagram: instagramHandle ? `https://instagram.com/${instagramHandle}` : undefined,
            telegram: telegramHandle ? `https://t.me/${telegramHandle}` : undefined,
          },
        }
      : {}),
    ...(lat ? { lat: Number(lat) } : {}),
    ...(lng ? { lng: Number(lng) } : {}),
  };
}

async function uploadProfileImage(
  token: string,
  salonId: string,
  file: File
): Promise<boolean> {
  const fd = new FormData();
  fd.append("profileImage", file);
  const res = await fetch(`${API_BASE_URL}/api/v1/salons/${salonId}/profile-image`, {
    method: "PUT",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: fd,
  });
  return res.ok;
}

async function uploadBannerImage(
  token: string,
  salonId: string,
  file: File
): Promise<boolean> {
  const fd = new FormData();
  fd.append("bannerImage", file);
  const res = await fetch(`${API_BASE_URL}/api/v1/salons/${salonId}/banner-image`, {
    method: "PUT",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: fd,
  });
  return res.ok;
}

async function createSalonRequest(
  token: string,
  values: SalonFormValues
): Promise<{ id?: string; profileImageUploaded?: boolean; bannerImageUploaded?: boolean }> {
  const payload = buildPayload(values);
  const res = await fetchApi("/api/v1/salons", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
  if (!res.ok) throw { status: res.status };
  const salon = (await res.json()) as { id?: string };
  const id = salon.id;
  let profileImageUploaded: boolean | undefined;
  let bannerImageUploaded: boolean | undefined;
  if (id) {
    const profileFile = values.profileImage?.[0];
    if (profileFile) {
      try {
        profileImageUploaded = await uploadProfileImage(token, id, profileFile);
      } catch {
        profileImageUploaded = false;
      }
    }
    const bannerFile = values.bannerImage?.[0];
    if (bannerFile) {
      try {
        bannerImageUploaded = await uploadBannerImage(token, id, bannerFile);
      } catch {
        bannerImageUploaded = false;
      }
    }
  }
  return { ...salon, profileImageUploaded, bannerImageUploaded };
}

async function updateSalonRequest(
  token: string,
  salonId: string,
  values: SalonFormValues
): Promise<{ profileImageUploaded?: boolean; bannerImageUploaded?: boolean }> {
  const payload = buildPayload(values);
  const res = await fetchApi(`/api/v1/salons/${salonId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
    token,
  });
  if (!res.ok) throw { status: res.status };
  let profileImageUploaded: boolean | undefined;
  let bannerImageUploaded: boolean | undefined;
  const profileFile = values.profileImage?.[0];
  if (profileFile) {
    try {
      profileImageUploaded = await uploadProfileImage(token, salonId, profileFile);
    } catch {
      profileImageUploaded = false;
    }
  }
  const bannerFile = values.bannerImage?.[0];
  if (bannerFile) {
    try {
      bannerImageUploaded = await uploadBannerImage(token, salonId, bannerFile);
    } catch {
      bannerImageUploaded = false;
    }
  }
  return { profileImageUploaded, bannerImageUploaded };
}

function SummaryImagePreview({ url, label }: { url?: string | null; label: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200">{label}</p>
      {url ? (
        <div className="relative h-24 w-24 overflow-hidden rounded-md border border-dashed border-zinc-300 dark:border-zinc-700">
          <Image src={url} alt={label} fill className="object-cover" unoptimized />
        </div>
      ) : (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">تصویری انتخاب نشده است.</p>
      )}
    </div>
  );
}

const STEP_FIELDS: (keyof SalonFormValues)[][] = [
  ["username", "name", "city", "phone", "address", "description"],
  ["instagram", "telegram", "lat", "lng"],
  ["profileImage", "bannerImage", "isActive"],
  [],
];

const STEP_TITLES = [
  {
    title: "اطلاعات پایه سالن",
    description: "آدرس پیج (username)، نام، شهر، شماره تماس و توضیحات کوتاه سالن را وارد کنید.",
  },
  {
    title: "شبکه‌های اجتماعی و موقعیت",
    description: "لینک شبکه‌های اجتماعی و موقعیت جغرافیایی سالن را ثبت کنید.",
  },
  {
    title: "تصاویر و وضعیت نمایش",
    description: "تصویر پروفایل، بنر و وضعیت فعال بودن سالن را مشخص کنید.",
  },
  {
    title: "نتیجه نهایی و تایید",
    description: "جزئیات واردشده را بررسی کرده و پس از تایید، سالن ذخیره می‌شود.",
  },
];

export type SalonFormProps = {
  mode: "create" | "edit";
  editContext?: {
    salonId: string;
    profileImageUrl?: string | null;
    bannerImageUrl?: string | null;
  };
  cancelHref: string;
  successRedirectPath: string;
};

export function SalonForm({
  mode,
  editContext,
  cancelHref,
  successRedirectPath,
}: SalonFormProps) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const wizard = useSalonWizardStore();
  const setActiveSalons = useStatsStore((s) => s.setActiveSalons);
  const step = wizard.currentStep;
  const setField = wizard.setField;

  const form = useForm<SalonFormValues>({
    defaultValues: {
      username: wizard.username,
      name: wizard.name,
      description: wizard.description,
      phone: wizard.phone,
      address: wizard.address,
      city: wizard.city,
      instagram: wizard.instagram,
      telegram: wizard.telegram,
      lat: wizard.lat,
      lng: wizard.lng,
      isActive: wizard.isActive,
      profileImage: wizard.profileImage,
      bannerImage: wizard.bannerImage,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: SalonFormValues) => {
      if (!token) throw { status: 401 };
      if (mode === "create") return createSalonRequest(token, values);
      if (!editContext?.salonId) throw { status: 400 };
      return updateSalonRequest(token, editContext.salonId, values);
    },
    onSuccess: (data, _values) => {
      if (mode === "create") {
        useSalonWizardStore.getState().reset();
        const current = useStatsStore.getState().stats.activeSalons;
        setActiveSalons(current + 1);
        toast("سالن با موفقیت ایجاد شد", {
          description: "می‌توانید جزئیات سالن را بعداً هم ویرایش کنید.",
        });
      } else {
        toast("سالن به‌روزرسانی شد", {
          description: "مشخصات سالن با موفقیت ذخیره شد.",
        });
      }
      const profileImageUploaded = "profileImageUploaded" in data ? data.profileImageUploaded : undefined;
      const bannerImageUploaded = "bannerImageUploaded" in data ? data.bannerImageUploaded : undefined;
      if (profileImageUploaded === false || bannerImageUploaded === false) {
        toast.error("آپلود تصویر با مشکل مواجه شد", {
          description:
            mode === "create"
              ? "سالن ایجاد شد، اما یکی از تصاویر ذخیره نشد. می‌توانید بعداً از بخش ویرایش سالن دوباره آپلود کنید."
              : "یکی از تصاویر ذخیره نشد. می‌توانید دوباره تلاش کنید.",
        });
      }
      router.push(successRedirectPath);
    },
    onError: (err: { status?: number }) => {
      const status = err?.status;
      if (status === 401 || status === 403) {
        toast.error("عدم دسترسی", {
          description: "دسترسی لازم را ندارید یا ورود شما منقضی شده است.",
        });
      } else if (status === 409) {
        toast.error("آدرس پیج قبلاً استفاده شده", {
          description: "لطفاً یک آدرس پیج دیگر انتخاب کنید.",
        });
      } else {
        toast.error(mode === "create" ? "خطا در ایجاد سالن" : "خطا در به‌روزرسانی سالن", {
          description: "لطفاً اتصال اینترنت و اطلاعات فرم را بررسی کرده و دوباره تلاش کنید.",
        });
      }
    },
  });

  const onSubmit = (values: SalonFormValues) => mutation.mutate(values);
  const loading = mutation.isPending;

  const handleNext = async () => {
    const fields = STEP_FIELDS[step];
    const valid = await form.trigger(fields);
    if (!valid) return;
    wizard.setStep(Math.min(step + 1, STEP_FIELDS.length - 1));
  };

  const handlePrev = () => wizard.setStep(Math.max(step - 1, 0));

  const submitLabel =
    mode === "create"
      ? loading
        ? "در حال ایجاد سالن..."
        : "ثبت سالن"
      : loading
        ? "در حال ذخیره..."
        : "ذخیره تغییرات";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 text-right">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            مرحله {step + 1} از {STEP_TITLES.length}
          </p>
          <CardTitle>{STEP_TITLES[step]?.title ?? (mode === "edit" ? "ویرایش سالن" : "ایجاد سالن جدید")}</CardTitle>
          <CardDescription>{STEP_TITLES[step]?.description}</CardDescription>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 text-xs" dir="rtl">
          {STEP_TITLES.map((s, index) => (
            <div key={s.title} className="flex flex-1 flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => wizard.setStep(index)}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-[11px] transition-colors",
                  index === step
                    ? "border-primary bg-primary text-primary-foreground"
                    : index < step
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                      : "border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
                )}
              >
                {index + 1}
              </button>
              <span
                className={cn(
                  "line-clamp-1 text-[11px]",
                  index === step ? "text-primary" : "text-zinc-500 dark:text-zinc-400"
                )}
              >
                {s.title}
              </span>
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" dir="rtl">
            {step === 0 && (
              <>
                <FormField
                  control={form.control}
                  name="username"
                  rules={{
                    required: "آدرس پیج سالن الزامی است.",
                    pattern: {
                      value: /^[a-z0-9_-]{3,30}$/,
                      message: "فقط حروف انگلیسی کوچک، اعداد، خط تیره و آندرلاین (۳ تا ۳۰ کاراکتر)",
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <FormItem className="text-right">
                      <FormLabel>آدرس پیج سالن (مثل اینستاگرام) *</FormLabel>
                      <FormControl>
                        <UsernameSalonField
                          value={field.value}
                          onChange={(v) => {
                            field.onChange(v);
                            setField("username", v);
                          }}
                          onBlur={field.onBlur}
                          error={fieldState.error?.message}
                          excludeSalonId={mode === "edit" ? editContext?.salonId : undefined}
                          baseUrl={
                            typeof window !== "undefined" ? window.location.origin : ""
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    rules={{ required: "نام سالن الزامی است." }}
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>نام سالن *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("name", e.target.value);
                            }}
                            placeholder="مثال: Barber Shop Tehran"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    rules={{ required: "شهر الزامی است." }}
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>شهر *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("city", e.target.value);
                            }}
                            placeholder="تهران"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    rules={{ required: "شماره تماس الزامی است." }}
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>شماره تماس *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("phone", e.target.value);
                            }}
                            type="tel"
                            placeholder="+9821..."
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>آدرس</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("address", e.target.value);
                            }}
                            placeholder="آدرس کامل سالن"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>توضیحات</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            setField("description", e.target.value);
                          }}
                          rows={3}
                          placeholder="یک توضیح کوتاه درباره سالن و خدمات شما..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="instagram"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>اینستاگرام</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("instagram", e.target.value);
                            }}
                            placeholder="نام کاربری (بدون @)"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="telegram"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>تلگرام</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setField("telegram", e.target.value);
                            }}
                            placeholder="آیدی (با یا بدون @)"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="lat"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>عرض جغرافیایی (lat)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setField("lat", e.target.value);
                              }}
                              inputMode="decimal"
                              placeholder="مثال: 35.6892"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lng"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>طول جغرافیایی (lng)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setField("lng", e.target.value);
                              }}
                              inputMode="decimal"
                              placeholder="مثال: 51.3890"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <SalonLocationMap
                    lat={wizard.lat ? Number(wizard.lat) : undefined}
                    lng={wizard.lng ? Number(wizard.lng) : undefined}
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <ImageUploadField
                    control={form.control}
                    name="profileImage"
                    label="تصویر پروفایل سالن"
                    existingImageUrl={editContext?.profileImageUrl}
                    onFilesChange={(files) => setField("profileImage", files ?? undefined)}
                    onPreviewChange={(url) => setField("profileImagePreviewUrl", url ?? null)}
                  />
                  <ImageUploadField
                    control={form.control}
                    name="bannerImage"
                    label="تصویر بنر سالن"
                    existingImageUrl={editContext?.bannerImageUrl}
                    onFilesChange={(files) => setField("bannerImage", files ?? undefined)}
                    onPreviewChange={(url) => setField("bannerImagePreviewUrl", url ?? null)}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 text-right dark:border-zinc-800">
                      <div className="space-y-1">
                        <FormLabel>فعال بودن سالن</FormLabel>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          اگر فعال باشد، نوبت‌گیری برای این سالن امکان‌پذیر است.
                        </p>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={(value) => {
                            field.onChange(value);
                            setField("isActive", value);
                          }}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </>
            )}

            {step === 3 && (
              (() => {
                const summaryValues = form.getValues();
                return (
                  <div className="space-y-4 text-right">
                    <h2 className="text-lg font-semibold">بررسی نهایی اطلاعات سالن</h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {mode === "create"
                        ? "لطفاً اطلاعات زیر را بررسی کنید. پس از تایید، سالن ایجاد شده و در صورت انتخاب، تصاویر پروفایل و بنر نیز آپلود خواهند شد."
                        : "لطفاً اطلاعات زیر را بررسی کنید. پس از تایید، تغییرات و در صورت انتخاب تصاویر جدید، آپلود آن‌ها انجام می‌شود."}
                    </p>
                    <div className="grid gap-4 md:grid-cols-3 text-sm">
                      <div className="space-y-1">
                        <p>
                          <span className="font-medium">آدرس پیج:</span>{" "}
                          {summaryValues.username ? (
                            <span dir="ltr" className="font-mono text-primary">
                              @{summaryValues.username}
                            </span>
                          ) : (
                            "—"
                          )}
                        </p>
                        <p>
                          <span className="font-medium">نام سالن:</span> {summaryValues.name || "—"}
                        </p>
                        <p>
                          <span className="font-medium">شهر:</span> {summaryValues.city || "—"}
                        </p>
                        <p>
                          <span className="font-medium">شماره تماس:</span> {summaryValues.phone || "—"}
                        </p>
                        <p>
                          <span className="font-medium">آدرس:</span> {summaryValues.address || "—"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p>
                          <span className="font-medium">اینستاگرام:</span> {summaryValues.instagram || "—"}
                        </p>
                        <p>
                          <span className="font-medium">تلگرام:</span> {summaryValues.telegram || "—"}
                        </p>
                        <p>
                          <span className="font-medium">موقعیت مکانی:</span>{" "}
                          {summaryValues.lat && summaryValues.lng
                            ? `${summaryValues.lat}, ${summaryValues.lng}`
                            : "ثبت نشده"}
                        </p>
                        <p>
                          <span className="font-medium">وضعیت سالن:</span>{" "}
                          {summaryValues.isActive ? "فعال" : "غیرفعال"}
                        </p>
                      </div>
                      <div className="space-y-3">
                        <SummaryImagePreview
                          url={wizard.profileImagePreviewUrl}
                          label="پیش‌نمایش تصویر پروفایل"
                        />
                        <SummaryImagePreview
                          url={wizard.bannerImagePreviewUrl}
                          label="پیش‌نمایش تصویر بنر"
                        />
                      </div>
                    </div>
                    <div className="mt-2 rounded-md bg-zinc-50 p-3 text-xs text-zinc-600 dark:bg-zinc-900/40 dark:text-zinc-300">
                      <p>
                        {mode === "create"
                          ? "با زدن دکمه «ثبت سالن»، ابتدا سالن ایجاد می‌شود و سپس (در صورت انتخاب تصاویر) درخواست‌های آپلود تصویر پروفایل و بنر به سرور ارسال خواهند شد."
                          : "با زدن دکمه «ذخیره تغییرات»، مشخصات سالن به‌روزرسانی می‌شود و در صورت انتخاب تصاویر جدید، آپلود آن‌ها انجام می‌شود."}
                      </p>
                    </div>
                  </div>
                );
              })()
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button type="button" variant="outline" asChild>
                <Link href={cancelHref}>انصراف</Link>
              </Button>
              <div className="flex items-center gap-2">
                {step > 0 && (
                  <Button type="button" variant="outline" onClick={handlePrev}>
                    مرحله قبل
                  </Button>
                )}
                {step < STEP_TITLES.length - 1 ? (
                  <Button type="button" onClick={handleNext} disabled={loading}>
                    مرحله بعد
                  </Button>
                ) : (
                  <Button type="submit" disabled={loading}>
                    {submitLabel}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
