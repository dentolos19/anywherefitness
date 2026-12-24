import { createFileRoute } from "@tanstack/react-router";

import { createSession, hashPassword } from "#/lib/auth.server";
import { getDatabase } from "#/lib/database";
import { profile, user } from "#/lib/database/schema";
import { errorResponse, methodNotAllowed, readJson } from "#/lib/http.server";
import { isWithinLimits } from "#/lib/limits";
import { limitSignIn } from "#/lib/rate-limit.server";

async function POST({ request }: { request: Request }) {
  try {
    const limited = await limitSignIn(request);
    if (limited) return limited;

    const data = await readJson(request);
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const password = typeof data.password === "string" ? data.password : "";
    const username = typeof data.username === "string" ? data.username.trim().toLowerCase() : "";

    if (!email || !name || password.length < 8 || !username) {
      return Response.json(
        { error: "Complete every field and use a password with at least eight characters." },
        { status: 400 },
      );
    }
    if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
      return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (username.includes("@")) {
      return Response.json({ error: "A username cannot contain an @ sign." }, { status: 400 });
    }
    if (!isWithinLimits({ email, name, password, username })) {
      return Response.json({ error: "One of the fields is too long." }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const database = getDatabase();
    await database.batch([
      database
        .insert(user)
        .values({ email, id, name, passwordHash: await hashPassword(password), username })
        .returning(),
      database.insert(profile).values({ id: crypto.randomUUID(), userId: id }).returning(),
    ]);

    const cookie = await createSession(request, id);
    return Response.json({ avatar: "", email, id, name, username }, { headers: { "Set-Cookie": cookie }, status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return Response.json({ error: "That username or email is already registered." }, { status: 409 });
    }
    return errorResponse("sign_up_failed", error, "Unable to sign up.");
  }
}

export const Route = createFileRoute("/api/auth/register")({
  server: { handlers: { POST, ANY: methodNotAllowed("POST") } },
});
