"use client";

import * as React from "react";
import Image from "next/image";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Expand, ImageDown, ImageIcon, MinimizeIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";

type BaseProps = {
  label?: string;
  description?: string;
  className?: string;
  /**
   * اجازه انتخاب چند تصویر (در حال حاضر در فرم سالن از تک‌تصویر استفاده می‌شود)
   */
  multiple?: boolean;
  /**
   * URL تصویر موجود (مثلاً در حالت ویرایش). وقتی فایل جدیدی انتخاب نشده نمایش داده می‌شود.
   */
  existingImageUrl?: string | null;
};

export type ImageUploadFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = BaseProps & {
  control: Control<TFieldValues>;
  name: TName;
  /**
   * کال‌بک اختیاری برای زمانی که فایل‌ها تغییر می‌کنند
   * (برای همگام‌سازی با Zustand در ویزارد سالن)
   */
  onFilesChange?: (files: FileList | null) => void;
  /**
   * کال‌بک اختیاری برای زمانی که URL پیش‌نمایش تغییر می‌کند
   * (برای نمایش پیش‌نمایش در مرحله خلاصه)
   */
  onPreviewChange?: (url: string | null) => void;
};

export function ImageUploadField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  description,
  className,
  multiple,
  existingImageUrl,
  onFilesChange,
  onPreviewChange,
}: ImageUploadFieldProps<TFieldValues, TName>) {
  const [preview, setPreview] = React.useState<string | null>(null);
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const inputId = React.useId();
  const displayUrl = preview ?? existingImageUrl ?? null;

  const handleFilesChange = (files: FileList | null) => {
    const file = files?.[0];

    // پاک‌سازی URL قبلی (در صورت وجود)
    setPreview((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return prev;
    });

    if (!file || !file.type.startsWith("image/")) {
      setPreview(null);
      setImageError(false);
      onPreviewChange?.(null);
      onFilesChange?.(files ?? null);
      return;
    }

    const next = URL.createObjectURL(file);
    setPreview(next);
    setImageError(false);
    onPreviewChange?.(next);
    onFilesChange?.(files ?? null);
  };

  React.useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("text-right", className)}>
          {label && <FormLabel htmlFor={inputId}>{label}</FormLabel>}
          <FormControl>
            <div className="flex flex-col gap-2">
              <label
                htmlFor={inputId}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = "copy";
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const relatedTarget = e.relatedTarget as HTMLElement;
                  if (!e.currentTarget.contains(relatedTarget)) {
                    setIsDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                  const files = e.dataTransfer.files;
                  if (!files || files.length === 0) return;
                  handleFilesChange(files);
                  field.onChange(files);
                  onFilesChange?.(files);
                }}
                className={cn(
                  "p-4 border mx-auto text-muted-foreground/70 text-center rounded-[12px] row items-center gap-y-2 w-full bg-transparent relative cursor-pointer transition-all duration-200",
                  displayUrl && "bg-muted",
                  !displayUrl ? "h-[200px]" : "h-auto",
                  isDragging &&
                    "border-primary border-2 border-dashed bg-primary/5 scale-[1.02] shadow-lg"
                )}
              >
                {displayUrl && !imageError ? (
                  <div className="space-y-3 w-full">
                    <div
                      className={cn(
                        "relative w-full transition-all duration-300",
                        isExpanded ? "h-auto" : "h-[200px]"
                      )}
                    >
                      <Image
                        src={displayUrl}
                        alt="تصویر آپلود شده"
                        width={0}
                        height={0}
                        sizes="100vw"
                        className={cn(
                          "w-full transition-all duration-300",
                          isExpanded ? "h-auto" : "h-[200px] object-cover"
                        )}
                        unoptimized
                        onError={() => {
                          setImageError(true);
                          setPreview((prev) => {
                            if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
                            return null;
                          });
                        }}
                      />
                      <div className="absolute inset-0 bg-black/10 hover:bg-black/20 transition-colors">
                        <div className="absolute top-2 right-2">
                          <ImageIcon className="size-5 text-white" />
                        </div>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsExpanded((prev) => !prev);
                      }}
                      className="w-full"
                    >
                      {isExpanded ? (
                        <>
                          <MinimizeIcon className="size-4 ml-2" />
                          نمایش کوچک‌تر
                        </>
                      ) : (
                        <>
                          <Expand className="size-4 ml-2" />
                          نمایش کامل تصویر
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="row-col justify-center items-center gap-y-4 w-full h-full">
                    <span className="w-full mx-auto items-center">
                      <div className="relative z-10 w-full flex justify-center">
                        <ImageDown
                          className={cn(
                            "size-6 transition-all duration-200",
                            isDragging && "scale-125 text-primary"
                          )}
                        />
                      </div>
                    </span>
                    <span className="w-full font-normal text-sm">
                      {isDragging ? "تصویر را رها کنید" : "برای انتخاب یا رها کردن تصویر اینجا کلیک کنید"}
                    </span>
                    {description && (
                      <span className="block text-xs text-muted-foreground mt-1">
                        {description}
                      </span>
                    )}
                    {imageError && (
                      <span className="text-xs text-destructive mt-2">
                        خطا در نمایش تصویر. لطفا دوباره آپلود کنید.
                      </span>
                    )}
                  </div>
                )}
              </label>

              <input
                id={inputId}
                type="file"
                accept="image/*"
                multiple={multiple}
                className="hidden"
                onChange={(event) => {
                  const files = event.target.files;
                  handleFilesChange(files);
                  field.onChange(files ?? undefined);
                  onFilesChange?.(files);
                }}
              />
            </div>
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

