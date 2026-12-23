import { createFileRoute } from "@tanstack/react-router";
import { and, eq } from "drizzle-orm";

import { deleteAsset } from "#/lib/database/assets";
import { authError, requireUser } from "#/lib/database/auth";
import { post } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { rejectMethod } from "#/lib/http.server";

async function DELETE({ params, request }: { params: { id: string }; request: Request }) {
  try {
    const currentUser = await requireUser(request);
    const [record] = await getDatabase()
      .delete(post)
      .where(and(eq(post.id, params.id), eq(post.authorId, currentUser.id)))
      .returning();
    if (!record) return Response.json({ error: "Post not found." }, { status: 404 });
    if (record.cover) {
      await deleteAsset(record.cover).catch((error: unknown) =>
        console.error("Unable to delete the post cover.", error),
      );
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/posts/$id")({
  server: { handlers: { DELETE, ANY: rejectMethod("DELETE", "OPTIONS") } },
});
