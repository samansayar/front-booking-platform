"use client"
import OnboardingShell from '@/components/onboarding/OnboardingShell'
import Link from 'next/link';

export default function OnboardingPage() {
    return (
        <main className="min-h-screen bg-gradient-to-br mx-auto scroll-smooth from-slate-800 to-neutral-950 flex justify-center items-center p-4 flex-col gap-y-2">
            <OnboardingShell />
        </main>
    );
}
