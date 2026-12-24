import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { createAsset, deleteAsset, MAX_FORM_SIZE } from "#/lib/assets.server";
import { authError, requireUser } from "#/lib/auth.server";
import { getDatabase } from "#/lib/database";
import { authorFields, withAuthor } from "#/lib/database/authors";
import { createPage, getPageQuery } from "#/lib/database/pages";
import { post, user } from "#/lib/database/schema";
import { logError, methodNotAllowed, readForm } from "#/lib/http.server";
import { isWithinLimits } from "#/lib/limits";
import { limitRequest } from "#/lib/rate-limit.server";

const fields = {
  author: post.authorId,
  cover: post.cover,
  created: post.createdAt,
  id: post.id,
  message: post.message,
};

async function GET({ request }: { request: Request }) {
  try {
    await requireUser(request);
    const page = getPageQuery(request, { created: post.createdAt, id: post.id });
    const records = await getDatabase()
      .select({ person: authorFields, record: fields })
      .from(post)
      .innerJoin(user, eq(post.authorId, user.id))
      .where(page.where)
      .orderBy(...page.orderBy)
      .limit(page.limit);
    return Response.json(createPage(records.map(({ person, record }) => withAuthor(record, person))));
  } catch (error) {
    return authError(error);
  }
}

async function POST({ request }: { request: Request }) {
  let cover = "";

  try {
    const currentUser = await requireUser(request);
    const limited = await limitRequest("UPLOAD_LIMIT", currentUser.id);
    if (limited) return limited;

    const form = await readForm(request, MAX_FORM_SIZE);
    const coverFile = form.get("cover");
    const message = form.get("message");
    if (typeof message !== "string" || !message.trim()) {
      return Response.json({ error: "A message is required." }, { status: 400 });
    }
    if (!isWithinLimits({ message: message.trim() })) {
      return Response.json({ error: "The message is too long." }, { status: 400 });
    }

    if (coverFile instanceof File && coverFile.size > 0) {
      cover = (await createAsset(coverFile)).id;
    }

    const [record] = await getDatabase()
      .insert(post)
      .values({ authorId: currentUser.id, cover, message: message.trim() })
      .returning(fields);
    return Response.json(withAuthor(record, currentUser), { status: 201 });
  } catch (error) {
    if (cover)
      await deleteAsset(cover).catch((deleteError: unknown) => logError("unused_cover_delete_failed", deleteError));
    return authError(error);
  }
}

export const Route = createFileRoute("/api/posts/")({
  server: { handlers: { GET, POST, ANY: methodNotAllowed("GET", "HEAD", "POST") } },
});
