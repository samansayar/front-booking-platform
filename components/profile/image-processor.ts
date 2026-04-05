export async function processAvatar(imageSrc: string, crop: any) {
    const image = new Image();
    image.src = imageSrc;

    await new Promise((r) => (image.onload = r));

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    const size = 512;

    canvas.width = size;
    canvas.height = size;

    ctx.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      size,
      size
    );

    return new Promise<File>((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve(
            new File([blob!], "avatar.webp", {
              type: "image/webp",
            })
          );
        },
        "image/webp",
        0.8
      );
    });
  }
