import { createFileRoute } from "@tanstack/react-router";

import { deleteSession, getSessionUser } from "#/lib/database/auth";
import { errorResponse, rejectMethod } from "#/lib/http.server";

async function GET({ request }: { request: Request }) {
  try {
    const user = await getSessionUser(request);
    if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
    return Response.json(user);
  } catch (error) {
    return errorResponse("session_restore_failed", error, "Unable to restore the session.");
  }
}

async function DELETE({ request }: { request: Request }) {
  try {
    return new Response(null, { headers: { "Set-Cookie": await deleteSession(request) }, status: 204 });
  } catch (error) {
    return errorResponse("sign_out_failed", error, "Unable to sign out.");
  }
}

export const Route = createFileRoute("/api/auth/session")({
  server: { handlers: { GET, DELETE, ANY: rejectMethod("DELETE", "GET", "HEAD", "OPTIONS") } },
});
