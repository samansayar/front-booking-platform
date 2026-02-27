"use client";

import * as React from "react";
import Image from "next/image";
import {
  Expand,
  ImageDown,
  ImageIcon,
  MinimizeIcon,
  FileText,
} from "lucide-react";

import { Input } from "./input";
import { Button } from "./button";
import { cn } from "@/lib/utils";

type UploadedFile = {
  data: string;
  type: string;
  name: string;
};

export interface FileUploadFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  desc?: string;
  /**
   * مقدار فعلی فایل (base64 + متادیتا)
   */
  file?: UploadedFile | null;
  /**
   * کال‌بک برای زمانی که فایل جدید انتخاب یا حذف می‌شود
   */
  onFileChange?: (file: UploadedFile | null) => void;
}

export const FileUploadField = React.memo(
  React.forwardRef<HTMLInputElement, FileUploadFieldProps>(
    (
      {
        label,
        desc,
        file,
        onChange,
        onFileChange,
        disabled,
        id,
        className,
        ...props
      },
      ref
    ) => {
      const [isExpanded, setIsExpanded] = React.useState(false);
      const [imageError, setImageError] = React.useState(false);
      const [isDragging, setIsDragging] = React.useState(false);

      const isValidBase64DataUrl = (data: string): boolean => {
        if (!data) return false;
        return (
          data.startsWith("data:image/") ||
          data.startsWith("data:application/pdf") ||
          data.startsWith("data:")
        );
      };

      const isPDF = (f: UploadedFile | null): boolean => {
        if (!f) return false;
        return (
          f.type === "application/pdf" ||
          f.data.startsWith("data:application/pdf")
        );
      };

      const isImage = (f: UploadedFile | null): boolean => {
        if (!f) return false;
        return (
          f.type.startsWith("image/") || f.data.startsWith("data:image/")
        );
      };

      const processFile = React.useCallback(
        async (selectedFile: File) => {
          if (!onFileChange) return;

          if (selectedFile.size > 10 * 1024 * 1024) {
            alert("حجم فایل نباید بیشتر از ۱۰ مگابایت باشد");
            return;
          }

          const isImageFile = selectedFile.type.startsWith("image/");
          const isPDFFile = selectedFile.type === "application/pdf";

          const fileName = selectedFile.name.toLowerCase();
          const imageExtensions = [
            ".png",
            ".jpg",
            ".jpeg",
            ".gif",
            ".webp",
            ".bmp",
            ".svg",
          ];
          const pdfExtension = ".pdf";
          const hasImageExtension = imageExtensions.some((ext) =>
            fileName.endsWith(ext)
          );
          const hasPDFExtension = fileName.endsWith(pdfExtension);

          if (
            !isImageFile &&
            !isPDFFile &&
            !hasImageExtension &&
            !hasPDFExtension
          ) {
            alert(
              "فقط فایل‌های تصویری (PNG, JPG, JPEG, GIF, WEBP, BMP, SVG) و PDF مجاز هستند"
            );
            return;
          }

          const isValidImage = isImageFile || hasImageExtension;
          const isValidPDF = isPDFFile || hasPDFExtension;

          try {
            if (isValidImage || isValidPDF) {
              const reader = new FileReader();
              reader.onerror = () => {
                console.error("خطا در خواندن فایل");
                alert("خطا در خواندن فایل. لطفاً دوباره تلاش کنید.");
              };
              reader.onloadend = () => {
                try {
                  const base64String = reader.result as string;
                  if (!base64String) {
                    throw new Error("فایل خالی است");
                  }
                  onFileChange({
                    data: base64String,
                    type: selectedFile.type,
                    name: selectedFile.name,
                  });
                } catch (error) {
                  console.error("خطا در پردازش فایل:", error);
                  alert("خطا در پردازش فایل. لطفاً دوباره تلاش کنید.");
                }
              };
              reader.readAsDataURL(selectedFile);
            }
          } catch (error) {
            console.error("خطا در پردازش فایل:", error);
            alert("خطا در پردازش فایل. لطفاً دوباره تلاش کنید.");
          }

          setImageError(false);
        },
        [onFileChange]
      );

      const handleChange = React.useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
          const selectedFile = e.target.files?.[0];
          if (onChange) onChange(e);

          if (selectedFile) {
            await processFile(selectedFile);
          } else if (onFileChange) {
            onFileChange(null);
          }
        },
        [onChange, processFile, onFileChange]
      );

      const handleDragEnter = React.useCallback(
        (e: React.DragEvent) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) {
            setIsDragging(true);
          }
        },
        [disabled]
      );

      const handleDragLeave = React.useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const relatedTarget = e.relatedTarget as HTMLElement;
        if (!e.currentTarget.contains(relatedTarget)) {
          setIsDragging(false);
        }
      }, []);

      const handleDragOver = React.useCallback(
        (e: React.DragEvent) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) {
            e.dataTransfer.dropEffect = "copy";
          }
        },
        [disabled]
      );

      const handleDrop = React.useCallback(
        async (e: React.DragEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);

          if (disabled) return;

          const droppedFile = e.dataTransfer.files?.[0];
          if (droppedFile) {
            await processFile(droppedFile);
          }
        },
        [disabled, processFile]
      );

      React.useEffect(() => {
        if (!file?.data || !isValidBase64DataUrl(file.data)) {
          setImageError(false);
        }
      }, [file?.data]);

      return (
        <div className={cn("w-full", className)}>
          <label
            htmlFor={id}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "p-5 border mx-auto text-muted-foreground/70 text-center rounded-[12px] row items-center gap-y-2 w-full bg-transparent relative cursor-pointer transition-all duration-200",
              file && "bg-muted",
              !file?.data ? "h-[200px]" : "h-auto",
              disabled && "opacity-50 cursor-not-allowed",
              isDragging &&
                "border-primary border-2 border-dashed bg-primary/5 scale-[1.02] shadow-lg"
            )}
          >
            {file?.data &&
            isValidBase64DataUrl(file.data) &&
            !imageError ? (
              isPDF(file) ? (
                <div className="space-y-3 w-full">
                  <div className="relative w-full h-[200px] flex items-center justify-center bg-muted rounded-lg border-2 border-dashed border-primary/20">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <FileText className="size-12 text-primary" />
                      <div className="text-center">
                        <p className="font-medium text-sm">
                          {file.name || "فایل PDF"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          فایل PDF با موفقیت آپلود شد
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : isImage(file) ? (
                <div className="space-y-3 w-full">
                  <div
                    className={cn(
                      "relative w-full transition-all duration-300",
                      isExpanded ? "h-auto" : "h-[200px]"
                    )}
                  >
                    <Image
                      src={file.data}
                      alt="تصویر آپلود شده"
                      width={0}
                      height={0}
                      sizes="100vw"
                      className={cn(
                        "w-full transition-all duration-300",
                        isExpanded
                          ? "h-auto"
                          : "h-[200px] object-cover"
                      )}
                      unoptimized
                      onError={() => {
                        setImageError(true);
                        if (onFileChange) {
                          onFileChange(null);
                        }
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
              ) : null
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
                  {isDragging ? "فایل را رها کنید" : label}
                </span>
                {desc && (
                  <span className="block text-xs text-muted-foreground mt-1">
                    {desc}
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

          <Input
            {...props}
            ref={ref}
            className="hidden"
            id={id}
            type="file"
            disabled={disabled}
            onChange={handleChange}
            accept={
              props.accept ||
              "image/png,image/jpeg,image/jpg,image/webp,image/bmp,image/gif,application/pdf"
            }
            autoComplete="off"
          />
        </div>
      );
    }
  )
);

FileUploadField.displayName = "FileUploadField";

