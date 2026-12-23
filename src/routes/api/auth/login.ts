import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { createSession, verifyPassword } from "#/lib/database/auth";
import { user } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { errorResponse, readJson, rejectMethod } from "#/lib/http.server";
import { limitSignIn } from "#/lib/rate-limit";

async function POST({ request }: { request: Request }) {
  try {
    const limited = await limitSignIn(request);
    if (limited) return limited;

    const data = await readJson(request);
    if (typeof data.password !== "string" || typeof data.username !== "string") {
      return Response.json({ error: "A username and password are required." }, { status: 400 });
    }

    const [record] = await getDatabase()
      .select()
      .from(user)
      .where(eq(user.username, data.username.trim().toLowerCase()))
      .limit(1);
    if (!record || !(await verifyPassword(data.password, record.passwordHash))) {
      return Response.json({ error: "The username or password is incorrect." }, { status: 401 });
    }

    const cookie = await createSession(request, record.id);
    return Response.json(
      {
        avatar: record.avatar,
        email: record.email,
        id: record.id,
        name: record.name,
        username: record.username,
      },
      { headers: { "Set-Cookie": cookie } },
    );
  } catch (error) {
    return errorResponse("sign_in_failed", error, "Unable to sign in.");
  }
}

export const Route = createFileRoute("/api/auth/login")({
  server: { handlers: { POST, ANY: rejectMethod("OPTIONS", "POST") } },
});
