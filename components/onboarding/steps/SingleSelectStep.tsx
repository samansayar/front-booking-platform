import { motion, Variants } from "framer-motion";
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



const listVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.05,
        },
    },
};

const itemVariants: Variants = {
    hidden: {
        opacity: 0,
        y: 18,
        scale: 0.97,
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
    hidden: { scale: 0, opacity: 0, rotate: -15 },
    visible: {
        scale: 1,
        opacity: 1,
        rotate: 0,
        transition: {
            type: "spring" as const,
            stiffness: 500,
            damping: 22,
        },
    },
};

export default function SingleSelectStep({ step }: { step: Step }) {
    const { answers, setAnswer } = useOnboardingStore();
    const currentValue = answers[step.id as keyof typeof answers] as string | null;

    const handleSelect = (optionId: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setAnswer(step.id as any, optionId);
    };


    const grid = `grid-cols-${step?.grid || 1}`;
    return (
        <motion.div
            key={step.id}
            className={cn("grid", grid, 'gap-2.5')}
            variants={listVariants}
            initial="hidden"
            animate="visible"
        >
            {step.options.map((option) => {
                const isSelected = currentValue === option.id;

                return (
                    <motion.button
                        key={option.id}
                        variants={itemVariants}
                        onClick={() => handleSelect(option.id)}
                        // whileTap حس لمس iOS رو میده
                        whileTap={{ scale: 0.97 }}
                        // whileHover فقط روی desktop
                        whileHover={{ scale: 1.015 }}
                        className={cn(
                            "w-full text-right px-4 py-3.5 rounded-2xl border flex items-center gap-3",
                            "transition-colors duration-200 outline-none",
                            isSelected
                                ? "bg-white text-purple-900 border-white font-semibold shadow-lg"
                                : "bg-white/5 text-white border-white/20 hover:bg-white/10 hover:border-white/35"
                        )}
                    >
                        {option.emoji && (
                            <span className="text-xl leading-none">{option.emoji}</span>
                        )}
                        <span className="flex-1 text-sm leading-snug">{option.label}</span>

                        {/* تیک انتخاب با AnimatePresence تا exit هم داشته باشه */}
                        <motion.span
                            className="w-5 h-5 flex items-center justify-center"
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
                    </motion.button>
                );
            })}
        </motion.div>
    );
}
