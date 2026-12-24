# 0006. Remove Photo Metadata

- Status: Accepted
- Date: 2026-12-23

## Context

Phones write the place a photo was taken into the file. Uploads were stored as they arrived and served to every signed-in user, so a post or avatar could reveal where its author lives. The API also trusted the image type the browser claimed and accepted files up to 50 MB, more than a photo needs and slow to post from a phone outdoors.

## Decision

- **On the Server**: [`cleanImage`](../../src/lib/image.server.ts) reads the image type from the bytes and rebuilds the file without its metadata, comments, and trailing data. It keeps the pixels, the color profile, and the orientation. A request cannot skip it.
- **Accepted Types**: JPEG, PNG, WebP, and GIF. Anything else is refused with 400, since the server cannot clean it.
- **Older Uploads**: [`getAsset`](../../src/lib/assets.server.ts) cleans an image stored before this decision when it serves it. New objects carry `clean: "true"` in their R2 metadata and are served as stored.
- **In the Browser**: [`preparePhoto`](../../src/lib/photo.ts) shrinks photos to 1920 pixels on the longest side before the upload, which also converts formats such as HEIC where the browser can open them.
- **Size Limit**: 10 MB instead of 50 MB.

Alternatives considered:

- **Cloudflare Images**: Removes metadata while resizing, but adds a paid service and a binding.
- **An image library in the Worker**: Decodes and encodes every pixel, which costs CPU time and quality, and adds a dependency.
- **Only the browser**: A request sent straight to the API would keep the location.

## Consequences

- The app needs no migration, binding, or dependency for this.
- The original file with its metadata stays in R2 for older uploads, although it is never served. Cleaning the stored objects would take a one-time script against production.
- Older uploads in other formats, such as AVIF, HEIC, or SVG, are served unchanged and can still hold a location. An SVG can also hold scripts, so every file is served with a sandboxed policy that allows none, and an SVG opened on its own downloads. A stored type that is not a known image is served as plain data.
- An animated GIF is not shrunk, so it is the only upload likely to reach the limit.
