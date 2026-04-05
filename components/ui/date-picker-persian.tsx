"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"
import moment from "jalali-moment"

type DatePickerPersianProps = {
    value?: Date
    onChange?: (date: Date | undefined) => void
    className?: string
    title?: string
    description?: string
    compact?: boolean
    calendarProps?: Omit<React.ComponentProps<typeof Calendar>, "mode" | "selected" | "onSelect">
}

const persianWeekdays = ["ی", "د", "س", "چ", "پ", "ج", "ش"]

const persianMonths = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
]

function toPersianDigits(value: string | number) {
    return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit)
}

function formatPersianDate(date: Date) {
    return moment(date).locale("fa").format("dddd، jD jMMMM jYYYY")
}

type PickerMode = "day" | "month" | "year"

function DatePickerPersian({
    value,
    onChange,
    className,
    title = "انتخاب روز",
    description = "یک روز مناسب برای رزرو انتخاب کنید",
    compact = false,
    calendarProps,
}: DatePickerPersianProps) {
    const [mode, setMode] = React.useState<PickerMode>("day")
    const [currentDate, setCurrentDate] = React.useState(() => value || new Date())

    React.useEffect(() => {
        if (value) {
            setCurrentDate(value)
        }
    }, [value])

    const jMoment = moment(currentDate).locale("fa")
    const currentYear = parseInt(jMoment.format("jYYYY"))
    const currentMonth = parseInt(jMoment.format("jM"))

    const handleMonthSelect = (monthIndex: number) => {
        const newDate = moment(currentDate).locale("fa").jMonth(monthIndex).toDate()
        setCurrentDate(newDate)
        setMode("day")
    }

    const handleYearSelect = (year: number) => {
        const newDate = moment(currentDate).locale("fa").jYear(year).toDate()
        setCurrentDate(newDate)
        setMode("month")
    }

    const handlePrevMonth = (e) => {
        e.preventDefault();
        const newDate = moment(currentDate).locale("fa").subtract(1, "jMonth").toDate()
        setCurrentDate(newDate)
    }

    const handleNextMonth = (e) => {
        e.preventDefault();
        const newDate = moment(currentDate).locale("fa").add(1, "jMonth").toDate()
        setCurrentDate(newDate)
    }

    const years = Array.from({ length: 100 }, (_, i) => currentYear - 50 + i)

    return (
        <section className={cn("overflow-hidden rounded-lg border-border/60 bg-card", className)}>
            {!compact && (
                <motion.div
                    className="px-4 py-3"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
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
                </motion.div>
            )}

            <div className={cn("p-2 sm:p-3 relative", compact && "p-1 sm:p-2")}>
                <div className="rounded-lg relative !w-72 mx-auto p-2 sm:p-3">
                    <div className="relative mb-2 flex h-11 items-center justify-center rounded-xl bg-muted/30 px-12">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => setMode(mode === "day" ? "month" : mode === "month" ? "year" : "year")}
                            className="select-none text-sm font-semibold text-foreground hover:text-primary transition-colors"
                        >
                            {mode === "day" && toPersianDigits(`${persianMonths[currentMonth - 1]} ${currentYear}`)}
                            {mode === "month" && toPersianDigits(currentYear)}
                            {mode === "year" && "انتخاب سال"}
                        </motion.button>

                        {mode === "day" && (
                            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    onClick={handleNextMonth}
                                    className="size-9 rounded-xl flex justify-center items-center bg-background hover:bg-accent/50 rotate-180 pointer-events-auto"
                                >
                                    <ChevronLeft className="size-4" />
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    onClick={handlePrevMonth}
                                    className="size-9 rounded-xl flex justify-center items-center bg-background hover:bg-accent/50 rotate-180 pointer-events-auto"
                                >
                                    <ChevronRight className="size-4" />
                                </motion.button>
                            </div>
                        )}
                    </div>

                    <AnimatePresence mode="wait">
                        {mode === "day" && (
                            <motion.div
                                key="day"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                            >
                                <Calendar
                                    mode="single"
                                    selected={value}
                                    onSelect={onChange}
                                    month={currentDate}
                                    onMonthChange={setCurrentDate}
                                    classNames={{
                                        root: "w-full",
                                        months: "flex flex-col",
                                        month: "w-full gap-3",
                                        month_caption: "hidden",
                                        nav: "hidden",
                                        weekdays: "mb-1 grid grid-cols-7 gap-1",
                                        weekday: "flex h-8 items-center justify-center rounded-lg text-[0.72rem] font-medium text-muted-foreground",
                                        week: "mt-1 grid grid-cols-7 gap-1",
                                        day: "aspect-square p-0 text-center",
                                        day_button: "size-full rounded-xl hover:bg-accent/50 transition-colors",
                                        selected: "bg-primary text-primary-foreground hover:bg-primary/90",
                                        today: "border border-primary/15 bg-accent/70",
                                        outside: "text-muted-foreground/40",
                                    }}
                                    formatters={{
                                        formatWeekdayName: (date) => persianWeekdays[date.getDay()],
                                        formatDay: (date) => toPersianDigits(moment(date).locale("fa").format("jD")),
                                    }}
                                    {...calendarProps}
                                />
                            </motion.div>
                        )}

                        {mode === "month" && (
                            <motion.div
                                key="month"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="grid grid-cols-3 gap-2 py-2"
                            >
                                {persianMonths.map((month, index) => (
                                    <motion.button
                                        key={month}
                                        whileTap={{ scale: 0.95 }}
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleMonthSelect(index)
                                        }}
                                        className={cn(
                                            "py-3 rounded-xl text-sm font-medium transition-colors",
                                            currentMonth === index + 1
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted/30 hover:bg-accent/50"
                                        )}
                                    >
                                        {month}
                                    </motion.button>
                                ))}
                            </motion.div>
                        )}

                        {mode === "year" && (
                            <motion.div
                                key="year"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="max-h-64 overflow-y-auto grid grid-cols-3 gap-2 py-2"
                            >
                                {years.map((year) => (
                                    <motion.button
                                        key={year}
                                        type="button"
                                        whileTap={{ scale: 0.95 }}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleYearSelect(year)
                                        }
                                        }
                                        className={cn(
                                            "py-3 rounded-xl text-sm font-medium transition-colors",
                                            currentYear === year
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted/30 hover:bg-accent/50"
                                        )}
                                    >
                                        {toPersianDigits(year)}
                                    </motion.button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </section >
    )
}

export { DatePickerPersian }
