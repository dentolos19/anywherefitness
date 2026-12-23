import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { authError, requireUser } from "#/lib/database/auth";
import { createPage, getPageQuery } from "#/lib/database/pages";
import { advertisement, user } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { methodNotAllowed, readJson } from "#/lib/http.server";
import { isWithinLimits } from "#/lib/limits";
import { limitRequest } from "#/lib/rate-limit";

async function GET({ request }: { request: Request }) {
  try {
    await requireUser(request);
    const page = getPageQuery(request, { created: advertisement.createdAt, id: advertisement.id });
    const records = await getDatabase()
      .select({
        author: advertisement.authorId,
        authorAvatar: user.avatar,
        authorId: user.id,
        authorName: user.name,
        authorUsername: user.username,
        created: advertisement.createdAt,
        description: advertisement.description,
        id: advertisement.id,
        title: advertisement.title,
      })
      .from(advertisement)
      .innerJoin(user, eq(advertisement.authorId, user.id))
      .where(page.where)
      .orderBy(...page.orderBy)
      .limit(page.limit);

    return Response.json(
      createPage(
        records.map((record) => ({
          author: record.author,
          created: record.created,
          description: record.description,
          expand: {
            author: {
              avatar: record.authorAvatar,
              id: record.authorId,
              name: record.authorName,
              username: record.authorUsername,
            },
          },
          id: record.id,
          title: record.title,
        })),
      ),
    );
  } catch (error) {
    return authError(error);
  }
}

async function POST({ request }: { request: Request }) {
  try {
    const currentUser = await requireUser(request);
    const limited = await limitRequest("UPLOAD_LIMIT", currentUser.id);
    if (limited) return limited;

    const data = await readJson(request);
    const description = typeof data.description === "string" ? data.description.trim() : "";
    const title = typeof data.title === "string" ? data.title.trim() : "";
    if (!description || !title) {
      return Response.json({ error: "A title and description are required." }, { status: 400 });
    }
    if (!isWithinLimits({ description, title })) {
      return Response.json({ error: "The title or description is too long." }, { status: 400 });
    }

    const [record] = await getDatabase()
      .insert(advertisement)
      .values({ authorId: currentUser.id, description, title })
      .returning();
    return Response.json(
      {
        author: record.authorId,
        created: record.createdAt,
        description: record.description,
        expand: {
          author: {
            avatar: currentUser.avatar,
            id: currentUser.id,
            name: currentUser.name,
            username: currentUser.username,
          },
        },
        id: record.id,
        title: record.title,
      },
      { status: 201 },
    );
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/advertisements/")({
  server: { handlers: { GET, POST, ANY: methodNotAllowed("GET", "HEAD", "POST") } },
});
