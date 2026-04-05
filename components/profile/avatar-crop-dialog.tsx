"use client";

import Cropper from "react-easy-crop";
import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { processAvatar } from "./image-processor";
import { DialogTitle } from "@radix-ui/react-dialog";

export function AvatarCropDialog({ open, image, onClose, onComplete }: any) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState<any>();

    function handleClose() {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        onClose();
    }

    async function handleSave() {
        const file = await processAvatar(image, area)

        onClose()        // اول دیالوگ بسته می‌شود
        await onComplete(file) // سپس آپلود
    }


    return (
        <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogTitle></DialogTitle>
                <div className="relative h-80">
                    <Cropper
                        image={image}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="round"
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={(_, croppedArea) => setArea(croppedArea)}
                    />
                </div>

                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="ghost" onClick={onClose}>
                        لغو
                    </Button>

                    <Button onClick={handleSave}>
                        ذخیره
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
