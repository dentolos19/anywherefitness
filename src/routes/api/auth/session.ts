import { createFileRoute } from "@tanstack/react-router";

import { deleteSession, getSessionUser } from "#/lib/database/auth";
import { rejectMethod } from "#/lib/http.server";

async function GET({ request }: { request: Request }) {
  try {
    const user = await getSessionUser(request);
    if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
    return Response.json(user);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to restore the session." }, { status: 500 });
  }
}

async function DELETE({ request }: { request: Request }) {
  try {
    return new Response(null, { headers: { "Set-Cookie": await deleteSession(request) }, status: 204 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to log out." }, { status: 500 });
  }
}

export const Route = createFileRoute("/api/auth/session")({
  server: { handlers: { GET, DELETE, ANY: rejectMethod("DELETE", "GET", "HEAD", "OPTIONS") } },
});
