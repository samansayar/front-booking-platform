"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOnboardingStore } from "@/lib/store/onboarding-store";

const emojis = ["✨", "💇", "🌟", "🪄"];

export default function WelcomeScreen() {
    const setShowWelcome = useOnboardingStore((s) => s.setShowWelcome);

    return (
        <div className="text-center space-y-8 px-4">
            {/* floating emojis */}
            <div className="flex justify-center gap-3">
                {emojis.map((e, i) => (
                    <motion.span
                        key={i}
                        className="text-3xl"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                    >
                        {e}
                    </motion.span>
                ))}
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-3"
            >
                <h1 className="text-4xl font-bold text-white">
                    خوش اومدی! 👋
                </h1>
                <p className="text-accent text-base leading-relaxed">
                    داریم یه تجربه شخصی‌سازی‌شده برات می‌سازیم.
                    <br />
                    فقط چند سوال کوتاه — قول میدیم خسته‌ات نکنیم 😄
                </p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-white/10 backdrop-blur rounded-2xl p-4 text-muted text-sm"
            >
                🗺️ یه سفر کوتاه داریم — در پایان پیشنهادهای دقیقاً مناسب تو رو می‌بینی
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
            >
                <Button
                    onClick={() => setShowWelcome(false)}
                    size="lg"
                    className="w-full bg-secondary text-purple-900 hover:bg-purple-50 font-bold text-lg rounded-2xl h-14 shadow-xl"
                >
                    <Sparkles className="ml-2 h-5 w-5" />
                    شروع ماجرا 🚀
                </Button>
            </motion.div>
        </div>
    );
}
