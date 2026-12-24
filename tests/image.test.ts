import { expect, test } from "bun:test";

import { cleanImage } from "#/lib/image.server";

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

test("a GIF loses plain text and non-looping data inside application extensions", async () => {
  const gif = await read("photo.gif");
  const trailer = gif.length - 1;
  const plainText = Buffer.from([0x21, 0x01, 0x0c, ...Buffer.alloc(12), 0x0a, ...Buffer.from("PhoneMaker"), 0x00]);
  const netscapePayload = Buffer.from([
    0x21,
    0xff,
    0x0b,
    ...Buffer.from("NETSCAPE2.0"),
    0x0a,
    ...Buffer.from("PhoneMaker"),
    0x00,
  ]);
  const netscapeLoop = Buffer.from([0x21, 0xff, 0x0b, ...Buffer.from("NETSCAPE2.0"), 0x03, 0x01, 0x00, 0x00, 0x00]);

  for (const extra of [plainText, netscapePayload]) {
    const withExtra = new Uint8Array([...gif.subarray(0, trailer), ...extra, 0x3b]);
    const cleaned = toText(cleanImage(withExtra)?.bytes);
    expect(cleaned).not.toContain("PhoneMaker");
  }

  const withLoop = new Uint8Array([...gif.subarray(0, trailer), ...netscapeLoop, 0x3b]);
  expect(toText(cleanImage(withLoop)?.bytes)).toContain("NETSCAPE2.0");
});

test("a WebP with a malformed VP8X chunk is rejected", () => {
  const bad = Buffer.from([
    ...Buffer.from("RIFF"),
    0x0c,
    0x00,
    0x00,
    0x00,
    ...Buffer.from("WEBP"),
    ...Buffer.from("VP8X"),
    0x00,
    0x00,
    0x00,
    0x00,
  ]);
  expect(cleanImage(bad)).toBeUndefined();
});
