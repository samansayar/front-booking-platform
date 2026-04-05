import { set, get } from "idb-keyval";

const KEY = "avatar-upload-queue";

export async function addToUploadQueue(file: File) {
  const queue = (await get(KEY)) || [];
  queue.push(file);
  await set(KEY, queue);
}

export async function processUploadQueue(uploadFn: (file: File) => Promise<void>) {
  const queue = (await get(KEY)) || [];

  for (const file of queue) {
    await uploadFn(file);
  }

  await set(KEY, []);
}
