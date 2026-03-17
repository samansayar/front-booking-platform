import { ReactNode } from "react";

interface Props {
    step: { title: string; description?: string; optional?: boolean };
    children: ReactNode;
}

export default function StepCard({ step, children }: Props) {
    return (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl py-5 px-3 shadow-2xl space-y-6">
            <div className="space-y-1 text-right">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white leading-relaxed">
                        {step.title}
                    </h2>
                    {step.optional && (
                        <span className="text-xs text-purple-100 bg-purple-700/20 px-2 py-1 rounded-full">
                            اختیاری
                        </span>
                    )}
                </div>
                {step.description && (
                    <p className="text-purple-200 text-sm">{step.description}</p>
                )}
            </div>
            {children}
        </div>
    );
}
