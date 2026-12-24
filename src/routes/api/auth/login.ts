import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";

import { createSession, verifyPassword } from "#/lib/auth.server";
import { getDatabase } from "#/lib/database";
import { user } from "#/lib/database/schema";
import { errorResponse, methodNotAllowed, readJson } from "#/lib/http.server";
import { limitSignIn } from "#/lib/rate-limit.server";

async function POST({ request }: { request: Request }) {
  try {
    const limited = await limitSignIn(request);
    if (limited) return limited;

    const data = await readJson(request);
    if (typeof data.identifier !== "string" || typeof data.password !== "string") {
      return Response.json({ error: "An email and password are required." }, { status: 400 });
    }

    // No username contains an "@", so an email can only match the account it belongs to
    const identifier = data.identifier.trim().toLowerCase();
    const column = identifier.includes("@") ? user.email : user.username;
    const [record] = await getDatabase().select().from(user).where(eq(column, identifier)).limit(1);
    if (!(await verifyPassword(data.password, record?.passwordHash)) || !record) {
      return Response.json({ error: "The email or password is incorrect." }, { status: 401 });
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
  server: { handlers: { POST, ANY: methodNotAllowed("POST") } },
});
