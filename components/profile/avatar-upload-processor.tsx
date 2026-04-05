"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Loader2 } from "lucide-react"

export function AvatarUploadProcessor({ open }: { open: boolean }) {
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                    animate={{ opacity: 1, backdropFilter: "blur(6px)" }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="flex flex-col items-center gap-3 rounded-2xl bg-background px-6 py-5 shadow-xl"
                    >
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />

                        <p className="text-sm font-medium">
                            در حال آپلود تصویر...
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
