import { AnimatePresence, motion } from "framer-motion";
import SingleSelectStep from "./steps/SingleSelectStep";
import MultiSelectStep from "./steps/MultiSelectStep";
import StepCard from "./StepCard";
import NavigationButtons from "../ui/navigation-buttons";
import { useOnboardingStore } from "@/lib/store/onboarding-store";
import { getVisibleSteps } from "@/lib/onboarding-step";

export default function StepRenderer() {
    const { currentStep, answers } = useOnboardingStore();
    const visibleSteps = getVisibleSteps(answers.user_type);
    const step = visibleSteps[currentStep];

    if (!step) return null;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
            >
                <StepCard step={step}>
                    {step.type === "single_select" ? (
                        <SingleSelectStep step={step} />
                    ) : (
                        <MultiSelectStep step={step} />
                    )}
                    <NavigationButtons step={step} />
                </StepCard>
            </motion.div>
        </AnimatePresence>
    );
}
