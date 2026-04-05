import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
import { useState } from "react";
import TimePickerModal from "./time-picker-modal";

interface TimeButtonProps {
    value: string;
    label: string;
    onChange: (v: string) => void;
}

export default function TimeButton({ value, label, onChange }: TimeButtonProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="outline"
                className="flex items-center gap-2 font-mono text-base min-w-[90px]"
                onClick={() => setOpen(true)}
            >
                <Clock className="w-4 h-4 text-muted-foreground" />
                {value}
            </Button>

            <TimePickerModal
                open={open}
                onClose={() => setOpen(false)}
                value={value}
                onChange={onChange}
                title={label}
            />
        </>
    );
}
