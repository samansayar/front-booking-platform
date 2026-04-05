"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AvatarCropDialog } from "./avatar-crop-dialog";
import { AvatarUploadProcessor } from "./avatar-upload-processor";
import { useUploadProfileImage } from "@/lib/queries/profile";
import { addToUploadQueue } from "./offline-upload-queue";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function ProfileAvatarUploader({ user, onUploading }: any) {
    const { mutateAsync } = useUploadProfileImage();

    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);

    function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            alert("حجم تصویر زیاد است");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setImageSrc(reader.result as string);

            if (inputRef.current) inputRef.current.value = "";
        };

        reader.readAsDataURL(file);
    }

    async function handleUpload(file: File) {
        setUploading(true);
        onUploading?.(true);

        try {
            if (!navigator.onLine) {
                await addToUploadQueue(file);
            } else {
                await mutateAsync(file);
            }
        } finally {
            setUploading(false);
            onUploading?.(false);
            setImageSrc(null);
        }
    }

    return (
        <>
            <div className="relative z-50 w-full mx-auto flex items-center justify-center">
                <Avatar className="size-32">
                    <AvatarImage src={user?.photo ?? ""} />

                    <AvatarFallback>
                        {user?.name?.slice(0, 2) ?? user?.mobile?.slice(-2)}
                    </AvatarFallback>
                </Avatar>

                <label className="absolute -bottom-2 flex items-center justify-center  cursor-pointer mx-auto rounded-full bg-primary/50 hover:bg-primary p-2 text-white">
                    <Camera size={32} />

                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleSelect}
                        disabled={uploading}
                    />
                </label>
            </div>

            <AvatarCropDialog
                open={!!imageSrc}
                image={imageSrc}
                onClose={() => setImageSrc(null)}
                onComplete={handleUpload}
            />

            <AvatarUploadProcessor open={uploading} />
        </>
    );
}
