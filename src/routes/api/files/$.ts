import { createFileRoute } from "@tanstack/react-router";

import { getAsset } from "#/lib/database/assets";
import { authError, requireUser } from "#/lib/database/auth";
import { rejectMethod } from "#/lib/http.server";

async function GET({ params, request }: { params: { _splat?: string }; request: Request }) {
  try {
    await requireUser(request);
    const { object, record } = await getAsset(params._splat ?? "");
    if (!object) return new Response("File not found.", { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("Cache-Control", "private, max-age=3600");
    headers.set("Content-Security-Policy", "sandbox");
    headers.set("Content-Length", object.size.toString());
    headers.set("ETag", object.httpEtag);
    headers.set("X-Content-Type-Options", "nosniff");
    if (record?.type) headers.set("Content-Type", record.type);
    else if (!headers.has("Content-Type")) headers.set("Content-Type", "application/octet-stream");
    return new Response(object.body, { headers });
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/files/$")({
  server: { handlers: { GET, ANY: rejectMethod("GET", "HEAD", "OPTIONS") } },
});
