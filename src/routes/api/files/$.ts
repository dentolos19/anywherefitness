import { createFileRoute } from "@tanstack/react-router";

import { getAsset } from "#/lib/database/assets";
import { authError, requireUser } from "#/lib/database/auth";
import { methodNotAllowed } from "#/lib/http.server";

async function GET({ params, request }: { params: { _splat?: string }; request: Request }) {
  try {
    await requireUser(request);
    const asset = await getAsset(params._splat ?? "");
    if (!asset) return new Response("File not found.", { status: 404 });

    const headers = new Headers();
    headers.set("Cache-Control", "private, max-age=3600");
    headers.set("Content-Security-Policy", "sandbox");
    headers.set("Content-Length", asset.size.toString());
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
