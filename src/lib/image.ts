type Image = { bytes: Uint8Array<ArrayBuffer>; type: string };

const latin = new TextDecoder("latin1");
const text = (bytes: Uint8Array, start: number, end: number) => latin.decode(bytes.subarray(start, end));
const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function join(parts: Uint8Array[]) {
  const bytes = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.length;
  }
  return bytes;
}

/**
 * Rebuilds an uploaded photo from only the parts a browser needs to draw it, so the place, time, and device a phone
 * writes into the file never reach other people. The pixels stay as they were. Returns `undefined` for anything that is
 * not a complete JPEG, PNG, WebP, or GIF, whatever type the upload claims.
 */
export function cleanImage(bytes: Uint8Array): Image | undefined {
  try {
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return wrap("image/jpeg", cleanJpeg(bytes));
    if (bytes[0] === 0x89 && text(bytes, 1, 8) === "PNG\r\n\x1a\n") return wrap("image/png", cleanPng(bytes));
    if (text(bytes, 0, 4) === "RIFF" && text(bytes, 8, 12) === "WEBP") return wrap("image/webp", cleanWebp(bytes));
    if (/^GIF8[79]a$/.test(text(bytes, 0, 6))) return wrap("image/gif", cleanGif(bytes));
  } catch {
    // Reading past the end of a file that was cut short.
  }
  return undefined;
}

const wrap = (type: string, bytes: Uint8Array<ArrayBuffer> | undefined) => bytes && { bytes, type };

/** Returns the EXIF orientation of a JPEG segment, which browsers use to turn a photo upright. */
function getOrientation(segment: Uint8Array) {
  if (text(segment, 4, 10) !== "Exif\0\0") return 1;
  const data = view(segment.subarray(10));
  const little = data.getUint16(0) === 0x4949;
  const directory = data.getUint32(4, little);
  const count = data.getUint16(directory, little);
  for (let index = 0; index < count; index++) {
    const entry = directory + 2 + index * 12;
    if (data.getUint16(entry, little) === 0x0112) return data.getUint16(entry + 8, little);
  }
  return 1;
}

/** An EXIF segment that holds an orientation and nothing else. */
const createOrientation = (value: number) =>
  Uint8Array.from([
    ...[0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0],
    ...[0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, value, 0, 0, 0, 0, 0, 0],
  ]);

/** Application data and comments hold metadata, except for the format, the color profile, and Adobe's color mode. */
function isJpegDrawing(marker: number, segment: Uint8Array) {
  if (marker === 0xe0) return text(segment, 4, 9) === "JFIF\0";
  if (marker === 0xe2) return text(segment, 4, 16) === "ICC_PROFILE\0";
  if (marker === 0xee) return text(segment, 4, 9) === "Adobe";
  return marker !== 0xfe && (marker < 0xe0 || marker > 0xef);
}

function cleanJpeg(bytes: Uint8Array) {
  const data = view(bytes);
  const parts = [bytes.subarray(0, 2)];
  let offset = 2;

  while (true) {
    if (data.getUint8(offset) !== 0xff) return undefined;
    const marker = data.getUint8(offset + 1);
    if (marker === 0xff) {
      offset++;
      continue;
    }
    // Phones append previews and videos with their own metadata after the end marker.
    if (marker === 0xd9) return join([...parts, bytes.subarray(offset, offset + 2)]);

    const length = data.getUint16(offset + 2);
    let end = offset + 2 + length;
    if (length < 2 || end > bytes.length) return undefined;
    const segment = bytes.subarray(offset, end);

    if (marker === 0xda) {
      // The compressed pixels run until the next marker that is neither an escaped byte nor a restart.
      while (true) {
        end = bytes.indexOf(0xff, end);
        if (end === -1) return undefined;
        const next = data.getUint8(end + 1);
        if (next !== 0 && next !== 0xff && (next < 0xd0 || next > 0xd7)) break;
        end += next === 0xff ? 1 : 2;
      }
      parts.push(bytes.subarray(offset, end));
    } else if (marker === 0xe1) {
      const orientation = readSafely(() => getOrientation(segment)) ?? 1;
      if (orientation > 1 && orientation < 9) parts.push(createOrientation(orientation));
    } else if (isJpegDrawing(marker, segment)) {
      parts.push(segment);
    }
    offset = end;
  }
}

function readSafely<T>(read: () => T) {
  try {
    return read();
  } catch {
    return undefined;
  }
}

const PNG_CHUNKS = new Set(
  "IHDR PLTE IDAT IEND tRNS gAMA cHRM sRGB iCCP cICP sBIT bKGD pHYs acTL fcTL fdAT".split(" "),
);

function cleanPng(bytes: Uint8Array) {
  const data = view(bytes);
  const parts = [bytes.subarray(0, 8)];
  let offset = 8;

  while (true) {
    const end = offset + 12 + data.getUint32(offset);
    if (end > bytes.length) return undefined;
    const type = text(bytes, offset + 4, offset + 8);
    if (PNG_CHUNKS.has(type)) parts.push(bytes.subarray(offset, end));
    if (type === "IEND") return join(parts);
    offset = end;
  }
}

const WEBP_CHUNKS = new Set(["ALPH", "ANIM", "ANMF", "ICCP", "VP8 ", "VP8L", "VP8X"]);
const WEBP_METADATA_FLAGS = 0x08 | 0x04;

function cleanWebp(bytes: Uint8Array) {
  const data = view(bytes);
  const limit = 8 + data.getUint32(4, true);
  if (limit > bytes.length) return undefined;
  const parts = [bytes.slice(0, 12)];
  let offset = 12;

  while (offset < limit) {
    const size = data.getUint32(offset + 4, true);
    const end = offset + 8 + size + (size % 2);
    if (end > limit) return undefined;
    const type = text(bytes, offset, offset + 4);
    if (WEBP_CHUNKS.has(type)) {
      if (type === "VP8X" && size !== 10) return undefined;
      const chunk = bytes.slice(offset, end);
      if (type === "VP8X") chunk[8] &= ~WEBP_METADATA_FLAGS;
      parts.push(chunk);
    }
    offset = end;
  }

  if (parts.length === 1) return undefined;
  const result = join(parts);
  view(result).setUint32(4, result.length - 8, true);
  return result;
}

function cleanGif(bytes: Uint8Array) {
  const data = view(bytes);
  const getTableSize = (flags: number) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
  const skipBlocks = (start: number) => {
    let offset = start;
    while (data.getUint8(offset) !== 0) offset += 1 + data.getUint8(offset);
    return offset + 1;
  };

  let offset = 13 + getTableSize(data.getUint8(10));
  const parts = [bytes.subarray(0, offset)];

  while (true) {
    const kind = data.getUint8(offset);
    if (kind === 0x3b) return join([...parts, bytes.subarray(offset, offset + 1)]);

    let end: number;
    let keep = true;
    if (kind === 0x2c) {
      end = skipBlocks(offset + 11 + getTableSize(data.getUint8(offset + 9)));
    } else if (kind === 0x21) {
      end = skipBlocks(offset + 2);
      const label = data.getUint8(offset + 1);
      // Keep only frame timing and standard 3-byte looping blocks; drop comments, plain text, and extra data.
      const application = text(bytes, offset + 3, offset + 14);
      const isLoop =
        label === 0xff &&
        bytes[offset + 2] === 11 &&
        (application === "NETSCAPE2.0" || application === "ANIMEXTS1.0") &&
        bytes[offset + 14] === 3 &&
        bytes[offset + 15] === 1 &&
        end === offset + 19;
      keep = label === 0xf9 || isLoop;
    } else {
      return undefined;
    }
    if (keep) parts.push(bytes.subarray(offset, end));
    offset = end;
  }
}
