import { MAX_ASSET_LABEL, MAX_ASSET_SIZE } from "#/lib/limits";

/** The longest side of a photo after the browser shrinks it, enough for a full-width photo on a sharp screen. */
const MAX_SIDE = 1920;

/**
 * Shrinks a photo before it is uploaded, so posting works on a slow connection, and turns formats that only some
 * browsers show into one that all do. Drawing the pixels again also drops the location a phone writes into the file;
 * the server removes it too, since a request can skip this step.
 */
export async function preparePhoto(file: File) {
  // Drawing an animation keeps only its first frame.
  if (file.type !== "image/gif") {
    const bitmap = await createImageBitmap(file).catch(() => undefined);
    if (!bitmap) throw new Error("This image could not be opened. Choose a JPEG, PNG, WebP, or GIF image.");
    file = (await draw(bitmap, file)) ?? file;
  }
  if (file.size > MAX_ASSET_SIZE) throw new Error(`Choose an image no larger than ${MAX_ASSET_LABEL}.`);
  return file;
}

async function draw(bitmap: ImageBitmap, file: File) {
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // JPEG has no transparency. A browser that cannot write WebP writes PNG instead.
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  return blob && new File([blob], file.name, { type: blob.type });
}
