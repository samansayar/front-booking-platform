// app/onboarding/_components/steps/MultiSelectStep.tsx
"use client";

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { useOnboardingStore } from "@/lib/store/onboarding-store";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface Option {
    id: string;
    label: string;
    emoji?: string;
}

interface Step {
    id: string;
    grid: number
    options: Option[];
}

const gridVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.07,
            delayChildren: 0.05,
        },
    },
};

const itemVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 14,
        scale: 0.95,
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring" as const,
            stiffness: 380,
            damping: 28,
            mass: 0.8,
        },
    },
};

const checkVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
        scale: 1,
        opacity: 1,
        transition: {
            type: "spring" as const,
            stiffness: 500,
            damping: 22,
        },
    },
};

export default function MultiSelectStep({ step }: { step: Step }) {
    const { answers, setAnswer } = useOnboardingStore();
    const currentValues = (answers[step.id as keyof typeof answers] as string[]) ?? [];

    const toggle = (optionId: string) => {
        const updated = currentValues.includes(optionId)
            ? currentValues.filter((v) => v !== optionId)
            : [...currentValues, optionId];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setAnswer(step.id as any, updated);
    };

    return (
        <motion.div
            key={step.id}
            className={cn("grid", "grid-cols-2", 'gap-2.5')}
            variants={gridVariants}
            initial="hidden"
            animate="visible"
        >
            {
                step.options.map((option) => {
                    const isSelected = currentValues.includes(option.id);

                    return (
                        <motion.button
                            key={option.id}
                            variants={itemVariants}
                            onClick={() => toggle(option.id)}
                            whileTap={{ scale: 0.95 }}
                            whileHover={{ scale: 1.03 }}
                            className={cn(
                                "relative text-right px-3 py-3 rounded-2xl border flex flex-col gap-1",
                                "transition-colors duration-200 outline-none",
                                isSelected
                                    ? "bg-white text-purple-900 border-white font-semibold shadow-lg"
                                    : "bg-white/5 text-white border-white/20 hover:bg-white/15 hover:border-white/35"
                            )}
                        >
                            {/* تیک گوشه بالا-چپ */}
                            <motion.span
                                className="absolute top-2 left-2"
                                initial={false}
                            >
                                {isSelected && (
                                    <motion.span
                                        key="check"
                                        variants={checkVariants}
                                        initial="hidden"
                                        animate="visible"
                                        className="inline-flex"
                                    >
                                        <CheckCircle2 size={24} className="text-black fill-black stroke-white" />
                                    </motion.span>
                                )}
                            </motion.span>

                            <span className="text-2xl leading-none">{option.emoji}</span>
                            <span className="text-sm leading-tight">{option.label}</span>
                        </motion.button>
                    );
                })
            }
        </motion.div >
    );
}
