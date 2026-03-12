"use client";

import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import type { Plan, BillingCycle } from "@/lib/types";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscriptionsStore } from "@/lib/store/subscription";
import { createSubscription, getAvailablePlans } from "@/lib/queries/subscriptions";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CreateSubscriptionModalProps {
    salonId: number;
    open: boolean;
    onClose: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const BILLING_CYCLES: {
    value: BillingCycle;
    label: string;
    discount?: string;
    multiplier: number;
    discountRate: number;
}[] = [
        {
            value: "monthly",
            label: "ماهانه",
            multiplier: 1,
            discountRate: 1,
        },
        {
            value: "quarterly",
            label: "سه‌ماهه",
            discount: "۵٪ تخفیف",
            multiplier: 3,
            discountRate: 0.95,
        },
        {
            value: "yearly",
            label: "سالانه",
            discount: "۲۰٪ تخفیف",
            multiplier: 12,
            discountRate: 0.8,
        },
    ];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcPrice(basePrice: number, cycle: BillingCycle): number {
    const found = BILLING_CYCLES.find((c) => c.value === cycle);
    if (!found) return basePrice;
    return Math.round(basePrice * found.multiplier * found.discountRate);
}

function formatNumber(n: number): string {
    return new Intl.NumberFormat("fa-IR").format(n);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CreateSubscriptionModal({
    salonId,
    open,
    onClose,
}: CreateSubscriptionModalProps) {
    const { addSubscription } = useSubscriptionsStore();

    // plans
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loadingPlans, setLoadingPlans] = useState(false);
    const [plansError, setPlansError] = useState<string | null>(null);

    // form
    const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
    const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

    // submit
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // ─── بارگذاری پلن‌ها هنگام باز شدن ─────────────────────────────────────────

    useEffect(() => {
        if (!open) return;

        // ریست فرم
        setSelectedPlanId(null);
        setBillingCycle("monthly");
        setSubmitError(null);

        setLoadingPlans(true);
        setPlansError(null);

        getAvailablePlans()
            .then((data) => {
                setPlans(data);
                if (data.length > 0) setSelectedPlanId(data[0].id);
            })
            .catch((err: Error) => setPlansError(err.message))
            .finally(() => setLoadingPlans(false));
    }, [open]);

    // ─── ارسال فرم ───────────────────────────────────────────────────────────────

    async function handleSubmit() {
        if (selectedPlanId === null) return;

        setSubmitting(true);
        setSubmitError(null);

        try {
            const subscription = await createSubscription({
                salon_id: salonId,
                plan_id: selectedPlanId,
                billing_cycle: billingCycle,
            });
            addSubscription(subscription);
            onClose();
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "خطایی رخ داد");
        } finally {
            setSubmitting(false);
        }
    }

    // ─── مقادیر مشتق‌شده ─────────────────────────────────────────────────────────

    const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? null;
    const selectedCycle =
        BILLING_CYCLES.find((c) => c.value === billingCycle) ?? BILLING_CYCLES[0];
    const totalPrice = selectedPlan
        ? calcPrice(selectedPlan.price, billingCycle)
        : 0;

    // ─── Render ───────────────────────────────────────────────────────────────────

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-2xl" dir="rtl">
                <DialogHeader>
                    <DialogTitle className="text-right text-lg font-semibold">
                        ایجاد اشتراک جدید
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-2">
                    {/* ── انتخاب پلن ── */}
                    <section className="space-y-3">
                        <h3 className="text-sm font-medium text-muted-foreground">
                            انتخاب پلن
                        </h3>

                        {loadingPlans && (
                            <div className="flex items-center justify-center py-10">
                                <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        )}

                        {!loadingPlans && plansError && (
                            <p className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
                                {plansError}
                            </p>
                        )}

                        {!loadingPlans && !plansError && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {plans.map((plan) => (
                                    <PlanCard
                                        key={plan.id}
                                        plan={plan}
                                        billingCycle={billingCycle}
                                        selected={selectedPlanId === plan.id}
                                        onSelect={() => setSelectedPlanId(plan.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* ── انتخاب دوره پرداخت ── */}
                    <section className="space-y-3">
                        <h3 className="text-sm font-medium text-muted-foreground">
                            دوره پرداخت
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {BILLING_CYCLES.map((cycle) => (
                                <button
                                    key={cycle.value}
                                    type="button"
                                    onClick={() => setBillingCycle(cycle.value)}
                                    className={cn(
                                        "flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors",
                                        billingCycle === cycle.value
                                            ? "border-primary bg-primary/5 text-primary"
                                            : "border-border text-muted-foreground hover:border-primary/50"
                                    )}
                                >
                                    {cycle.label}
                                    {cycle.discount && (
                                        <Badge variant="secondary" className="text-xs">
                                            {cycle.discount}
                                        </Badge>
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* ── خلاصه سفارش ── */}
                    {selectedPlan && (
                        <section className="space-y-2 rounded-lg border bg-muted/30 px-4 py-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">پلن انتخابی</span>
                                <span className="font-medium">{selectedPlan.name}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">دوره پرداخت</span>
                                <span className="font-medium">{selectedCycle.label}</span>
                            </div>
                            <div className="flex items-center justify-between border-t pt-2 text-sm font-semibold">
                                <span>مبلغ قابل پرداخت</span>
                                <span className="text-primary">
                                    {formatNumber(totalPrice)}
                                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                                        تومان
                                    </span>
                                </span>
                            </div>
                        </section>
                    )}

                    {/* ── خطای ارسال ── */}
                    {submitError && (
                        <p className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
                            {submitError}
                        </p>
                    )}

                    {/* ── دکمه‌ها ── */}
                    <div className="flex justify-end gap-3 pt-1">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            انصراف
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!selectedPlanId || submitting || loadingPlans}
                        >
                            {submitting ? (
                                <>
                                    <Loader2Icon className="ml-2 h-4 w-4 animate-spin" />
                                    در حال پردازش...
                                </>
                            ) : (
                                "ایجاد اشتراک"
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// ─── PlanCard ─────────────────────────────────────────────────────────────────

interface PlanCardProps {
    plan: Plan;
    billingCycle: BillingCycle;
    selected: boolean;
    onSelect: () => void;
}

function PlanCard({ plan, billingCycle, selected, onSelect }: PlanCardProps) {
    const price = calcPrice(plan.price, billingCycle);

    return (
        <button
            type="button"
            onClick={onSelect}
            className={cn(
                "relative flex flex-col items-start gap-3 rounded-xl border p-4 text-right transition-all",
                selected
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/40"
            )}
        >
            {/* تیک انتخاب */}
            {selected && (
                <span className="absolute left-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <CheckIcon className="h-3 w-3" />
                </span>
            )}

            {/* نام و قیمت */}
            <div>
                <p className="font-semibold">{plan.name}</p>
                <p className="mt-0.5 text-lg font-bold text-primary">
                    {formatNumber(price)}
                    <span className="mr-1 text-xs font-normal text-muted-foreground">
                        تومان
                    </span>
                </p>
            </div>

            {/* ویژگی‌ها */}
            <ul className="w-full space-y-1.5 text-xs text-muted-foreground">
                <li className="flex items-center gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 shrink-0 text-green-500" />
                    حداکثر {plan.maxStaff} پرسنل
                </li>
                <li className="flex items-center gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 shrink-0 text-green-500" />
                    حداکثر {plan.maxServices} سرویس
                </li>
                {plan.features.slice(0, 3).map((feature) => (
                    <li key={feature} className="flex items-center gap-1.5">
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-green-500" />
                        {feature}
                    </li>
                ))}
            </ul>
        </button>
    );
}
