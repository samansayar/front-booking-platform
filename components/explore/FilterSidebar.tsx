// components/explore/FilterSidebar.tsx
"use client";

import { useState } from "react";
import { useExploreStore } from "@/lib/store/explore-store";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const CITIES = ["تهران", "مشهد", "اصفهان", "شیراز", "تبریز"];
const PRICE_RANGES = [
    { label: "اقتصادی", value: "budget" },
    { label: "متوسط", value: "moderate" },
    { label: "لوکس", value: "premium" },
];
const SERVICES = ["رنگ مو", "کراتینه", "میکاپ", "میکاپ عروس", "کوتاهی مو", "مانیکور"];
const RATINGS = [
    { label: "۴+ ستاره", value: 4 },
    { label: "۳+ ستاره", value: 3 },
    { label: "۲+ ستاره", value: 2 },
];

type Props = {
    isOpen: boolean;
    onClose: () => void;
};

export default function FilterSidebar({ isOpen, onClose }: Props) {
    const { filters, setFilters, applyFilters } = useExploreStore();
    const [local, setLocal] = useState(filters);
    const [city, setCity] = useState(filters.city ?? "all");

    const handleApply = () => {
        setFilters(local);
        setFilters({
            city: city === "all" ? undefined : city,
            // ... بقیه فیلترها
        });
        onClose();
    };

    const handleReset = () => {
        const reset = { searchQuery: "", sortBy: "popular" as const };
        setLocal(reset);
        setFilters(reset);
        applyFilters();
    };

    const toggleArray = <T,>(arr: T[] | undefined, val: T): T[] => {
        const current = arr ?? [];
        return current.includes(val)
            ? current.filter((v) => v !== val)
            : [...current, val];
    };

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent
                side="left"
                className="w-80 flex flex-col gap-0 p-0"
            >
                <SheetHeader className="px-5 py-4 border-b border-border">
                    <SheetTitle className="text-base font-semibold text-foreground">
                        فیلترها
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
                    {/* City */}
                    <section className="space-y-3">
                        <p className="text-sm font-medium text-foreground">شهر</p>
                        <Select
                            value={local.city ?? ""}
                            onValueChange={(v) =>
                                setLocal({ ...local, city: v || undefined })
                            }
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="همه شهرها" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">همه شهرها</SelectItem>
                                {CITIES.map((city) => (
                                    <SelectItem key={city} value={city}>
                                        {city}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </section>

                    <Separator />

                    {/* Price Range */}
                    <section className="space-y-3">
                        <p className="text-sm font-medium text-foreground">محدوده قیمت</p>
                        <div className="space-y-2.5">
                            {PRICE_RANGES.map(({ label, value }) => (
                                <div key={value} className="flex items-center gap-2.5">
                                    <Checkbox
                                        id={`price-${value}`}
                                        checked={local.priceRange?.includes(value) ?? false}
                                        onCheckedChange={(checked) =>
                                            setLocal({
                                                ...local,
                                                priceRange: toggleArray(local.priceRange, value),
                                            })
                                        }
                                    />
                                    <Label
                                        htmlFor={`price-${value}`}
                                        className="text-sm text-muted-foreground cursor-pointer"
                                    >
                                        {label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </section>

                    <Separator />

                    {/* Rating */}
                    <section className="space-y-3">
                        <p className="text-sm font-medium text-foreground">حداقل امتیاز</p>
                        <RadioGroup
                            value={local.rating?.toString() ?? "all"}
                            onValueChange={(v) =>
                                setLocal({
                                    ...local,
                                    rating: v === "all" ? undefined : Number(v),
                                })
                            }
                            className="space-y-2.5"
                        >
                            {RATINGS.map(({ label, value }) => (
                                <div key={value} className="flex items-center gap-2.5">
                                    <RadioGroupItem
                                        id={`rating-${value}`}
                                        value={value.toString()}
                                    />
                                    <Label
                                        htmlFor={`rating-${value}`}
                                        className="text-sm text-muted-foreground cursor-pointer"
                                    >
                                        {label}
                                    </Label>
                                </div>
                            ))}
                            <div className="flex items-center gap-2.5">
                                <RadioGroupItem id="rating-all" value="all" />
                                <Label
                                    htmlFor="rating-all"
                                    className="text-sm text-muted-foreground cursor-pointer"
                                >
                                    همه
                                </Label>
                            </div>
                        </RadioGroup>
                    </section>

                    <Separator />

                    {/* Services */}
                    <section className="space-y-3">
                        <p className="text-sm font-medium text-foreground">خدمات</p>
                        <div className="space-y-2.5">
                            {SERVICES.map((service) => (
                                <div key={service} className="flex items-center gap-2.5">
                                    <Checkbox
                                        id={`service-${service}`}
                                        checked={local.services?.includes(service) ?? false}
                                        onCheckedChange={() =>
                                            setLocal({
                                                ...local,
                                                services: toggleArray(local.services, service),
                                            })
                                        }
                                    />
                                    <Label
                                        htmlFor={`service-${service}`}
                                        className="text-sm text-muted-foreground cursor-pointer"
                                    >
                                        {service}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <SheetFooter className="px-5 py-4 border-t border-border flex gap-3">
                    <Button
                        variant="outline"
                        className="flex-1"
                        onClick={handleReset}
                    >
                        پاک کردن
                    </Button>
                    <Button className="flex-1" onClick={handleApply}>
                        اعمال فیلتر
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
