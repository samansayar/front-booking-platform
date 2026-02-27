"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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
import { useCreateServiceMutation } from "@/lib/queries/services";

export type ServiceFormValues = {
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
};

export type ServiceFormProps = {
  salonId: string;
  salonName?: string;
  cancelHref: string;
  successRedirectPath: string;
};

export function ServiceForm({
  salonId,
  salonName,
  cancelHref,
  successRedirectPath,
}: ServiceFormProps) {
  const router = useRouter();
  const createMutation = useCreateServiceMutation(salonId);

  const form = useForm<ServiceFormValues>({
    defaultValues: {
      name: "",
      description: "",
      durationMinutes: 30,
      price: 0,
      isActive: true,
    },
  });

  async function onSubmit(values: ServiceFormValues) {
    try {
      await createMutation.mutateAsync({
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        durationMinutes: Number(values.durationMinutes),
        price: Number(values.price),
        isActive: values.isActive,
      });
      toast.success("سرویس با موفقیت ایجاد شد.");
      router.push(successRedirectPath);
    } catch (e) {
      const err = e as Error;
      if (err.message === "UNAUTHORIZED") {
        toast.error("لطفاً دوباره وارد شوید.");
        return;
      }
      toast.error("خطا در ایجاد سرویس. لطفاً دوباره تلاش کنید.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ایجاد سرویس</CardTitle>
        <CardDescription>
          {salonName
            ? `افزودن سرویس جدید به سالن «${salonName}»`
            : "نام، مدت زمان، قیمت و توضیحات سرویس را وارد کنید."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
            dir="rtl"
          >
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "نام سرویس الزامی است." }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام سرویس</FormLabel>
                  <FormControl>
                    <Input placeholder="مثال: اصلاح مو" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>توضیحات (اختیاری)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="توضیحات کوتاه درباره سرویس"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="durationMinutes"
                rules={{
                  required: "مدت زمان الزامی است.",
                  min: { value: 1, message: "حداقل ۱ دقیقه وارد کنید." },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>مدت زمان (دقیقه)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="۳۰"
                        {...field}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                rules={{
                  required: "قیمت الزامی است.",
                  min: { value: 0, message: "قیمت نمی‌تواند منفی باشد." },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>قیمت (تومان)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        placeholder="۱۵۰۰۰۰"
                        {...field}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">فعال برای نوبت‌گیری</FormLabel>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      سرویس در لیست نوبت‌گیری نمایش داده شود
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="submit"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "در حال ذخیره..." : "ذخیره سرویس"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={cancelHref}>انصراف</Link>
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
