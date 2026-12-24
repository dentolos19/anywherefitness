import { createFileRoute } from "@tanstack/react-router";

import { getAsset } from "#/lib/database/assets";
import { authError, requireUser } from "#/lib/database/auth";
import { methodNotAllowed } from "#/lib/http.server";

/**
 * A file opened on its own gets an origin of its own, no scripts, and nothing to load. An old SVG can hold scripts and
 * links, so this must hold for every type.
 */
const FILE_POLICY = "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; sandbox";

/** Raster images hold no code, so only they open in the browser. The rest download, and still show inside a post. */
const canOpen = (type: string) => type.startsWith("image/") && type !== "image/svg+xml";

async function GET({ params, request }: { params: { _splat?: string }; request: Request }) {
  try {
    await requireUser(request);
    const asset = await getAsset(params._splat ?? "");
    if (!asset) return new Response("File not found.", { status: 404 });

    const headers = new Headers();
    headers.set("Cache-Control", "private, max-age=3600");
    headers.set("Content-Disposition", canOpen(asset.type) ? "inline" : "attachment");
    headers.set("Content-Security-Policy", FILE_POLICY);
    headers.set("Content-Length", asset.size.toString());
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    headers.set("ETag", asset.etag);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Type", asset.type);
    return new Response(asset.body, { headers });
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/files/$")({
  server: { handlers: { GET, ANY: methodNotAllowed("GET", "HEAD") } },
});
