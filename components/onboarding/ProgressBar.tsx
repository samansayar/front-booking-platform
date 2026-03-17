"use client";

import { motion } from "framer-motion";
import { ArrowBigLeft, ArrowLeftFromLine, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Props {
    current: number;
    total: number;
}

export default function ProgressBar({ current, total }: Props) {
    const percent = Math.round((current / total) * 100);

    return (
        <>
            <div className="space-y-2">
                <div className="flex justify-between text-purple-200 text-xs">
                    <span>مرحله {current} از {total}</span>
                    <span>{percent}٪</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-gradient-to-r from-fuchsia-700 to-violet-800 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                </div>
            </div >
        </>
    );
}
