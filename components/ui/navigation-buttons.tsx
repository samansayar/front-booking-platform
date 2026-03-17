"use client";


import { Button } from "@/components/ui/button";
import { getVisibleSteps } from "@/lib/onboarding-step";
import { useAuthStore } from "@/lib/store/auth-store";
import { useOnboardingStore } from "@/lib/store/onboarding-store";
import { ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface Step {
    id: string;
    optional?: boolean;
}

export default function NavigationButtons({ step }: { step: Step }) {
    const { currentStep, nextStep, prevStep, answers, saveStep } = useOnboardingStore();
    const token = useAuthStore((s) => s.token);
    const visibleSteps = getVisibleSteps(answers.user_type);
    const isLast = currentStep === visibleSteps.length - 1;
    const isFirst = currentStep === 0;
    const router = useRouter();

    const currentAnswer = answers[step.id as keyof typeof answers];
    const hasAnswer = Array.isArray(currentAnswer)
        ? currentAnswer.length > 0
        : !!currentAnswer;

    const canProceed = step.optional || hasAnswer;

    const handleNext = async () => {
        try {
            await saveStep(step.id, token);

            if (isLast) {
                router.push("/dashboard");
            } else {
                nextStep();
            }
        } catch (e) {
            console.error("Failed to save onboarding step", e);
        }
    };


    return (
        <div className="flex gap-3 pt-2">
            {!isFirst && (
                <Button
                    variant="ghost"
                    onClick={prevStep}
                    className="text-purple-200 hover:text-white hover:bg-white/10 rounded-xl"
                >
                    <ArrowRight className="ml-1 h-4 w-4" />
                    قبلی
                </Button>
            )}
            <Button
                onClick={handleNext}
                disabled={!canProceed}
                className="flex-1 bg-white text-purple-900 hover:bg-purple-50 font-bold rounded-xl h-12 disabled:opacity-40"
            >
                {isLast ? (
                    <>
                        <CheckCircle className="ml-2 h-5 w-5" />
                        تموم شد 🎉
                    </>
                ) : (
                    <>
                        بعدی
                        <ArrowLeft className="mr-2 h-4 w-4" />
                    </>
                )}
            </Button>
        </div>
    );
}
