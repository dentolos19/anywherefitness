import { eq } from "drizzle-orm";

import { asset } from "#/lib/database/schema";
import { getBucket, getDatabase } from "#/lib/database/server";
import { HttpError, logError } from "#/lib/http.server";
import { cleanImage } from "#/lib/image";
import { MAX_ASSET_LABEL, MAX_ASSET_SIZE } from "#/lib/limits";

/** A form with one asset, leaving room for its text fields and boundaries. */
export const MAX_FORM_SIZE = MAX_ASSET_SIZE + 1024 * 1024;

async function hashBytes(bytes: Uint8Array<ArrayBuffer>) {
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/** Marks a stored image as free of metadata. Images stored before the app removed it are cleaned when they are served. */
const CLEAN = { clean: "true" };

/** Stores an uploaded image without the metadata its camera wrote into it. */
export async function createAsset(file: File) {
  if (file.size > MAX_ASSET_SIZE) throw new HttpError(413, `Choose an image no larger than ${MAX_ASSET_LABEL}.`);
  const image = cleanImage(new Uint8Array(await file.arrayBuffer()));
  if (!image) throw new HttpError(400, "Choose a JPEG, PNG, WebP, or GIF image.");
  const { bytes, type } = image;

  const id = crypto.randomUUID();
  await getBucket().put(id, bytes, { customMetadata: CLEAN, httpMetadata: { contentType: type } });

  try {
    const [record] = await getDatabase()
      .insert(asset)
      .values({ hash: await hashBytes(bytes), id, name: file.name, size: bytes.length, type })
      .returning();
    return record;
  } catch (error) {
    await getBucket()
      .delete(id)
      .catch((deleteError: unknown) => logError("orphaned_asset_delete_failed", deleteError));
    throw error;
  }
}

export async function deleteAsset(id: string) {
  await getBucket().delete(id);
  await getDatabase().delete(asset).where(eq(asset.id, id));
}

/**
 * The formats a stored file may be served as. Files from before the app checked uploads can claim any type, such as
 * HTML, and those are served as plain data.
 */
const IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/heic",
  "image/heif",
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
]);

function getSafeType(value = "") {
  const type = value.split(";")[0].trim().toLowerCase();
  return IMAGE_TYPES.has(type) ? type : "application/octet-stream";
}

export async function getAsset(id: string) {
  const [record] = await getDatabase().select().from(asset).where(eq(asset.id, id)).limit(1);
  const object = await getBucket().get(id);

  if (!object) {
    if (record) await getDatabase().delete(asset).where(eq(asset.id, id));
    return undefined;
  }

  const type = getSafeType(record?.type || object.httpMetadata?.contentType);
  if (object.customMetadata?.clean) return { body: object.body, etag: object.httpEtag, size: object.size, type };

  const bytes = new Uint8Array(await object.arrayBuffer());
  const image = cleanImage(bytes) ?? { bytes, type };
  return { body: image.bytes, etag: object.httpEtag, size: image.bytes.length, type: image.type };
}
