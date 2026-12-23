import { expect, test } from "bun:test";

import { cleanImage } from "#/lib/image";

// Each photo is four by two pixels, and holds a location, a comment, or both, from a camera named PhoneMaker.
const read = async (name: string) => new Uint8Array(await Bun.file(`tests/fixtures/${name}`).arrayBuffer());
const toText = (bytes?: Uint8Array) => Buffer.from(bytes ?? []).toString("latin1");

test("a photo loses its location and camera details and stays a complete image of the same type", async () => {
  for (const [name, type, end] of [
    ["photo.jpg", "image/jpeg", "\xff\xd9"],
    ["photo.png", "image/png", "IEND\xae\x42\x60\x82"],
    ["photo.webp", "image/webp", ""],
    ["photo.gif", "image/gif", ";"],
  ]) {
    const photo = await read(name);
    expect(toText(photo)).toContain("PhoneMaker");
    const image = cleanImage(photo);
    expect(image?.type).toBe(type);
    expect(toText(image?.bytes)).not.toContain("PhoneMaker");
    expect(toText(image?.bytes)).toEndWith(end);
    expect(cleanImage(image?.bytes ?? photo)).toEqual(image);
  }
});

test("a JPEG keeps its orientation, so a photo taken upright still shows upright", async () => {
  const image = toText(cleanImage(await read("photo.jpg"))?.bytes);
  const orientation = image.indexOf("\x01\x12\0\x03\0\0\0\x01");
  expect(image).toContain("Exif\0\0");
  expect(image.charCodeAt(orientation + 9)).toBe(6);
});

test("a JPEG loses the previews and videos phones append after the photo", async () => {
  const photo = await read("photo.jpg");
  const appended = new Uint8Array([...photo, ...Buffer.from("MotionPhoto GPS 1.3791")]);
  expect(cleanImage(appended)).toEqual(cleanImage(photo));
});

test("a WebP file states its new size and no longer announces metadata", async () => {
  const bytes = cleanImage(await read("photo.webp"))?.bytes ?? new Uint8Array(24);
  expect(new DataView(bytes.buffer).getUint32(4, true)).toBe(bytes.length - 8);
  expect(bytes[20] & 0x0c).toBe(0);
});

test("anything but a complete image is rejected, whatever it claims to be", async () => {
  expect(cleanImage(new Uint8Array())).toBeUndefined();
  expect(cleanImage(Buffer.from("<svg onload='alert(1)'/>"))).toBeUndefined();
  for (const name of ["photo.jpg", "photo.png", "photo.webp", "photo.gif"]) {
    const photo = await read(name);
    for (let length = 1; length < photo.length; length++) expect(cleanImage(photo.subarray(0, length))).toBeUndefined();
  }
});
