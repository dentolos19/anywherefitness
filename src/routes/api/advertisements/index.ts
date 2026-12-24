import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { authError, requireUser } from "#/lib/auth.server";
import { getDatabase } from "#/lib/database";
import { authorFields, withAuthor } from "#/lib/database/authors";
import { createPage, getPageQuery } from "#/lib/database/pages";
import { advertisement, user } from "#/lib/database/schema";
import { methodNotAllowed, readJson } from "#/lib/http.server";
import { isWithinLimits } from "#/lib/limits";
import { limitRequest } from "#/lib/rate-limit.server";

const fields = {
  author: advertisement.authorId,
  created: advertisement.createdAt,
  description: advertisement.description,
  id: advertisement.id,
  title: advertisement.title,
};

async function GET({ request }: { request: Request }) {
  try {
    await requireUser(request);
    const page = getPageQuery(request, { created: advertisement.createdAt, id: advertisement.id });
    const records = await getDatabase()
      .select({ person: authorFields, record: fields })
      .from(advertisement)
      .innerJoin(user, eq(advertisement.authorId, user.id))
      .where(page.where)
      .orderBy(...page.orderBy)
      .limit(page.limit);
    return Response.json(createPage(records.map(({ person, record }) => withAuthor(record, person))));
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
      .returning(fields);
    return Response.json(withAuthor(record, currentUser), { status: 201 });
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/advertisements/")({
  server: { handlers: { GET, POST, ANY: methodNotAllowed("GET", "HEAD", "POST") } },
});
