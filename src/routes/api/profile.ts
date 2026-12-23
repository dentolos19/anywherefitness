import { createFileRoute } from "@tanstack/react-router";
import { and, eq } from "drizzle-orm";

import { authError, requireUser } from "#/lib/database/auth";
import { profile } from "#/lib/database/schema";
import { getDatabase } from "#/lib/database/server";
import { methodNotAllowed, readJson } from "#/lib/http.server";
import { type Goal, type Workout } from "#/lib/types";
import { isGoals, isRecord, isWorkouts } from "#/lib/validation";

const format = (record: typeof profile.$inferSelect) => ({
  goals: record.goals as Goal[],
  id: record.id,
  settings: record.settings,
  user: record.userId,
  workouts: record.workouts as Workout[],
});

async function GET({ request }: { request: Request }) {
  try {
    const currentUser = await requireUser(request);
    const userId = new URL(request.url).searchParams.get("userId");
    if (userId !== currentUser.id) return Response.json({ error: "Profile access is denied." }, { status: 403 });

    const database = getDatabase();
    let [record] = await database.select().from(profile).where(eq(profile.userId, currentUser.id)).limit(1);
    if (!record) {
      [record] = await database.insert(profile).values({ userId: currentUser.id }).returning();
    }
    return Response.json(format(record));
  } catch (error) {
    return authError(error);
  }
}

async function PATCH({ request }: { request: Request }) {
  try {
    const currentUser = await requireUser(request);
    const { goals, id, settings, workouts } = await readJson(request);
    if (typeof id !== "string") return Response.json({ error: "A profile ID is required." }, { status: 400 });
    if (goals === undefined && settings === undefined && workouts === undefined) {
      return Response.json({ error: "No profile changes were provided." }, { status: 400 });
    }
    if (
      (goals !== undefined && !isGoals(goals)) ||
      (settings !== undefined && !isRecord(settings)) ||
      (workouts !== undefined && !isWorkouts(workouts))
    ) {
      return Response.json({ error: "The profile changes are invalid." }, { status: 400 });
    }

    const [record] = await getDatabase()
      .update(profile)
      .set({ goals, settings, workouts })
      .where(and(eq(profile.id, id), eq(profile.userId, currentUser.id)))
      .returning();
    if (!record) return Response.json({ error: "Profile not found." }, { status: 404 });
    return Response.json(format(record));
  } catch (error) {
    return authError(error);
  }
}

export const Route = createFileRoute("/api/profile")({
  server: { handlers: { GET, PATCH, ANY: methodNotAllowed("GET", "HEAD", "PATCH") } },
});
