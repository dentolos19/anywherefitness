import { createFileRoute } from "@tanstack/react-router";
import { and, eq } from "drizzle-orm";

import { authError, requireUser } from "#/lib/database/auth";
import { advertisement } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { rejectMethod } from "#/lib/http.server";

async function DELETE({ params, request }: { params: { id: string }; request: Request }) {
  try {
    const currentUser = await requireUser(request);
    const [record] = await getDatabase()
      .delete(advertisement)
      .where(and(eq(advertisement.id, params.id), eq(advertisement.authorId, currentUser.id)))
      .returning();
    if (!record) return Response.json({ error: "Advertisement not found." }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/advertisements/$id")({
  server: { handlers: { DELETE, ANY: rejectMethod("DELETE", "OPTIONS") } },
});
