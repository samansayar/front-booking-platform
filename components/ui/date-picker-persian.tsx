"use client"

import * as React from "react"

import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

type DatePickerPersianProps = {
  value?: Date
  onChange?: (date: Date | undefined) => void
  className?: string
  title?: string
  description?: string
  compact?: boolean
  calendarProps?: Omit<React.ComponentProps<typeof Calendar>, "mode" | "selected" | "onSelect">
}

const persianDateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
})

const persianWeekdays = ["ی", "د", "س", "چ", "پ", "ج", "ش"]

function toPersianDigits(value: string) {
  return value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit)
}

function formatPersianDate(date: Date) {
  return toPersianDigits(persianDateFormatter.format(date))
}

function DatePickerPersian({
  value,
  onChange,
  className,
  title = "انتخاب روز",
  description = "یک روز مناسب برای رزرو انتخاب کنید",
  compact = false,
  calendarProps,
}: DatePickerPersianProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-lg border-border/60 bg-card",
        className
      )}
    >
      {!compact && (
        <div className="px-4 py-3">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="mt-3 rounded-xl bg-muted/35 px-3 py-2.5">
            <p className="text-[11px] text-muted-foreground">تاریخ انتخاب‌شده</p>
            <p className="mt-0.5 truncate text-sm font-medium text-foreground">
              {value ? formatPersianDate(value) : "هنوز انتخاب نشده"}
            </p>
          </div>
        </div>
      )}

      <div className={cn("p-2 sm:p-3 relative", compact && "p-1 sm:p-2")}>
        <Calendar
          mode="single"
          selected={value}
          onSelect={onChange}
          className=""
          classNames={{
            root: cn("rounded-lg relative !w-72 mx-auto h-76 p-2 sm:p-3", compact && "p-2"),
            months: "flex  flex-col",
            month: "w-full gap-3",
            month_caption:
              "relative mb-2 flex h-11 items-center justify-center rounded-xl bg-muted/30 px-12",
            caption_label: "select-none text-sm font-semibold text-foreground",
            nav: "absolute inset-x-3 top-4 flex items-center justify-between",
            button_previous:
              "size-9 rounded-xl flex justify-center items-center border-border/50 bg-background shadow-none hover:bg-accent/50 rotate-180 z-40 active:scale-[0.98]",
            button_next:
              "size-9 rounded-xl flex justify-center items-center border-border/50 bg-background shadow-none hover:bg-accent/50 rotate-180 z-40 active:scale-[0.98]",
            weekdays: "mb-1 grid grid-cols-7 gap-1",
            weekday:
              "flex h-8 items-center justify-center rounded-lg text-[0.72rem] font-medium text-muted-foreground",
            week: "mt-1 grid grid-cols-7 gap-1",
            day: "aspect-square p-0 text-center",
            today: "rounded-xl  border-primary/15 bg-accent/70 text-accent-foreground",
            outside: "text-muted-foreground/40 aria-selected:text-muted-foreground/40",
          }}
          formatters={{
            formatCaption: (date) =>
              toPersianDigits(
                date.toLocaleDateString("fa-IR-u-ca-persian", {
                  year: "numeric",
                  month: "long",
                })
              ),
            formatWeekdayName: (date) => persianWeekdays[date.getDay()],
            formatDay: (date) =>
              toPersianDigits(
                date.toLocaleDateString("fa-IR-u-ca-persian", { day: "numeric" })
              ),
            formatMonthDropdown: (date) =>
              date.toLocaleDateString("fa-IR-u-ca-persian", { month: "long" }),
            formatYearDropdown: (date) =>
              toPersianDigits(
                date.toLocaleDateString("fa-IR-u-ca-persian", { year: "numeric" })
              ),
          }}
          {...calendarProps}
        />
      </div>
    </section>
  )
}

export { DatePickerPersian }
