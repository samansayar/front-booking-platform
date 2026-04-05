export async function createBlurPlaceholder(file: File) {
    const bitmap = await createImageBitmap(file);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    canvas.width = 32;
    canvas.height = 32;

    ctx.drawImage(bitmap, 0, 0, 32, 32);

    return canvas.toDataURL("image/webp", 0.5);
  }
