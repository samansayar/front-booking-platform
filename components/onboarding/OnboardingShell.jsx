import { useOnboardingStore } from "@/lib/store/onboarding-store";
import WelcomeScreen from "./WelcomeScreen";
import StepRenderer from "./StepRenderer";
import { AnimatePresence, motion } from "framer-motion";
import ProgressBar from "./ProgressBar";
import { getVisibleSteps } from "@/lib/onboarding-step";
import Link from "next/link";

export default function OnboardingShell() {
    const { showWelcome, currentStep, answers } = useOnboardingStore();
    const visibleSteps = getVisibleSteps(answers.user_type);

    return (
        
        <div className="w-full max-w-lg">
            <Link href={'/dashboard'} className="p-2 text-muted/70 text-xs flex items-start gap-x-1">
                <span className='font-black'>{"↪"}</span>
                <span>فعلا نه</span>
            </Link>
            <AnimatePresence mode="wait">
                {showWelcome ? (
                    <motion.div
                        key="welcome"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.3 }}
                    >
                        <WelcomeScreen />
                    </motion.div>
                ) : (
                    <motion.div
                        key="steps"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        <ProgressBar
                            current={currentStep + 1}
                            total={visibleSteps.length}
                        />
                        <StepRenderer />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
